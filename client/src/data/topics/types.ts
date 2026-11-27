import type { LocalizedText } from '../../context/I18nContext';
import type { SimulationStep } from '../../engine/types';

export type TopicDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type TopicTrack = 'async' | 'scope' | 'memory' | 'language';

export type VisualizerKind =
  | 'event-loop'
  | 'hoisting'
  | 'execution-context'
  | 'closures'
  | 'promises'
  | 'this-keyword'
  | 'scope-chain'
  | 'type-coercion'
  | 'destructuring'
  | 'spread-rest'
  | 'prototypal-inheritance'
  | 'reference-value'
  | 'heap-stack'
  | 'garbage-collection'
  | 'generators'
  | 'event-delegation'
  | 'modules-imports'
  | 'async-await'
  | 'debounce-throttle';

export interface HoistingStepState {
  phase: 'creation' | 'execution';
  hoistedCode: string;
  hoistedActiveLine: number | null;
  bindings: Array<{
    name: string;
    kind: 'var' | 'let' | 'const' | 'function';
    value: string;
    state: 'hoisted' | 'tdz' | 'initialized' | 'updated';
  }>;
}

export interface ExecutionContextFrame {
  id: string;
  name: string;
  phase: 'creation' | 'execution';
  thisBinding: string;
  outerRef: string;
  variables: Array<{
    name: string;
    value: string;
    badge?: 'hoisted' | 'tdz' | 'arg' | 'active';
  }>;
}

export interface ExecutionContextStepState {
  phase: 'creation' | 'execution';
  stack: ExecutionContextFrame[];
  activities: Array<{ text: LocalizedText; done: boolean }>;
}

export interface ScopeEnvCard {
  id: string;
  title: string;
  kind: 'block' | 'function' | 'closure' | 'global';
  preserved?: boolean;
  lookingUp?: string;
  found?: string;
  bindings: Array<{
    name: string;
    value: string;
    mutated?: boolean;
    highlighted?: boolean;
  }>;
}

export interface ScopeClosureStepState {
  callStack: Array<{ id: string; name: string; line: number }>;
  scopes: ScopeEnvCard[];
}

export interface PromiseNodeCard {
  id: string;
  name: string;
  state: 'pending' | 'fulfilled' | 'rejected';
  value: string;
  chainedTo?: string;
  active?: boolean;
}

export interface PromiseStepState {
  promises: PromiseNodeCard[];
  microtasks: Array<{ id: string; label: string; target?: string }>;
}

export interface ThisBindingStepState {
  rule: 'implicit' | 'explicit' | 'new' | 'arrow' | 'default';
  ruleLabel: LocalizedText;
  callSite: string;
  boundTargetId: string;
  objects: Array<{
    id: string;
    title: string;
    props: Array<{ key: string; value: string }>;
    isTarget: boolean;
  }>;
}

export interface CoercionStepState {
  leftExpr: string;
  leftType: string;
  operator: '==' | '===' | '+' | '-' | '!' | 'Boolean()';
  rightExpr?: string;
  rightType?: string;
  result?: string;
  truthy?: boolean;
  pipeline: Array<{
    stage: string;
    from: string;
    to: string;
    note: LocalizedText;
  }>;
}

export interface PatternFlowStepState {
  mode: 'destructuring' | 'spread-rest';
  sourceLabel: string;
  sourceItems: Array<{
    id: string;
    label: string;
    value: string;
    state: 'idle' | 'active' | 'consumed' | 'defaulted';
  }>;
  targetItems: Array<{
    id: string;
    name: string;
    value: string;
    isRest?: boolean;
    justBound?: boolean;
  }>;
}

export interface PrototypeLinkNode {
  id: string;
  name: string;
  props: Array<{ key: string; value: string; isActive?: boolean; isShadowed?: boolean }>;
  checking?: boolean;
  foundProp?: boolean;
}

export interface PrototypeStepState {
  lookupProp?: string;
  instanceofCheck?: string;
  chain: PrototypeLinkNode[];
}

export interface MemoryModelStepState {
  mode: 'reference-value' | 'heap-stack' | 'garbage-collection';
  stackFrames: Array<{
    id: string;
    frameName: string;
    active?: boolean;
    slots: Array<{
      name: string;
      value: string;
      pointsTo?: string;
      changed?: boolean;
    }>;
  }>;
  heapObjects: Array<{
    id: string;
    label: string;
    entries: Array<{ key: string; value: string; changed?: boolean }>;
    gcStatus?: 'root' | 'reachable' | 'unreachable' | 'swept' | 'weak';
    highlighted?: boolean;
  }>;
}

