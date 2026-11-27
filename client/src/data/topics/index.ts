import { ASYNC_AND_LOOP_TOPICS } from './asyncAndLoopTopics';
import { MEMORY_AND_PROTO_TOPICS } from './memoryAndProtoTopics';
import { SCOPE_AND_CONTEXT_TOPICS } from './scopeAndContextTopics';
import { SYNTAX_AND_PLATFORM_TOPICS } from './syntaxAndPlatformTopics';
import type { JsTopicDefinition, TopicTrack, VisualizerKind } from './types';

export * from './types';

export const TOPIC_TRACK_BY_SLUG: Record<VisualizerKind, TopicTrack> = {
  'event-loop': 'async',
  promises: 'async',
  'async-await': 'async',
  'debounce-throttle': 'async',
  hoisting: 'scope',
  'execution-context': 'scope',
  closures: 'scope',
  'this-keyword': 'scope',
  'scope-chain': 'scope',
  'prototypal-inheritance': 'memory',
  'reference-value': 'memory',
  'heap-stack': 'memory',
  'garbage-collection': 'memory',
  generators: 'memory',
  'type-coercion': 'language',
  destructuring: 'language',
  'spread-rest': 'language',
  'event-delegation': 'language',
  'modules-imports': 'language',
};

export const JS_TOPICS: JsTopicDefinition[] = [
  ...ASYNC_AND_LOOP_TOPICS,
  ...SCOPE_AND_CONTEXT_TOPICS,
  ...MEMORY_AND_PROTO_TOPICS,
  ...SYNTAX_AND_PLATFORM_TOPICS,
].sort((a, b) => Number(a.number) - Number(b.number));

export const JS_TOPIC_BY_SLUG = new Map<VisualizerKind, JsTopicDefinition>(
  JS_TOPICS.map((topic) => [topic.slug, topic])
);

export function getTopicBySlug(slug: string | undefined): JsTopicDefinition | undefined {
  if (!slug) return undefined;
  return JS_TOPIC_BY_SLUG.get(slug as VisualizerKind);
}

export function getTopicTrack(slug: VisualizerKind): TopicTrack {
  return TOPIC_TRACK_BY_SLUG[slug] ?? 'async';
}
