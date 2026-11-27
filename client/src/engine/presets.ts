import type { CodePreset } from './types';

export const CODE_PRESETS: CodePreset[] = [
  {
    id: 'sync-vs-async',
    title: 'Sync vs Microtask vs Macrotask',
    category: 'Fundamentals',
    description: 'The canonical Event Loop ordering: Call Stack first, Microtasks second, Macrotasks last.',
    code: `console.log('1: Script Start');

setTimeout(() => {
  console.log('2: setTimeout (Macrotask)');
}, 0);

Promise.resolve()
  .then(() => {
    console.log('3: Promise.then 1 (Microtask)');
  })
  .then(() => {
    console.log('4: Promise.then 2 (Chained Microtask)');
  });

console.log('5: Script End');`,
  },
  {
    id: 'async-await-order',
    title: 'Async / Await Suspension Dance',
    category: 'Async / Await',
    description: 'See how await suspends an async function off the Call Stack and resumes via Microtask Queue.',
    code: `async function async1() {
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
  console.log('promise1 executor');
  resolve();
}).then(() => {
  console.log('promise2 then');
});

console.log('script end');`,
  },
  {
    id: 'nested-call-stack',
    title: 'Nested Functions & Call Stack',
    category: 'Call Stack',
    description: 'Watch synchronous stack frames push and pop alongside deferred Web APIs.',
    code: `function multiply(a, b) {
  return a * b;
}

function square(n) {
  return multiply(n, n);
}

function printSquare(n) {
  const result = square(n);
  console.log('Square of', n, 'is', result);
}

setTimeout(() => {
  console.log('Timer completed after stack cleared!');
}, 10);

printSquare(6);
queueMicrotask(() => console.log('Microtask ran before timer!'));`,
  },
  {
    id: 'virtual-timer-race',
    title: 'Timer Delays & Nested Microtasks',
    category: 'Web APIs',
    description: 'Demonstrates virtual timer scheduling and microtask draining between macrotasks.',
    code: `console.log('Boot');

setTimeout(() => {
  console.log('Timer A (0ms)');
  Promise.resolve().then(() => {
    console.log('Microtask spawned inside Timer A');
  });
  setTimeout(() => console.log('Nested Timer C (0ms)'), 0);
}, 0);

setTimeout(() => {
  console.log('Timer B (25ms)');
}, 25);

Promise.resolve().then(() => console.log('Initial Microtask'));

console.log('Ready');`,
  },
  {
    id: 'var-vs-let-loop',
    title: 'Closures: var vs let in Loops',
    category: 'Closures',
    description: 'Compare shared var bindings with per-iteration let bindings inside setTimeout callbacks.',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log('var i =', i);
  }, 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => {
    console.log('let j =', j);
  }, 0);
}`,
  },
  {
    id: 'infinite-loop-guard',
    title: 'Infinite Loop Safety Guard',
    category: 'Safety',
    description: 'Shows the AST-injected 500-iteration loop guard halting runaway loops cleanly.',
    code: `console.log('Starting loop test...');

let counter = 0;
while (true) {
  counter++;
  if (counter === 5) {
    console.log('Still looping at 5...');
  }
}`,
  },
];