export interface GeneratorStepState {
  generatorName: string;
  status: 'suspendedStart' | 'running' | 'suspendedYield' | 'closed';
  callerCall: string;
  yieldedValue: string;
  injectedArg?: string;
  lastReturn: string;
  localState: Array<{ name: string; value: string }>;
}

export interface DomEventStepState {
  phase: 'idle' | 'capture' | 'target' | 'bubble' | 'stopped';
  eventType: string;
  targetId: string;
  stoppedAt?: string;
  nodes: Array<{
    id: string;
    tag: string;
    label: string;
    hasCaptureListener?: boolean;
    hasBubbleListener?: boolean;
    active?: boolean;
    fired?: boolean;
  }>;
}

export interface ModuleGraphStepState {
  phase: 'parse' | 'instantiate' | 'evaluate';
  modules: Array<{
    id: string;
    filename: string;
    status: 'parsing' | 'linked' | 'evaluating' | 'evaluated';
    exports: Array<{ name: string; value: string; updated?: boolean }>;
    imports: Array<{ name: string; from: string; resolvedValue: string }>;
  }>;
  activeEdge?: { from: string; to: string; label: string };
}

export interface DebounceThrottleStepState {
  mode: 'debounce' | 'throttle';
  currentTimeMs: number;
  windowMs: number;
  timerRemainingMs: number;
  rawEvents: Array<{ id: string; timeMs: number; label: string }>;
  executedEvents: Array<{ id: string; timeMs: number; label: string }>;
  suppressedCount: number;
}

export type TopicVisualPayload =
  | { kind: 'event-loop'; simStep: SimulationStep }
  | { kind: 'hoisting'; data: HoistingStepState }
  | { kind: 'execution-context'; data: ExecutionContextStepState }
  | { kind: 'closures'; data: ScopeClosureStepState }
  | { kind: 'scope-chain'; data: ScopeClosureStepState }
  | { kind: 'promises'; data: PromiseStepState }
  | { kind: 'this-keyword'; data: ThisBindingStepState }
  | { kind: 'type-coercion'; data: CoercionStepState }
  | { kind: 'destructuring'; data: PatternFlowStepState }
  | { kind: 'spread-rest'; data: PatternFlowStepState }
  | { kind: 'prototypal-inheritance'; data: PrototypeStepState }
  | { kind: 'reference-value'; data: MemoryModelStepState }
  | { kind: 'heap-stack'; data: MemoryModelStepState }
  | { kind: 'garbage-collection'; data: MemoryModelStepState }
  | { kind: 'generators'; data: GeneratorStepState }
  | { kind: 'event-delegation'; data: DomEventStepState }
  | { kind: 'modules-imports'; data: ModuleGraphStepState }
  | { kind: 'async-await'; simStep: SimulationStep }
  | { kind: 'debounce-throttle'; data: DebounceThrottleStepState };

export interface TopicStep {
  activeLine: number | null;
  explanation: LocalizedText;
  consoleLogs: string[];
  visual: TopicVisualPayload;
}

export interface TopicPreset {
  id: string;
  label: LocalizedText;
  badge: string;
  description: LocalizedText;
  code: string;
  /** Non-AST visualizers supply deterministic handcrafted steps; AST-backed topics compute steps via runSimulation */
  steps?: TopicStep[];
}

export interface TopicMistake {
  title: LocalizedText;
  problem: LocalizedText;
  fix: LocalizedText;
  codeBad?: string;
  codeGood?: string;
}

export interface TopicQA {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface JsTopicDefinition {
  id: string;
  number: string; // '01' .. '19'
  slug: VisualizerKind;
  title: LocalizedText;
  difficulty: TopicDifficulty;
  plainIntro: LocalizedText;
  summary: LocalizedText;
  mdnUrl: string;
  supportsSandbox: boolean;
  presets: TopicPreset[];
  theory: {
    whatIs: LocalizedText;
    howItWorks: LocalizedText[];
    mistakes: TopicMistake[];
    interviewQuestions: TopicQA[];
    relatedSlugs: VisualizerKind[];
  };
}
