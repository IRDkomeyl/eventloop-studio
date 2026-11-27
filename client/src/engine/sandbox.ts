import { instrumentAst } from './instrumenter';
import { parseAndValidateCode } from './parser';
import type {
  ConsoleEntry,
  ConsoleLevel,
  EventLoopStatus,
  QueueTask,
  SimulationError,
  SimulationResult,
  SimulationStep,
  StackFrame,
  StackFrameKind,
  TaskSource,
  WebApiTask,
} from './types';

const MAX_LOOP_ITERATIONS_PER_LOOP = 500;
const MAX_TOTAL_STEPS = 3000;
const MAX_CALL_STACK_DEPTH = 100;

class SimulationAbortError extends Error {
  public readonly simError: SimulationError;

  constructor(simError: SimulationError) {
    super(simError.message);
    this.name = 'SimulationAbortError';
    this.simError = simError;
  }
}

interface InternalWebApiTask extends WebApiTask {
  callback: () => void;
  adoptFrame: boolean;
  seq: number;
  cancelled: boolean;
}

interface InternalQueuedTask extends QueueTask {
  kind: StackFrameKind;
  adoptFrame?: boolean;
  seq?: number;
  run: () => void;
}

interface PromiseReaction {
  id: string;
  label: string;
  source: TaskSource;
  line: number;
  adoptFrame?: boolean;
  onFulfilled?: (val: unknown) => unknown;
  onRejected?: (reason: unknown) => unknown;
  resolveNext?: (val?: unknown) => void;
  rejectNext?: (reason?: unknown) => void;
}

function formatValue(val: unknown, seen = new WeakSet<object>()): string {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'string') return val;
  if (typeof val === 'number') {
    return Object.is(val, -0) ? '-0' : String(val);
  }
  if (typeof val === 'boolean' || typeof val === 'bigint') {
    return String(val);
  }
  if (typeof val === 'symbol') return val.toString();
  if (typeof val === 'function') {
    return `[Function: ${val.name || 'anonymous'}]`;
  }
  if (val instanceof Error) {
    return `${val.name}: ${val.message}`;
  }
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? 'Invalid Date' : val.toISOString();
  }
  if (val instanceof RegExp) {
    return val.toString();
  }
  if (typeof val === 'object') {
    if (seen.has(val)) return '[Circular]';
    seen.add(val);
    if (Array.isArray(val)) {
      return `[${val.map((item) => formatArgForCollection(item, seen)).join(', ')}]`;
    }
    if (val instanceof Set) {
      const items = Array.from(val).map((item) => formatArgForCollection(item, seen));
      return `Set(${val.size}) { ${items.join(', ')} }`;
    }
    if (val instanceof Map) {
      const entries = Array.from(val.entries()).map(
        ([k, v]) => `${formatArgForCollection(k, seen)} => ${formatArgForCollection(v, seen)}`
      );
      return `Map(${val.size}) { ${entries.join(', ')} }`;
    }
    try {
      const entries = Object.entries(val as Record<string, unknown>).map(
        ([k, v]) => `${k}: ${formatArgForCollection(v, seen)}`
      );
      return `{ ${entries.join(', ')} }`;
    } catch {
      return '[Object]';
    }
  }
  return String(val);
}

function formatArgForCollection(val: unknown, seen: WeakSet<object>): string {
  if (typeof val === 'string') return JSON.stringify(val);
  return formatValue(val, seen);
}

function formatConsoleArgs(args: unknown[]): string {
  return args.map((arg) => formatValue(arg)).join(' ');
}

function isInstrumentedFunction(fn: unknown): boolean {
  if (typeof fn !== 'function') return false;
  try {
    const source = Function.prototype.toString.call(fn);
    return source.includes('__$el_enterFrame(') || source.includes('__$el_runAsync(');
  } catch {
    return false;
  }
}

