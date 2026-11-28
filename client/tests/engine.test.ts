import { describe, expect, it } from 'vitest';
import { CODE_PRESETS, runSimulation } from '../src/engine';
import { localizeSimulationError } from '../src/engine/localizeTrace';

function getLogs(code: string): string[] {
  const result = runSimulation(code);
  expect(result.error).toBeUndefined();
  expect(result.ok).toBe(true);
  const lastStep = result.steps[result.steps.length - 1];
  return lastStep.consoleLogs.map((l) => l.message);
}

describe('EventLoop Studio AST Simulation Engine', () => {
  describe('Seeded Interview Challenges Ground Truth (10/10)', () => {
    it('Challenge 1: Sync vs setTimeout(0)', () => {
      const logs = getLogs(`
console.log('1: Script Start');
setTimeout(() => {
  console.log('2: setTimeout 0ms');
}, 0);
console.log('3: Script End');
      `);
      expect(logs).toEqual([
        '1: Script Start',
        '3: Script End',
        '2: setTimeout 0ms',
      ]);
    });

    it('Challenge 2: Microtask Priority Over Macrotasks', () => {
      const logs = getLogs(`
console.log('Start');
setTimeout(() => {
  console.log('Timeout');
}, 0);
Promise.resolve().then(() => {
  console.log('Promise');
});
console.log('End');
      `);
      expect(logs).toEqual(['Start', 'End', 'Promise', 'Timeout']);
    });

    it('Challenge 3: Synchronous Promise Executor Trap', () => {
      const logs = getLogs(`
console.log('1');
new Promise((resolve) => {
  console.log('2');
  resolve('3');
}).then((val) => {
  console.log(val);
});
console.log('4');
      `);
      expect(logs).toEqual(['1', '2', '4', '3']);
    });

    it('Challenge 4: Interleaved Promise Chains & queueMicrotask', () => {
      const logs = getLogs(`
Promise.resolve()
  .then(() => console.log('P1-1'))
  .then(() => console.log('P1-2'));

Promise.resolve()
  .then(() => console.log('P2-1'))
  .then(() => console.log('P2-2'));

queueMicrotask(() => {
  console.log('Microtask');
});
      `);
      expect(logs).toEqual(['P1-1', 'P2-1', 'Microtask', 'P1-2', 'P2-2']);
    });

    it('Challenge 5: Classic async / await Suspension Order', () => {
      const logs = getLogs(`
async function async1() {
  console.log('async1 start');
  await async2();
  console.log('async1 end');
}
async function async2() {
  console.log('async2');
}
console.log('script start');
setTimeout(() => {
  console.log('setTimeout');
}, 0);
async1();
new Promise((resolve) => {
  console.log('promise1');
  resolve();
}).then(() => {
  console.log('promise2');
});
console.log('script end');
      `);
      expect(logs).toEqual([
        'script start',
        'async1 start',
        'async2',
        'promise1',
        'script end',
        'async1 end',
        'promise2',
        'setTimeout',
      ]);
    });

    it('Challenge 6: var vs let Closures Inside for Loops', () => {
      const logs = getLogs(`
for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log('var:', i);
  }, 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => {
    console.log('let:', j);
  }, 0);
}
      `);
      expect(logs).toEqual([
        'var: 3',
        'var: 3',
        'var: 3',
        'let: 0',
        'let: 1',
        'let: 2',
      ]);
    });

    it('Challenge 7: Nested Timers & Virtual Timer Delay Race', () => {
      const logs = getLogs(`
console.log('start');
setTimeout(() => {
  console.log('timer1');
  Promise.resolve().then(() => console.log('promise inside timer1'));
  setTimeout(() => console.log('timer3 (0ms)'), 0);
}, 0);
setTimeout(() => {
  console.log('timer2 (20ms)');
}, 20);
Promise.resolve().then(() => console.log('promise1'));
console.log('end');
      `);
      expect(logs).toEqual([
        'start',
        'end',
        'promise1',
        'timer1',
        'promise inside timer1',
        'timer3 (0ms)',
        'timer2 (20ms)',
      ]);
    });

    it('Challenge 8: Promise Rejection, .catch() Recovery & .finally() Passthrough', () => {
      const logs = getLogs(`
console.log('1');
setTimeout(() => console.log('timeout'), 0);
Promise.resolve('A')
  .then((res) => {
    console.log(res);
    queueMicrotask(() => console.log('micro-A'));
    return 'B';
  })
  .finally(() => {
    console.log('finally');
  })
  .then((res) => {
    console.log(res);
  });
Promise.reject('err')
  .catch((e) => {
    console.log(e);
    return 'recovered';
  })
  .then((v) => console.log(v));
console.log('2');
      `);
      expect(logs).toEqual([
        '1',
        '2',
        'A',
        'err',
        'micro-A',
        'finally',
        'recovered',
        'B',
        'timeout',
      ]);
    });

    it('Challenge 9: Double Await Ping-Pong Across Async Functions', () => {
      const logs = getLogs(`
async function taskA() {
  console.log('A1');
  await Promise.resolve();
  console.log('A2');
  await Promise.resolve();
  console.log('A3');
}
async function taskB() {
  console.log('B1');
  await Promise.resolve();
  console.log('B2');
}
taskA();
taskB();
Promise.resolve()
  .then(() => console.log('P1'))
  .then(() => console.log('P2'));
      `);
      expect(logs).toEqual(['A1', 'B1', 'A2', 'B2', 'P1', 'A3', 'P2']);
    });

    it('Challenge 10: Returning a Promise Inside .then() (The 2-Tick Rule)', () => {
      const logs = getLogs(`
Promise.resolve()
  .then(() => {
    console.log(0);
    return Promise.resolve(4);
  })
  .then((res) => {
    console.log(res);
  });
Promise.resolve()
  .then(() => { console.log(1); })
  .then(() => { console.log(2); })
  .then(() => { console.log(3); })
  .then(() => { console.log(5); })
  .then(() => { console.log(6); });
      `);
      expect(logs).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    });
  });

  describe('Call Stack, Event Loop Phases & Trace Metadata', () => {
    it('tracks nested synchronous Call Stack push and pop frames', () => {
      const result = runSimulation(`
function inner() {
  console.log('deep');
}
function outer() {
  inner();
}
outer();
      `);
      expect(result.ok).toBe(true);
      const maxDepth = Math.max(...result.steps.map((s) => s.callStack.length));
      expect(maxDepth).toBe(3); // <global>, outer(), inner()
      const deepStep = result.steps.find(
        (s) => s.consoleLogs.some((c) => c.message === 'deep')
      );
      expect(deepStep?.callStack.map((f) => f.name)).toEqual([
        '<global>',
        'outer()',
        'inner()',
      ]);
      const finalStep = result.steps[result.steps.length - 1];
      expect(finalStep.eventLoopStatus).toBe('idle');
      expect(finalStep.callStack).toHaveLength(0);
    });

    it('supports async arrow functions, await inside expressions, and try/catch await rejections', () => {
      const logs = getLogs(`
const getValue = async (x) => {
  await Promise.resolve();
  return x * 2;
};

const run = async () => {
  const sum = 1 + (await getValue(5));
  console.log('sum:', sum);
  try {
    await Promise.reject('boom');
  } catch (err) {
    console.log('caught:', err);
  }
};

run();
      `);
      expect(logs).toEqual(['sum: 11', 'caught: boom']);
    });

    it('supports clearTimeout and console.warn / console.error levels', () => {
      const result = runSimulation(`
const t1 = setTimeout(() => console.log('should not run'), 10);
setTimeout(() => console.warn('warn runs'), 20);
clearTimeout(t1);
console.error('err sync');
      `);
      expect(result.ok).toBe(true);
      const last = result.steps[result.steps.length - 1];
      expect(last.consoleLogs.map((l) => [l.level, l.message])).toEqual([
        ['error', 'err sync'],
        ['warn', 'warn runs'],
      ]);
    });

    it('supports Promise.all and Promise.race', () => {
      const logs = getLogs(`
const p1 = new Promise((r) => setTimeout(() => r('slow'), 30));
const p2 = new Promise((r) => setTimeout(() => r('fast'), 10));
Promise.race([p1, p2]).then((winner) => console.log('race:', winner));
Promise.all([p1, p2]).then((all) => console.log('all:', all.join(',')));
      `);
      expect(logs).toEqual(['race: fast', 'all: slow,fast']);
    });

    it('supports for..of closures, do..while, setTimeout extra args, and empty .then() passthrough', () => {
      const logs = getLogs(`
let count = 0;
do {
  count++;
} while (count < 2);
console.log('do-while:', count);

for (const item of ['x', 'y']) {
  setTimeout((prefix, val) => console.log(prefix, val), 0, 'item:', item);
}

Promise.resolve('ok')
  .then()
  .then((v) => console.log('pass:', v));
      `);
      expect(logs).toEqual(['do-while: 2', 'pass: ok', 'item: x', 'item: y']);
    });

    it('all non-guard presets execute cleanly without error', () => {
      for (const preset of CODE_PRESETS) {
        const res = runSimulation(preset.code);
        if (preset.id === 'infinite-loop-guard') {
          expect(res.ok).toBe(false);
          expect(res.error?.type).toBe('guard');
        } else {
          expect(res.ok).toBe(true);
          expect(res.steps.length).toBeGreaterThan(2);
        }
      }
    });
  });

  describe('Infinite Loop Guard & Sandbox Security', () => {
    it('stops while(true) after 500 iterations and preserves prior steps', () => {
      const result = runSimulation(`
console.log('before');
while (true) {}
      `);
      expect(result.ok).toBe(false);
      expect(result.error?.type).toBe('guard');
      expect(result.error?.message).toContain('500');
      expect(result.steps.length).toBeGreaterThan(0);
      expect(result.steps[result.steps.length - 1].consoleLogs[0].message).toBe('before');
    });

    it('prevents bypassing Infinite Loop Guard via try { while(true){} } catch(e) {}', () => {
      const result = runSimulation(`
try {
  while (true) {}
} catch (e) {
  console.log('swallowed');
}
      `);
      expect(result.ok).toBe(false);
      expect(result.error?.type).toBe('guard');
    });

    it('stops infinite recursion via Call Stack depth guard', () => {
      const result = runSimulation(`
function recurse() {
  recurse();
}
recurse();
      `);
      expect(result.ok).toBe(false);
      expect(result.error?.type).toBe('guard');
      expect(result.error?.message).toContain('stack depth');
    });

    it('blocks dangerous eval / Function / import() / __$el_ identifiers and shadows window', () => {
      const evalRes = runSimulation(`eval("1+1")`);
      expect(evalRes.ok).toBe(false);
      expect(evalRes.error?.type).toBe('security');

      const fnRes = runSimulation(`new Function("return 1")()`);
      expect(fnRes.ok).toBe(false);
      expect(fnRes.error?.type).toBe('security');

      const reservedRes = runSimulation(`const __$el_trace = 1;`);
      expect(reservedRes.ok).toBe(false);
      expect(reservedRes.error?.type).toBe('security');

      const windowLogs = getLogs(`console.log(typeof window, typeof document, typeof fetch);`);
      expect(windowLogs).toEqual(['undefined undefined undefined']);
    });

    it('blocks indirect eval, Function identifier aliasing, and constructor-chain escapes while allowing normal property access', () => {
      const indirectEval = runSimulation(`(0, eval)("1+1")`);
      expect(indirectEval.ok).toBe(false);
      expect(indirectEval.error?.type).toBe('security');

      const aliasEval = runSimulation(`const e = eval; e("1+1");`);
      expect(aliasEval.ok).toBe(false);
      expect(aliasEval.error?.type).toBe('security');

      const aliasFn = runSimulation(`const F = Function; new F("return 1")();`);
      expect(aliasFn.ok).toBe(false);
      expect(aliasFn.error?.type).toBe('security');

      const protoEscape = runSimulation(`({}).constructor.constructor("return 1")()`);
      expect(protoEscape.ok).toBe(false);
      expect(protoEscape.error?.type).toBe('security');

      const arrowEscape = runSimulation(`(() => {}).constructor("return 1")()`);
      expect(arrowEscape.ok).toBe(false);
      expect(arrowEscape.error?.type).toBe('security');

      const templateEscape = runSimulation('(() => {})[`constructor`]("return 1")()');
      expect(templateEscape.ok).toBe(false);
      expect(templateEscape.error?.type).toBe('security');

      const safeObj = getLogs(`const o = { eval: 10, x: {} }; console.log(o.eval, typeof o.x.constructor.name, typeof process);`);
      expect(safeObj).toEqual(['10 string undefined']);
    });

    it('localizes simulation errors cleanly for Persian (FA) and English (EN)', () => {
      const emptyRes = runSimulation('   ');
      expect(emptyRes.ok).toBe(false);
      const enErr = localizeSimulationError(emptyRes.error!, 'en');
      const faErr = localizeSimulationError(emptyRes.error!, 'fa');
      expect(enErr.title).toContain('JavaScript Syntax Error');
      expect(faErr.title).toContain('خطای نگارشی جاوااسکریپت');
      expect(faErr.message).toContain('ادیتور خالیه');

      const guardRes = runSimulation('while (true) {}');
      expect(guardRes.ok).toBe(false);
      const faGuard = localizeSimulationError(guardRes.error!, 'fa');
      expect(faGuard.title).toContain('توقف خودکار توسط محافظ ایمنی');
      expect(faGuard.message).toContain('500');
    });

    it('supports for-await-of loops, Promise.any, Promise.withResolvers, and non-iterable Promise.all rejections', () => {
      const logs = getLogs(`
async function iterate() {
  for await (const val of [Promise.resolve('a'), Promise.resolve('b')]) {
    console.log('item:', val);
  }
}
iterate();
Promise.any([Promise.reject('e1'), Promise.resolve('win')]).then((v) => console.log('any:', v));
const wr = Promise.withResolvers();
wr.promise.then((v) => console.log('wr:', v));
wr.resolve('done');
Promise.all(null).catch(() => console.log('all-null-rejected'));
      `);
      expect(logs).toContain('any: win');
      expect(logs).toContain('wr: done');
      expect(logs).toContain('all-null-rejected');
      expect(logs).toContain('item: a');
      expect(logs).toContain('item: b');
    });

    it('immediately reflects queued await continuation in Microtask Queue when await pauses on settled Promise', () => {
      const res = runSimulation(`
async function f() {
  await Promise.resolve();
  console.log('resumed');
}
f();
      `);
      expect(res.ok).toBe(true);
      const pauseStep = res.steps.find((s) =>
        s.explanation.includes('queued its continuation in the Microtask Queue')
      );
      expect(pauseStep).toBeDefined();
      expect(pauseStep?.microtaskQueue.length).toBe(1);
      expect(pauseStep?.microtaskQueue[0].label).toContain('[await resume]');
    });

    it('reports clear syntax error with line and column on invalid JS', () => {
      const result = runSimulation(`const x = ;\nconsole.log(x);`);
      expect(result.ok).toBe(false);
      expect(result.error?.type).toBe('syntax');
      expect(result.error?.line).toBe(1);
    });

    it('preserves [await resume] frame across synchronous calls after await', () => {
      const res = runSimulation(`
function helper() { console.log('helper'); }
async function f() {
  await Promise.resolve();
  helper();
  console.log('done');
}
f();
      `);
      expect(res.ok).toBe(true);

      const helperLogStep = res.steps.find(
        (s) =>
          s.consoleLogs.length === 1 &&
          s.consoleLogs[0].message === 'helper' &&
          s.explanation.includes('console.log()')
      );
      expect(helperLogStep?.callStack.map((f) => f.name)).toEqual([
        'f() [await resume]',
        'helper()',
      ]);

      const doneLogStep = res.steps.find(
        (s) =>
          s.consoleLogs.length === 2 &&
          s.consoleLogs[1].message === 'done' &&
          s.explanation.includes('console.log()')
      );
      expect(doneLogStep?.callStack.map((f) => f.name)).toEqual([
        'f() [await resume]',
      ]);

      const finalStep = res.steps[res.steps.length - 1];
      expect(finalStep.eventLoopStatus).toBe('idle');
      expect(finalStep.callStack).toHaveLength(0);
    });

    it('preserves [await resume] frame across multiple awaits and nested post-await sync calls', () => {
      const res = runSimulation(`
function helper() { console.log('helper'); }
async function f() {
  await Promise.resolve();
  helper();
  await Promise.resolve();
  helper();
  console.log('done');
}
f();
      `);
      expect(res.ok).toBe(true);
      const logSteps = res.steps.filter((s) => s.explanation.includes('console.log()'));
      expect(logSteps).toHaveLength(3);
      expect(logSteps[0].callStack.map((f) => f.name)).toEqual([
        'f() [await resume]',
        'helper()',
      ]);
      expect(logSteps[1].callStack.map((f) => f.name)).toEqual([
        'f() [await resume]',
        'helper()',
      ]);
      expect(logSteps[2].callStack.map((f) => f.name)).toEqual([
        'f() [await resume]',
      ]);
    });

    it('keeps PromiseResolveThenableJob and thenable frames intact when resolving custom thenables', () => {
      const res = runSimulation(`
function helper() { console.log('helper'); }
const thenable = {
  then(resolve) {
    helper();
    resolve('ok');
  }
};
Promise.resolve(thenable).then((v) => console.log('got:', v));
      `);
      expect(res.ok).toBe(true);

      const helperLogStep = res.steps.find(
        (s) =>
          s.consoleLogs.length === 1 &&
          s.consoleLogs[0].message === 'helper' &&
          s.explanation.includes('console.log()')
      );
      expect(helperLogStep?.callStack.map((f) => f.name)).toEqual([
        'PromiseResolveThenableJob',
        'then()',
        'helper()',
      ]);

      const finalLogStep = res.steps.find(
        (s) =>
          s.consoleLogs.length === 2 &&
          s.consoleLogs[1].message === 'got: ok' &&
          s.explanation.includes('console.log()')
      );
      expect(finalLogStep?.callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
      ]);
    });

    it('handles custom thenables with getters, await thenables, and non-instrumented Promise reactions safely', () => {
      const res = runSimulation(`
function helper(tag) { console.log(tag); }
const getterThenable = {
  get then() {
    helper('getter');
    return (resolve) => {
      helper('then-fn');
      resolve('getter-ok');
    };
  }
};
Promise.resolve(getterThenable).then((v) => console.log(v));

const jsonObj = {
  toJSON() {
    helper('toJSON');
    return { a: 1 };
  }
};
Promise.resolve(jsonObj).then(JSON.stringify).then((s) => console.log(s));

async function run() {
  const val = await {
    then(resolve) {
      helper('awaited-then');
      resolve('awaited-ok');
    }
  };
  helper('post-await');
  console.log(val);
}
run();
      `);
      expect(res.ok).toBe(true);

      const toJsonStep = res.steps.find(
        (s) =>
          s.consoleLogs.some((c) => c.message === 'toJSON') &&
          s.explanation.includes('console.log()')
      );
      expect(toJsonStep?.callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
        'toJSON()',
        'helper()',
      ]);

      const postAwaitStep = res.steps.find(
        (s) =>
          s.consoleLogs.some((c) => c.message === 'post-await') &&
          s.explanation.includes('console.log()')
      );
      expect(postAwaitStep?.callStack.map((f) => f.name)).toEqual([
        'run() [await resume]',
        'helper()',
      ]);

      const logs = res.steps[res.steps.length - 1].consoleLogs.map((l) => l.message);
      expect(logs.filter((m) => m === 'getter')).toHaveLength(1);
      expect(logs).toContain('getter-ok');
      expect(logs).toContain('{"a":1}');
      expect(logs).toContain('awaited-ok');
    });

    it('preserves Call Stack frames when callback default parameters or computed keys call instrumented functions', () => {
      const res = runSimulation(`
function keyFn() {
  console.log('key');
  return 'val';
}
function helper(tag) {
  console.log('helper:' + tag);
  return tag;
}
setTimeout((x = helper('timer')) => {
  console.log('cb:' + x);
}, 0);
Promise.resolve({}).then(({ [keyFn()]: v = helper('micro') }) => {
  console.log('then:' + v);
});
      `);
      expect(res.ok).toBe(true);

      const logSteps = res.steps.filter((s) => s.explanation.includes('console.log()'));
      expect(logSteps.map((s) => s.consoleLogs[s.consoleLogs.length - 1].message)).toEqual([
        'key',
        'helper:micro',
        'then:micro',
        'helper:timer',
        'cb:timer',
      ]);

      expect(logSteps[0].callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
        'keyFn()',
      ]);
      expect(logSteps[1].callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
        'helper()',
      ]);
      expect(logSteps[2].callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
      ]);
      expect(logSteps[3].callStack.map((f) => f.name)).toEqual([
        'setTimeout cb (0ms)',
        'helper()',
      ]);
      expect(logSteps[4].callStack.map((f) => f.name)).toEqual([
        'setTimeout cb (0ms)',
      ]);
    });

    it('supports clearTimeout cancelling a queued 0ms timer from inside another 0ms timer', () => {
      const logs = getLogs(`
const t1 = setTimeout(() => {
  console.log('t1');
  clearTimeout(t2);
}, 0);
const t2 = setTimeout(() => {
  console.log('t2-should-not-run');
}, 0);
      `);
      expect(logs).toEqual(['t1']);
    });

    it('enforces ECMAScript alreadyResolved guard in PromiseResolveThenableJob', () => {
      const logs = getLogs(`
const throwsAfterResolve = {
  then(resolve) {
    resolve('resolved-first');
    throw new Error('ignored-error');
  }
};
Promise.resolve(throwsAfterResolve).then(
  (v) => console.log('A:', v),
  (e) => console.log('A-err:', e.message)
);

const doubleSettle = {
  then(resolve, reject) {
    resolve('win');
    reject('lose');
  }
};
Promise.resolve(doubleSettle).then(
  (v) => console.log('B:', v),
  (e) => console.log('B-err:', e)
);

const inner = new Promise((r) => setTimeout(() => r('delayed-win'), 10));
const pendingThenThrows = {
  then(resolve) {
    resolve(inner);
    throw new Error('ignored-after-pending');
  }
};
Promise.resolve(pendingThenThrows).then(
  (v) => console.log('C:', v),
  (e) => console.log('C-err:', e.message)
);
      `);
      expect(logs).toEqual([
        'A: resolved-first',
        'B: win',
        'C: delayed-win',
      ]);
    });

    it('handles bound and Proxy-wrapped callbacks without Call Stack corruption', () => {
      const res = runSimulation(`
function greet(prefix, name) {
  console.log(prefix, name);
}
const proxied = new Proxy(greet, {
  apply(target, thisArg, args) {
    console.log('proxy-trap');
    return target.apply(thisArg, args);
  }
});
Promise.resolve('Ada').then(proxied.bind(null, 'hi'));
setTimeout(greet.bind(null, 'bye', 'Grace'), 0);
      `);
      expect(res.ok).toBe(true);
      const logSteps = res.steps.filter((s) => s.explanation.includes('console.log()'));
      expect(logSteps.map((s) => s.consoleLogs[s.consoleLogs.length - 1].message)).toEqual([
        'proxy-trap',
        'hi Ada',
        'bye Grace',
      ]);
      expect(logSteps[0].callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
        'apply()',
      ]);
      expect(logSteps[1].callStack.map((f) => f.name)).toEqual([
        'Promise.then cb',
        'apply()',
        'greet()',
      ]);
      expect(logSteps[2].callStack.map((f) => f.name)).toEqual([
        'setTimeout cb (0ms)',
        'greet()',
      ]);
    });
  });
});
