export type EventLoopStatus =
  | 'executing-sync'
  | 'checking-microtasks'
  | 'popping-macrotask'
  | 'idle';

export type StackFrameKind =
  | 'script'
  | 'function'
  | 'async'
  | 'microtask'
  | 'macrotask';

export interface StackFrame {
  id: string;
  name: string;
  line: number;
  kind: StackFrameKind;
}

export interface WebApiTask {
  id: string;
  label: string;
  type: 'setTimeout';
  delay: number;
  readyAt: number;
  line: number;
  status: 'waiting' | 'ready';
}

export type TaskSource = 'promise' | 'queueMicrotask' | 'async-await' | 'setTimeout';

export interface QueueTask {
  id: string;
  label: string;
  source: TaskSource;
  line: number;
  delay?: number;
}

export type ConsoleLevel = 'log' | 'warn' | 'error';

export interface ConsoleEntry {
  id: string;
  level: ConsoleLevel;
  message: string;
  stepIndex: number;
  line: number | null;
}

export interface SimulationStep {
  stepIndex: number;
  activeLine: number | null;
  callStack: StackFrame[];
  webApis: WebApiTask[];
  microtaskQueue: QueueTask[];
  macrotaskQueue: QueueTask[];
  consoleLogs: ConsoleEntry[];
  eventLoopStatus: EventLoopStatus;
  virtualTimeMs: number;
  explanation: string;
}

export interface SimulationError {
  type: 'syntax' | 'guard' | 'runtime' | 'security';
  message: string;
  line?: number;
  column?: number;
}

export interface SimulationResult {
  ok: boolean;
  steps: SimulationStep[];
  error?: SimulationError;
  instrumentedCode?: string;
}

export interface CodePreset {
  id: string;
  title: string;
  category: string;
  description: string;
  code: string;
}