export function runSimulation(sourceCode: string): SimulationResult {
  const parsed = parseAndValidateCode(sourceCode);
  if (!parsed.ok) {
    return {
      ok: false,
      steps: [],
      error: parsed.error,
    };
  }

  let instrumentedCode: string;
  try {
    instrumentedCode = instrumentAst(parsed.ast);
  } catch (err) {
    return {
      ok: false,
      steps: [],
      error: {
        type: 'syntax',
        message:
          err instanceof Error
            ? `AST instrumentation failed: ${err.message}`
            : 'AST instrumentation failed',
      },
    };
  }

  const steps: SimulationStep[] = [];
  let callStack: StackFrame[] = [];
  let webApis: InternalWebApiTask[] = [];
  const microtaskQueue: InternalQueuedTask[] = [];
  const macrotaskQueue: InternalQueuedTask[] = [];
  const consoleLogs: ConsoleEntry[] = [];

  let virtualTimeMs = 0;
  let eventLoopStatus: EventLoopStatus = 'executing-sync';
  let lastActiveLine: number | null = 1;
  let idCounter = 0;
  let timerSeq = 0;
  let abortedError: SimulationError | null = null;
  let pendingAdoptedFrameId: string | null = null;
  const loopCounters = new Map<number, number>();

  const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

  const cloneStateAndRecord = (
    activeLine: number | null,
    explanation: string
  ) => {
    if (abortedError) {
      throw new SimulationAbortError(abortedError);
    }
    if (steps.length >= MAX_TOTAL_STEPS) {
      abortedError = {
        type: 'guard',
        message: `Execution halted: simulation exceeded ${MAX_TOTAL_STEPS} steps (possible infinite recursion or microtask starvation).`,
        line: activeLine ?? undefined,
      };
      throw new SimulationAbortError(abortedError);
    }

    steps.push({
      stepIndex: steps.length,
      activeLine,
      callStack: callStack.map((f) => ({ ...f })),
      webApis: webApis
        .filter((w) => !w.cancelled)
        .map((w) => ({
          id: w.id,
          label: w.label,
          type: w.type,
          delay: w.delay,
          readyAt: w.readyAt,
          line: w.line,
          status: w.status,
        })),
      microtaskQueue: microtaskQueue.map((m) => ({
        id: m.id,
        label: m.label,
        source: m.source,
        line: m.line,
      })),
      macrotaskQueue: macrotaskQueue.map((m) => ({
        id: m.id,
        label: m.label,
        source: m.source,
        line: m.line,
        delay: m.delay,
      })),
      consoleLogs: consoleLogs.map((c) => ({ ...c })),
      eventLoopStatus,
      virtualTimeMs,
      explanation,
    });
  };

  const popFrameById = (frameId: string) => {
    const idx = callStack.findIndex((f) => f.id === frameId);
    if (idx !== -1) {
      callStack = [...callStack.slice(0, idx), ...callStack.slice(idx + 1)];
    }
  };

  const enqueueMicrotask = (task: InternalQueuedTask) => {
    microtaskQueue.push(task);
  };

  // Mocked ECMAScript-accurate Promise implementation
  class MockPromise {
    public _state: 'pending' | 'fulfilled' | 'rejected' = 'pending';
    public _value: unknown = undefined;
    private _reactions: PromiseReaction[] = [];

    constructor(
      executor: (
        resolve: (value?: unknown) => void,
        reject: (reason?: unknown) => void
      ) => void
    ) {
      if (typeof executor !== 'function') {
        throw new TypeError('Promise resolver is not a function');
      }

      let settled = false;
      const resolve = (value?: unknown) => {
        if (settled) return;
        settled = true;
        this._resolveInternal(value);
      };
      const reject = (reason?: unknown) => {
        if (settled) return;
        settled = true;
        this._rejectInternal(reason);
      };

      try {
        executor(resolve, reject);
      } catch (err) {
        if (err instanceof SimulationAbortError) {
          throw err;
        }
        reject(err);
      }
    }

    private _resolveInternal(value: unknown): void {
      if (this._state !== 'pending') return;
      if (value === this) {
        this._rejectInternal(new TypeError('Chaining cycle detected for promise'));
        return;
      }

      let thenAction: unknown;
      if ((typeof value === 'object' && value !== null) || typeof value === 'function') {
        try {
          thenAction = (value as { then?: unknown }).then;
        } catch (err) {
          if (err instanceof SimulationAbortError) throw err;
          this._rejectInternal(err);
          return;
        }
      }

      if (typeof thenAction === 'function') {
        const line = lastActiveLine ?? 1;
        const jobId = nextId('micro');
        enqueueMicrotask({
          id: jobId,
          label: 'PromiseResolveThenableJob',
          source: 'promise',
          kind: 'microtask',
          line,
          adoptFrame: false,
          run: () => {
            let alreadyResolved = false;
            const resolveJob = (v: unknown) => {
              if (alreadyResolved) return;
              alreadyResolved = true;
              this._resolveInternal(v);
            };
            const rejectJob = (r: unknown) => {
              if (alreadyResolved) return;
              alreadyResolved = true;
              this._rejectInternal(r);
            };
            try {
              (thenAction as (...args: unknown[]) => unknown).call(
                value,
                resolveJob,
                rejectJob
              );
            } catch (err) {
              if (err instanceof SimulationAbortError) throw err;
              rejectJob(err);
            }
          },
        });
        return;
      }

      this._state = 'fulfilled';
      this._value = value;
      this._flushReactions();
    }

    private _rejectInternal(reason: unknown): void {
      if (this._state !== 'pending') return;
      this._state = 'rejected';
      this._value = reason;
      this._flushReactions();
    }

    private _flushReactions(): void {
      const reactions = this._reactions.splice(0, this._reactions.length);
      for (const reaction of reactions) {
        this._scheduleReaction(reaction);
      }
    }

    private _scheduleReaction(reaction: PromiseReaction): void {
      const activeHandler =
        this._state === 'fulfilled' ? reaction.onFulfilled : reaction.onRejected;
      const canAdopt =
        typeof activeHandler === 'function' &&
        (reaction.adoptFrame !== undefined
          ? reaction.adoptFrame
          : isInstrumentedFunction(activeHandler));

      enqueueMicrotask({
        id: reaction.id,
        label: reaction.label,
        source: reaction.source,
        kind: 'microtask',
        line: reaction.line,
        adoptFrame: canAdopt,
        run: () => {
          if (this._state === 'fulfilled') {
            if (typeof reaction.onFulfilled === 'function') {
              try {
                const nextVal = reaction.onFulfilled(this._value);
                pendingAdoptedFrameId = null;
                reaction.resolveNext?.(nextVal);
              } catch (err) {
                pendingAdoptedFrameId = null;
                if (err instanceof SimulationAbortError) throw err;
                reaction.rejectNext?.(err);
              }
            } else {
              reaction.resolveNext?.(this._value);
            }
          } else {
            if (typeof reaction.onRejected === 'function') {
              try {
                const nextVal = reaction.onRejected(this._value);
                pendingAdoptedFrameId = null;
                reaction.resolveNext?.(nextVal);
              } catch (err) {
                pendingAdoptedFrameId = null;
                if (err instanceof SimulationAbortError) throw err;
                reaction.rejectNext?.(err);
              }
            } else {
              reaction.rejectNext?.(this._value);
            }
          }
        },
      });
    }

    public _attachReaction(
      onFulfilled: ((val: unknown) => unknown) | undefined,
      onRejected: ((reason: unknown) => unknown) | undefined,
      meta: {
        id: string;
        label: string;
        source: TaskSource;
        line: number;
        adoptFrame?: boolean;
      },
      resolveNext?: (val?: unknown) => void,
      rejectNext?: (reason?: unknown) => void
    ): void {
      const reaction: PromiseReaction = {
        id: meta.id,
        label: meta.label,
        source: meta.source,
        line: meta.line,
        adoptFrame: meta.adoptFrame,
        onFulfilled,
        onRejected,
        resolveNext,
        rejectNext,
      };

      if (this._state === 'pending') {
        this._reactions.push(reaction);
      } else {
        this._scheduleReaction(reaction);
      }
    }

    public _thenInternal(
      onFulfilled?: ((val: unknown) => unknown) | null,
      onRejected?: ((reason: unknown) => unknown) | null,
      customLabel?: string,
      silent = false,
      adoptFrame?: boolean
    ): MockPromise {
      const line = lastActiveLine ?? 1;
      const taskId = nextId('micro');
      const hasFulfilled = typeof onFulfilled === 'function';
      const hasRejected = typeof onRejected === 'function';
      const label =
        customLabel ??
        (hasFulfilled
          ? 'Promise.then cb'
          : hasRejected
            ? 'Promise.catch cb'
            : 'Promise passthrough');

      return new MockPromise((resolveNext, rejectNext) => {
        const wasPending = this._state === 'pending';
        this._attachReaction(
          hasFulfilled ? onFulfilled! : undefined,
          hasRejected ? onRejected! : undefined,
          {
            id: taskId,
            label,
            source: 'promise',
            line,
            adoptFrame,
          },
          resolveNext,
          rejectNext
        );

        if (!silent) {
          if (!wasPending) {
            cloneStateAndRecord(
              line,
              `Promise is already ${this._state}; "${label}" is enqueued directly in the Microtask Queue.`
            );
          } else if (hasFulfilled || hasRejected) {
            cloneStateAndRecord(
              line,
              `Registered "${label}" reaction on pending Promise (will enter Microtask Queue once settled).`
            );
          }
        }
      });
    }

    public then(
      onFulfilled?: ((val: unknown) => unknown) | null,
      onRejected?: ((reason: unknown) => unknown) | null
    ): MockPromise {
      return this._thenInternal(onFulfilled, onRejected);
    }

    public catch(onRejected?: ((reason: unknown) => unknown) | null): MockPromise {
      return this.then(undefined, onRejected);
    }

    public finally(onFinally?: (() => unknown) | null): MockPromise {
      if (typeof onFinally !== 'function') {
        return this.then(undefined, undefined);
      }
      const adoptOnFinally = isInstrumentedFunction(onFinally);
      return this._thenInternal(
        (value) => {
          const res = onFinally();
          pendingAdoptedFrameId = null;
          return MockPromise.resolve(res)._thenInternal(
            () => value,
            undefined,
            'Promise.finally passthrough',
            true,
            false
          );
        },
        (reason) => {
          const res = onFinally();
          pendingAdoptedFrameId = null;
          return MockPromise.resolve(res)._thenInternal(
            () => {
              throw reason;
            },
            undefined,
            'Promise.finally passthrough',
            true,
            false
          );
        },
        'Promise.finally cb',
        false,
        adoptOnFinally
      );
    }

    public static resolve(value?: unknown): MockPromise {
      if (value instanceof MockPromise) {
        return value;
      }
      return new MockPromise((resolve) => resolve(value));
    }

    public static reject(reason?: unknown): MockPromise {
      return new MockPromise((_, reject) => reject(reason));
    }

    public static withResolvers(): {
      promise: MockPromise;
      resolve: (value?: unknown) => void;
      reject: (reason?: unknown) => void;
    } {
      let resolve!: (value?: unknown) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new MockPromise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    public static all(iterable: Iterable<unknown>): MockPromise {
      return new MockPromise((resolve, reject) => {
        const items = Array.from(iterable);
        if (items.length === 0) {
          resolve([]);
          return;
        }
        const results = new Array<unknown>(items.length);
        let remaining = items.length;
        items.forEach((item, index) => {
          MockPromise.resolve(item)._thenInternal(
            (val) => {
              results[index] = val;
              remaining -= 1;
              if (remaining === 0) {
                resolve(results);
              }
            },
            (err) => reject(err),
            'Promise.all item',
            true,
            false
          );
        });
      });
    }

    public static race(iterable: Iterable<unknown>): MockPromise {
      return new MockPromise((resolve, reject) => {
        const items = Array.from(iterable);
        for (const item of items) {
          MockPromise.resolve(item)._thenInternal(
            resolve,
            reject,
            'Promise.race item',
            true,
            false
          );
        }
      });
    }

    public static allSettled(iterable: Iterable<unknown>): MockPromise {
      return new MockPromise((resolve) => {
        const items = Array.from(iterable);
        if (items.length === 0) {
          resolve([]);
          return;
        }
        const results = new Array<unknown>(items.length);
        let remaining = items.length;
        items.forEach((item, index) => {
          MockPromise.resolve(item)._thenInternal(
            (value) => {
              results[index] = { status: 'fulfilled', value };
              remaining -= 1;
              if (remaining === 0) resolve(results);
            },
            (reason) => {
              results[index] = { status: 'rejected', reason };
              remaining -= 1;
              if (remaining === 0) resolve(results);
            },
            'Promise.allSettled item',
            true,
            false
          );
        });
      });
    }

    public static any(iterable: Iterable<unknown>): MockPromise {
      return new MockPromise((resolve, reject) => {
        const items = Array.from(iterable);
        if (items.length === 0) {
          reject(new AggregateError([], 'All promises were rejected'));
          return;
        }
        const errors = new Array<unknown>(items.length);
        let remaining = items.length;
        items.forEach((item, index) => {
          MockPromise.resolve(item)._thenInternal(
            (val) => resolve(val),
            (err) => {
              errors[index] = err;
              remaining -= 1;
              if (remaining === 0) {
                reject(new AggregateError(errors, 'All promises were rejected'));
              }
            },
            'Promise.any item',
            true,
            false
          );
        });
      });
    }
  }

  // Runtime hooks injected into the sandbox
  const __$el_trace = (line: number) => {
    lastActiveLine = line;
    cloneStateAndRecord(line, `Executing statement at line ${line}.`);
  };

  const __$el_guard = (line: number) => {
    const nextCount = (loopCounters.get(line) ?? 0) + 1;
    loopCounters.set(line, nextCount);
    if (nextCount > MAX_LOOP_ITERATIONS_PER_LOOP) {
      abortedError = {
        type: 'guard',
        message: `Infinite Loop Guard triggered at line ${line}: loop exceeded ${MAX_LOOP_ITERATIONS_PER_LOOP} iterations.`,
        line,
      };
      throw new SimulationAbortError(abortedError);
    }
  };

  const __$el_isAborted = () => abortedError !== null;

  const __$el_getAbortError = () =>
    new SimulationAbortError(
      abortedError ?? {
        type: 'guard',
        message: 'Simulation aborted by safety guard.',
      }
    );

  const __$el_evalParam = <T>(fn: () => T): T => {
    const savedAdopted = pendingAdoptedFrameId;
    pendingAdoptedFrameId = null;
    try {
      return fn();
    } finally {
      pendingAdoptedFrameId = savedAdopted;
    }
  };

  const __$el_enterFrame = (
    fnName: string,
    line: number,
    kind: StackFrameKind = 'function'
  ) => {
    lastActiveLine = line;
    if (pendingAdoptedFrameId !== null) {
      pendingAdoptedFrameId = null;
      return;
    }
    if (callStack.length >= MAX_CALL_STACK_DEPTH) {
      abortedError = {
        type: 'guard',
        message: `Maximum call stack depth (${MAX_CALL_STACK_DEPTH}) exceeded while calling ${fnName}() at line ${line}.`,
        line,
      };
      throw new SimulationAbortError(abortedError);
    }
    callStack.push({
      id: nextId('frame'),
      name: `${fnName}()`,
      line,
      kind,
    });
    cloneStateAndRecord(
      line,
      `Entered ${fnName}() — pushed frame onto the Call Stack.`
    );
  };

  const __$el_exitFrame = () => {
    if (callStack.length > 0) {
      const popped = callStack.pop()!;
      cloneStateAndRecord(
        lastActiveLine,
        `Finished ${popped.name} — popped frame off the Call Stack.`
      );
    }
  };

  const __$el_runAsync = (
    fnName: string,
    line: number,
    thisArg: unknown,
    args: ArrayLike<unknown>,
    genFn: (...params: unknown[]) => Generator<unknown, unknown, unknown>
  ): MockPromise => {
    let activeFrameId: string;
    if (pendingAdoptedFrameId !== null) {
      activeFrameId = pendingAdoptedFrameId;
      pendingAdoptedFrameId = null;
    } else {
      if (callStack.length >= MAX_CALL_STACK_DEPTH) {
        abortedError = {
          type: 'guard',
          message: `Maximum call stack depth (${MAX_CALL_STACK_DEPTH}) exceeded in async ${fnName}() at line ${line}.`,
          line,
        };
        throw new SimulationAbortError(abortedError);
      }
      activeFrameId = nextId('frame');
      callStack.push({
        id: activeFrameId,
        name: `${fnName}()`,
        line,
        kind: 'async',
      });
      cloneStateAndRecord(
        line,
        `Called async ${fnName}() — pushed frame onto the Call Stack.`
      );
    }

    let gen: Generator<unknown, unknown, unknown>;
    try {
      gen = genFn.apply(thisArg, Array.from(args));
    } catch (err) {
      popFrameById(activeFrameId);
      return MockPromise.reject(err);
    }

    return new MockPromise((resolve, reject) => {
      const advance = (
        method: 'next' | 'throw',
        arg: unknown,
        currentFrameId: string
      ) => {
        let iterResult: IteratorResult<unknown, unknown>;
        try {
          iterResult = method === 'next' ? gen.next(arg) : gen.throw(arg);
        } catch (err) {
          if (err instanceof SimulationAbortError) {
            throw err;
          }
          popFrameById(currentFrameId);
          cloneStateAndRecord(
            lastActiveLine,
            `async ${fnName}() threw an uncaught error — popped frame and rejected its Promise.`
          );
          reject(err);
          return;
        }

        if (iterResult.done) {
          popFrameById(currentFrameId);
          cloneStateAndRecord(
            lastActiveLine,
            `async ${fnName}() completed — popped frame off the Call Stack and settled its Promise.`
          );
          resolve(iterResult.value);
          return;
        }

        const resumeTaskId = nextId('micro');
        const resumeLine = lastActiveLine ?? line;
        popFrameById(currentFrameId);

        const awaited = MockPromise.resolve(iterResult.value);
        const alreadySettled = awaited._state !== 'pending';

        awaited._attachReaction(
          (val) => advance('next', val, resumeTaskId),
          (err) => advance('throw', err, resumeTaskId),
          {
            id: resumeTaskId,
            label: `${fnName}() [await resume]`,
            source: 'async-await',
            line: resumeLine,
            adoptFrame: false,
          }
        );

        cloneStateAndRecord(
          resumeLine,
          alreadySettled
            ? `await paused ${fnName}() — popped frame off the Call Stack and queued its continuation in the Microtask Queue.`
            : `await paused ${fnName}() — popped frame off the Call Stack until the awaited Promise settles.`
        );
      };

      advance('next', undefined, activeFrameId);
    });
  };

  const __$el_asyncIter = (iterable: unknown) => {
    if (iterable == null) {
      throw new TypeError('Cannot iterate over null or undefined in for-await-of');
    }
    const obj = iterable as Record<symbol, unknown>;
    const asyncMethod = obj[Symbol.asyncIterator];
    if (typeof asyncMethod === 'function') {
      return (asyncMethod as () => AsyncIterator<unknown>).call(iterable);
    }
    const syncMethod = obj[Symbol.iterator];
    if (typeof syncMethod === 'function') {
      const syncIt = (syncMethod as () => Iterator<unknown>).call(iterable);
      return {
        next() {
          const res = syncIt.next();
          if (res.done) {
            return MockPromise.resolve({ value: res.value, done: true });
          }
          return MockPromise.resolve(res.value)._thenInternal(
            (v) => ({ value: v, done: false }),
            undefined,
            'for-await step',
            true,
            false
          );
        },
        return() {
          if (typeof syncIt.return === 'function') {
            const res = syncIt.return();
            return MockPromise.resolve({ value: res?.value, done: true });
          }
          return MockPromise.resolve({ value: undefined, done: true });
        },
      };
    }
    throw new TypeError('Value is not async iterable');
  };

  // Mocked Web APIs & console
  const logWithLevel = (level: ConsoleLevel, args: unknown[]) => {
    const line = lastActiveLine;
    const message = formatConsoleArgs(args);
    consoleLogs.push({
      id: nextId('log'),
      level,
      message,
      stepIndex: steps.length,
      line,
    });
    cloneStateAndRecord(
      line,
      `console.${level}() printed "${message}" to the Console.`
    );
  };

  const mockConsole = {
    log: (...args: unknown[]) => logWithLevel('log', args),
    warn: (...args: unknown[]) => logWithLevel('warn', args),
    error: (...args: unknown[]) => logWithLevel('error', args),
    info: (...args: unknown[]) => logWithLevel('log', args),
  };

  const mockSetTimeout = (
    callback: unknown,
    delayArg: unknown = 0,
    ...callbackArgs: unknown[]
  ): number => {
    if (typeof callback !== 'function') {
      throw new TypeError('setTimeout requires a callback function in simulator');
    }
    const parsedDelay = Number(delayArg);
    const delay = Number.isFinite(parsedDelay) && parsedDelay > 0 ? parsedDelay : 0;
    const seq = ++timerSeq;
    const line = lastActiveLine ?? 1;
    const id = nextId('task');
    const label = `setTimeout cb (${delay}ms)`;

    webApis.push({
      id,
      label,
      type: 'setTimeout',
      delay,
      readyAt: virtualTimeMs + delay,
      line,
      status: 'waiting',
      seq,
      cancelled: false,
      adoptFrame: isInstrumentedFunction(callback),
      callback: () => {
        (callback as (...args: unknown[]) => void)(...callbackArgs);
      },
    });

    cloneStateAndRecord(
      line,
      `setTimeout(..., ${delay}ms) handed callback to Web APIs (scheduled for t=${virtualTimeMs + delay}ms).`
    );

    return seq;
  };

  const mockClearTimeout = (timerId: unknown) => {
    const seq = Number(timerId);
    const targetWebApi = webApis.find((w) => w.seq === seq && !w.cancelled);
    if (targetWebApi) {
      targetWebApi.cancelled = true;
      webApis = webApis.filter((w) => w.seq !== seq);
      cloneStateAndRecord(
        lastActiveLine,
        `clearTimeout(${seq}) cancelled pending timer "${targetWebApi.label}" in Web APIs.`
      );
      return;
    }

    const macroIdx = macrotaskQueue.findIndex((m) => m.seq === seq);
    if (macroIdx !== -1) {
      const [cancelledMacro] = macrotaskQueue.splice(macroIdx, 1);
      cloneStateAndRecord(
        lastActiveLine,
        `clearTimeout(${seq}) cancelled queued timer "${cancelledMacro.label}" in the Macrotask Queue.`
      );
    }
  };

  const mockQueueMicrotask = (callback: unknown) => {
    if (typeof callback !== 'function') {
      throw new TypeError('queueMicrotask requires a callback function');
    }
    const line = lastActiveLine ?? 1;
    const id = nextId('micro');
    enqueueMicrotask({
      id,
      label: 'queueMicrotask cb',
      source: 'queueMicrotask',
      kind: 'microtask',
      line,
      adoptFrame: isInstrumentedFunction(callback),
      run: () => {
        (callback as () => void)();
      },
    });
    cloneStateAndRecord(
      line,
      'queueMicrotask() added callback directly to the Microtask Queue.'
    );
  };

  // Flush any Web API timers whose readyAt <= virtualTimeMs into Macrotask Queue
  const flushDueWebApiTimers = (reasonLabel: string) => {
    const due = webApis
      .filter((w) => !w.cancelled && w.readyAt <= virtualTimeMs)
      .sort((a, b) => a.readyAt - b.readyAt || a.seq - b.seq);

    if (due.length === 0) return;

    const dueIds = new Set(due.map((d) => d.id));
    webApis = webApis.filter((w) => !dueIds.has(w.id));

    for (const timer of due) {
      macrotaskQueue.push({
        id: timer.id,
        label: timer.label,
        source: 'setTimeout',
        kind: 'macrotask',
        line: timer.line,
        delay: timer.delay,
        adoptFrame: timer.adoptFrame,
        seq: timer.seq,
        run: timer.callback,
      });

      cloneStateAndRecord(
        null,
        `${reasonLabel}: Web API timer "${timer.label}" reached t=${timer.readyAt}ms and moved into the Macrotask Queue.`
      );
    }
  };

  const executeQueuedTask = (
    task: InternalQueuedTask,
    phase: 'checking-microtasks' | 'popping-macrotask',
    queueLabel: string
  ) => {
    eventLoopStatus = phase;
    lastActiveLine = task.line;

    callStack.push({
      id: task.id,
      name: task.label,
      line: task.line,
      kind: task.kind,
    });

    cloneStateAndRecord(
      task.line,
      `Event Loop dequeued "${task.label}" from ${queueLabel} onto the Call Stack.`
    );

    pendingAdoptedFrameId = task.adoptFrame ? task.id : null;
    try {
      task.run();
    } finally {
      pendingAdoptedFrameId = null;
      if (callStack.some((f) => f.id === task.id)) {
        popFrameById(task.id);
        cloneStateAndRecord(
          lastActiveLine,
          `Completed "${task.label}" — popped frame off the Call Stack.`
        );
      }
    }
  };

  // Compile isolated sandboxed runner without raw eval
  const wrappedBody = `
    "use strict";
    ${instrumentedCode}
  `;

  let runner: (...args: unknown[]) => void;
  try {
    runner = new Function(
      // Controlled runtime APIs & hooks
      '__$el_trace',
      '__$el_guard',
      '__$el_enterFrame',
      '__$el_exitFrame',
      '__$el_runAsync',
      '__$el_isAborted',
      '__$el_getAbortError',
      '__$el_asyncIter',
      '__$el_evalParam',
      'console',
      'setTimeout',
      'clearTimeout',
      'queueMicrotask',
      'Promise',
      // Shadow dangerous host browser & Node globals inside the sandbox
      'window',
      'document',
      'globalThis',
      'self',
      'top',
      'parent',
      'frames',
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'navigator',
      'location',
      'history',
      'alert',
      'confirm',
      'prompt',
      'Function',
      'setInterval',
      'clearInterval',
      'process',
      'global',
      'Buffer',
      'require',
      'module',
      'exports',
      wrappedBody
    ) as (...args: unknown[]) => void;
  } catch (err) {
    return {
      ok: false,
      steps: [],
      instrumentedCode,
      error: {
        type: 'syntax',
        message:
          err instanceof Error
            ? `Compilation error: ${err.message}`
            : 'Compilation error',
      },
    };
  }

  let runtimeFailure: SimulationError | null = null;

  try {
    // Step 0: Initial global execution context
    const globalFrameId = 'frame-global';
    callStack.push({
      id: globalFrameId,
      name: '<global>',
      line: 1,
      kind: 'script',
    });
    cloneStateAndRecord(
      1,
      'Script execution started: <global> context pushed onto the Call Stack.'
    );

    // Phase 1: Synchronous top-level execution
    runner(
      __$el_trace,
      __$el_guard,
      __$el_enterFrame,
      __$el_exitFrame,
      __$el_runAsync,
      __$el_isAborted,
      __$el_getAbortError,
      __$el_asyncIter,
      __$el_evalParam,
      mockConsole,
      mockSetTimeout,
      mockClearTimeout,
      mockQueueMicrotask,
      MockPromise,
      // Shadowed globals -> undefined
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    );

    popFrameById(globalFrameId);
    cloneStateAndRecord(
      null,
      'Synchronous script finished: <global> popped off the Call Stack.'
    );

    // Move any 0ms timers registered during sync execution into Macrotask Queue
    flushDueWebApiTimers('0ms timer ready');

    // Phase 2: Event Loop Orchestration
    while (
      microtaskQueue.length > 0 ||
      macrotaskQueue.length > 0 ||
      webApis.some((w) => !w.cancelled)
    ) {
      // 2a. Always drain ALL microtasks before touching a single macrotask
      if (microtaskQueue.length > 0) {
        eventLoopStatus = 'checking-microtasks';
        cloneStateAndRecord(
          null,
          `Call Stack is empty. Event Loop prioritizes draining the Microtask Queue (${microtaskQueue.length} pending).`
        );

        while (microtaskQueue.length > 0) {
          const micro = microtaskQueue.shift()!;
          executeQueuedTask(micro, 'checking-microtasks', 'Microtask Queue');
          flushDueWebApiTimers('0ms timer ready');
        }
        continue;
      }

      // 2b. Microtask Queue is empty -> check Macrotask Queue
      if (macrotaskQueue.length > 0) {
        eventLoopStatus = 'popping-macrotask';
        const macro = macrotaskQueue.shift()!;
        executeQueuedTask(macro, 'popping-macrotask', 'Macrotask Queue');
        flushDueWebApiTimers('0ms timer ready');
        continue;
      }

      // 2c. Both queues are empty, advance virtual clock to earliest Web API timer
      const pendingTimers = webApis
        .filter((w) => !w.cancelled)
        .sort((a, b) => a.readyAt - b.readyAt || a.seq - b.seq);

      if (pendingTimers.length > 0) {
        const nextReadyAt = pendingTimers[0].readyAt;
        if (nextReadyAt > virtualTimeMs) {
          virtualTimeMs = nextReadyAt;
        }
        eventLoopStatus = 'popping-macrotask';
        flushDueWebApiTimers(`Clock advanced to ${virtualTimeMs}ms`);
      }
    }

    // Phase 3: Idle
    eventLoopStatus = 'idle';
    cloneStateAndRecord(
      null,
      'Event Loop is idle: Call Stack, Microtask Queue, Macrotask Queue, and Web APIs are all empty.'
    );
  } catch (err) {
    if (err instanceof SimulationAbortError) {
      runtimeFailure = err.simError;
    } else {
      runtimeFailure = {
        type: 'runtime',
        message: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        line: lastActiveLine ?? undefined,
      };
    }
  }

  return {
    ok: runtimeFailure === null,
    steps,
    error: runtimeFailure ?? undefined,
    instrumentedCode,
  };
}
