import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { Difficulty } from '../src/validators/schemas';

export interface SeedChallenge {
  id: string;
  title: string;
  description: string;
  code: string;
  expectedOutput: string[];
  difficulty: Difficulty;
}

export const SEED_CHALLENGES: SeedChallenge[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: 'Sync Execution vs setTimeout(0)',
    description:
      'Even with a 0ms delay, setTimeout hands the callback to Web APIs and queues it as a Macrotask—which only runs after the Call Stack completely drains.',
    code: `console.log('1: Script Start');

setTimeout(() => {
  console.log('2: setTimeout 0ms');
}, 0);

console.log('3: Script End');`,
    expectedOutput: ['1: Script Start', '3: Script End', '2: setTimeout 0ms'],
    difficulty: Difficulty.EASY,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: 'Microtask Priority Over Macrotasks',
    description:
      'Promise reactions (.then) enter the Microtask Queue, whereas setTimeout enters the Macrotask Queue. The Event Loop always drains all Microtasks before popping a single Macrotask.',
    code: `console.log('Start');

setTimeout(() => {
  console.log('Timeout');
}, 0);

Promise.resolve().then(() => {
  console.log('Promise');
});

console.log('End');`,
    expectedOutput: ['Start', 'End', 'Promise', 'Timeout'],
    difficulty: Difficulty.EASY,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: 'The Synchronous Promise Executor Trap',
    description:
      'The executor callback passed to new Promise((resolve) => ...) runs synchronously when constructed! Only the .then() continuation is deferred to the Microtask Queue.',
    code: `console.log('1');

new Promise((resolve) => {
  console.log('2');
  resolve('3');
}).then((val) => {
  console.log(val);
});

console.log('4');`,
    expectedOutput: ['1', '2', '4', '3'],
    difficulty: Difficulty.MEDIUM,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    title: 'Interleaved Promise Chains & queueMicrotask',
    description:
      'Chained .then() callbacks are not scheduled all at once—each link only enters the Microtask Queue once its predecessor settles, interleaving fairly with other microtasks.',
    code: `Promise.resolve()
  .then(() => console.log('P1-1'))
  .then(() => console.log('P1-2'));

Promise.resolve()
  .then(() => console.log('P2-1'))
  .then(() => console.log('P2-2'));

queueMicrotask(() => {
  console.log('Microtask');
});`,
    expectedOutput: ['P1-1', 'P2-1', 'Microtask', 'P1-2', 'P2-2'],
    difficulty: Difficulty.MEDIUM,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    title: 'Classic async / await Suspension Order',
    description:
      'Code before await executes synchronously. At await, the async function suspends and schedules the remaining body as a Promise reaction in the Microtask Queue.',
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
  console.log('promise1');
  resolve();
}).then(() => {
  console.log('promise2');
});

console.log('script end');`,
    expectedOutput: [
      'script start',
      'async1 start',
      'async2',
      'promise1',
      'script end',
      'async1 end',
      'promise2',
      'setTimeout',
    ],
    difficulty: Difficulty.MEDIUM,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    title: 'Loop Closures: var vs let with setTimeout',
    description:
      'A function-scoped var shares one binding across every iteration, while block-scoped let creates a fresh binding per iteration before each callback runs as a Macrotask.',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log('var:', i);
  }, 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => {
    console.log('let:', j);
  }, 0);
}`,
    expectedOutput: ['var: 3', 'var: 3', 'var: 3', 'let: 0', 'let: 1', 'let: 2'],
    difficulty: Difficulty.HARD,
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    title: 'Nested Timers & Microtask Draining Between Macrotasks',
    description:
      'After each single Macrotask completes, the Event Loop completely drains the Microtask Queue before checking Web APIs for the next due Macrotask.',
    code: `console.log('start');

setTimeout(() => {
  console.log('timer1');
  Promise.resolve().then(() => console.log('promise inside timer1'));
  setTimeout(() => console.log('timer3 (0ms)'), 0);
}, 0);

setTimeout(() => {
  console.log('timer2 (20ms)');
}, 20);

Promise.resolve().then(() => console.log('promise1'));

console.log('end');`,
    expectedOutput: [
      'start',
      'end',
      'promise1',
      'timer1',
      'promise inside timer1',
      'timer3 (0ms)',
      'timer2 (20ms)',
    ],
    difficulty: Difficulty.HARD,
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    title: 'Promise Rejection, .catch() Recovery & .finally() Passthrough',
    description:
      '.catch() transforms a rejection into a fulfilled value, while .finally() executes without arguments and passes the upstream resolution value straight through.',
    code: `console.log('1');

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

console.log('2');`,
    expectedOutput: ['1', '2', 'A', 'err', 'micro-A', 'finally', 'recovered', 'B', 'timeout'],
    difficulty: Difficulty.HARD,
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    title: 'Double Await Ping-Pong Across Async Functions',
    description:
      'Multiple concurrent async functions take turns yielding control at each await boundary, interleaving step-by-step alongside standalone Promise chains in FIFO order.',
    code: `async function taskA() {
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
  .then(() => console.log('P2'));`,
    expectedOutput: ['A1', 'B1', 'A2', 'B2', 'P1', 'A3', 'P2'],
    difficulty: Difficulty.MIND_BENDING,
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    title: 'Returning a Promise Inside .then() (The 2-Tick Rule)',
    description:
      'Returning an already-resolved Promise inside .then() does not unwrap immediately—ECMAScript schedules a PromiseResolveThenableJob before settling the outer Promise, costing extra microtask ticks!',
    code: `Promise.resolve()
  .then(() => {
    console.log(0);
    return Promise.resolve(4);
  })
  .then((res) => {
    console.log(res);
  });

Promise.resolve()
  .then(() => {
    console.log(1);
  })
  .then(() => {
    console.log(2);
  })
  .then(() => {
    console.log(3);
  })
  .then(() => {
    console.log(5);
  })
  .then(() => {
    console.log(6);
  });`,
    expectedOutput: ['0', '1', '2', '3', '4', '5', '6'],
    difficulty: Difficulty.MIND_BENDING,
  },
];

export async function main() {
  dotenv.config();
  const prisma = new PrismaClient();
  console.log('Seeding EventLoop Studio challenges...');

  try {
    for (const challenge of SEED_CHALLENGES) {
      await prisma.challenge.upsert({
        where: { id: challenge.id },
        update: {
          title: challenge.title,
          description: challenge.description,
          code: challenge.code,
          expectedOutput: challenge.expectedOutput,
          difficulty: challenge.difficulty,
          upvotes: 0,
          solvedCount: 0,
        },
        create: {
          id: challenge.id,
          title: challenge.title,
          description: challenge.description,
          code: challenge.code,
          expectedOutput: challenge.expectedOutput,
          difficulty: challenge.difficulty,
        },
      });
    }

    console.log(`Seeded ${SEED_CHALLENGES.length} challenges successfully.`);
  } finally {
    await prisma.$disconnect();
  }
}

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  main().catch((error) => {
    console.error('Failed to seed database:', error);
    process.exit(1);
  });
}
