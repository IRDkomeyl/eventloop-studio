<div align="center">

# EventLoop Studio — JavaScript Event Loop Visualizer

**Interactive JavaScript Event Loop Visualizer, Live AST Sandbox, Shareable Snippets & Predict-First Interview Challenge Arena**

[![Release](https://img.shields.io/badge/Release-v1.0.2-EE684B?style=flat-square)](https://github.com/IRDkomeyl/eventloop-studio/releases/tag/v1.0.2)
[![License](https://img.shields.io/github/license/IRDkomeyl/eventloop-studio?style=flat-square&color=5C9CFF)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](client/tsconfig.json)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](client/package.json)
[![SQLite](https://img.shields.io/badge/Database-SQLite%20%2B%20Prisma-4169E1?style=flat-square&logo=sqlite&logoColor=white)](server/prisma/schema.prisma)
[![Tests](https://img.shields.io/badge/Tests-68%2F68%20Passing-5C9CFF?style=flat-square)](#tests--production-builds)

**English** · [فارسی (Persian)](README.fa.md)

[Features](#core-capabilities) · [19 JS Concepts](#1-19-interactive-javascript-concept-visualizers-topictopicslug) · [Live Example](#4-try-tracing-this-event-loop-puzzle) · [AST Architecture](#3-live-ast-simulation-engine--shareable-sandbox-sandbox-sslug) · [Quick Start](#getting-started) · [FAQ](#frequently-asked-questions)

</div>

---

**EventLoop Studio** is an open-source, full-stack **JavaScript Event Loop & Runtime Visualizer** built for developers who want to *see* how JavaScript actually executes under the hood — from the **Call Stack**, **Web APIs**, **Microtask Queue (`Promise.then`, `queueMicrotask`)**, and **Macrotask Queue (`setTimeout`)** to **Closures**, **Hoisting**, **Execution Contexts**, **Prototypal Inheritance**, and **Garbage Collection**.

Designed for both learners building mental models from zero (with plain-language everyday analogies) and engineers preparing for senior JavaScript interviews, it pairs **19 interactive concept visualizers** with an isolated **Acorn / Astring AST simulation engine**, **zero-setup SQLite + Prisma snippet sharing**, a **Predict-First Challenge Arena**, **Dark & Light** studio themes, and instant **English (`LTR`) / Persian (`RTL`)** switching.

---

## Why EventLoop Studio?

Most JavaScript visualizers only animate `setTimeout` and `Promise` boxes. **EventLoop Studio** brings runtime tracing, full language internals, interview practice, and bilingual accessibility into one workspace:

| Capability | Basic Event Loop Toys | **EventLoop Studio** |
| :--- | :--- | :--- |
| **Event Loop (`Call Stack`, `Web APIs`, `Microtask`, `Macrotask`)** | Yes | **Yes — deterministic AST-instrumented sandbox + dual-ring `EventLoopGear`** |
| **JavaScript Language Internals** | Usually Event Loop only | **19 interactive labs** across 4 tracks (`Async`, `Scope`, `Memory`, `Language`) |
| **Safe Custom Code Execution** | Limited or raw `eval` | **4-stage Acorn + Astring AST sandbox** with 500-iteration infinite loop guard |
| **`async/await` & `for await...of` Visualization** | Often unsupported | **Generator-lowered frame suspension & Microtask resumption** |
| **Interview Output Prediction** | Passive watching | **Predict-First Challenge Arena** (Drag & Drop / Line-by-Line + *"Visualize Why"*) |
| **Shareable & Forkable Snippets** | URL hash or none | **Embedded SQLite + Prisma `/s/:slug` persistence** (zero heavy DB install) |
| **Bilingual & RTL Support** | English only | **Full English (`LTR`) & Persian (`RTL`)** with `Doran Pro`, `Vazirmatn` & `JetBrains Mono` |

---

## Core Capabilities

### 1. 19 Interactive JavaScript Concept Visualizers (`/topic/:topicSlug`)

Every lab begins with an **"In Plain Words"** zero-jargon analogy (`plainIntro`), followed by synchronized step-by-step runtime diagrams, source highlighting, common mistakes, and interview Q&A across **4 curriculum tracks** (`7` Beginner, `8` Intermediate, `4` Advanced):

| Track | # | Concept | Route | Level | What You Visualize |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Async & Event Loop** | `01` | **Event Loop** | `/topic/event-loop` | Intermediate | Live AST sandbox modeling `Call Stack`, `Web APIs`, `Microtask Queue`, `Macrotask Queue`, and dual-ring `EventLoopGear` |
| | `05` | **Promises** | `/topic/promises` | Intermediate | Promise state machine (`pending` → `fulfilled` / `rejected`), `.then()` chaining, `.catch()` recovery, and microtask scheduling |
| | `18` | **Async / Await** | `/topic/async-await` | Intermediate | Live AST-powered frame suspension on `await` and continuation scheduling via the Microtask Queue |
| | `19` | **Debounce & Throttle** | `/topic/debounce-throttle` | Beginner | Virtual burst-event timeline comparing inactivity reset windows vs fixed cooldown intervals |
| **Scope & Context** | `02` | **Hoisting** | `/topic/hoisting` | Beginner | Side-by-side Source vs *"How JS Sees It"*, Creation vs Execution phases, and Temporal Dead Zone (TDZ) |
| | `03` | **Execution Context** | `/topic/execution-context` | Intermediate | Global & Function Execution Context stack, `this` binding, `[[Outer]]` references, and Creation checklist |
| | `04` | **Closures** | `/topic/closures` | Intermediate | Active `Call Stack` alongside heap-preserved `Closure(...)` lexical records after outer frames pop |
| | `06` | **`this` Keyword** | `/topic/this-keyword` | Intermediate | Call-site analyzer across Implicit, Explicit (`.call` / `.apply` / `.bind`), `new`, and Lexical Arrow bindings |
| | `07` | **Scope Chain** | `/topic/scope-chain` | Intermediate | Identifier lookup traversal across Block Scope → Function Scope → Global Scope |
| **Memory & Prototypes** | `11` | **Prototypal Inheritance** | `/topic/prototypal-inheritance` | Advanced | Linked `[[Prototype]]` / `__proto__` chain traversal, `Object.create`, and property shadowing |
| | `12` | **Reference vs Value** | `/topic/reference-value` | Beginner | Stack primitives vs heap object pointers, mutation side effects, and `structuredClone` |
| | `13` | **Heap & Stack** | `/topic/heap-stack` | Advanced | Stack frame lifecycles, heap memory allocation, and call-stack overflow mechanics |
| | `14` | **Garbage Collection** | `/topic/garbage-collection` | Advanced | Mark-and-Sweep reachability from roots and unreachable object reclamation |
| | `15` | **Generators & Iterators** | `/topic/generators` | Advanced | `suspendedStart` / `suspendedYield` / `closed` states and bidirectional `yield` ↔ `.next(val)` flow |
| **Language & Platform** | `08` | **Type Coercion** | `/topic/type-coercion` | Beginner | `==` vs `===` Abstract Equality pipeline (`ToPrimitive`, `ToNumber`) and operator coercion rules |
| | `09` | **Destructuring** | `/topic/destructuring` | Beginner | Visual unpacking of objects/arrays, default values, renaming, and nested extraction |
| | `10` | **Spread & Rest** | `/topic/spread-rest` | Beginner | Visual expansion vs collection across arrays, shallow object copies, and function arguments |
| | `16` | **Event Delegation** | `/topic/event-delegation` | Beginner | Capture, Target, Bubble phases, `stopPropagation()`, and parent-level DOM event delegation |
| | `17` | **Modules & Imports** | `/topic/modules-imports` | Intermediate | Three-phase ES module loading (Construction, Instantiation, Evaluation) and live read-only bindings |

---

### 2. Guided 3-Card Onboarding (`StarterJourneyDeck`)

At the top of the catalog (`/`), newcomers can flip or swipe through an interactive 3-card stacked deck (`01 Execution Context` → `02 Event Loop` → `03 AST Sandbox & Arena`) to build a core mental model before exploring the 19-lab grid. Dismissed state persists via `localStorage`.

---

### 3. Live AST Simulation Engine & Shareable Sandbox (`/sandbox`, `/s/:slug`)

User JavaScript runs through a deterministic, isolated four-stage pipeline with **zero uncontrolled raw `eval()`**:

```text
User Code
   │
   ▼
[1] parser.ts ────────► Acorn AST parsing + security validation
   │                      • Blocks eval, Function, .constructor escapes, with, import(), async function*, __$el_*
   ▼
[2] instrumenter.ts ──► AST transformation & astring codegen
   │                      • Injects __$el_trace(line) before executable statements
   │                      • Tracks sync call frames (__$el_enterFrame / __$el_exitFrame)
   │                      • Lowers async functions, await & for-await-of to generators (__$el_runAsync)
   │                      • Enforces a 500-iteration Infinite Loop Guard (__$el_guard) + catch abort checks
   ▼
[3] sandbox.ts ───────► Isolated strict-mode sandbox
   │                      • Shadows host browser & Node globals (window, document, globalThis, process, require, etc.)
   │                      • Spec-faithful MockPromise (alreadyResolved, Promise.any, Promise.withResolvers)
   │                      • Virtual-time Event Loop draining Microtasks before every Macrotask (setTimeout / clearTimeout)
   ▼
[4] SimulationStep[] ─► Deterministic execution trace driving VisualizerBoard, EventLoopGear, Controls & ConsolePanel
```

- **CodeMirror 6 Editor:** Synchronized syntax palettes for both themes, curated presets, and an **AST Inspector** modal.
- **Persistent Snippet Sharing & Forking (`/s/:slug`):** Backed by embedded **SQLite + Prisma** (`nanoid` slugs) with view and fork counters.

---

### 4. Try Tracing This Event Loop Puzzle

Paste or open a snippet like this in `/sandbox` to watch every synchronous frame, microtask, and macrotask move across queues:

```javascript
console.log('1: Script Start');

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

console.log('5: Script End');
```

**Actual Execution Output (`Call Stack` → `Microtask Queue` → `Macrotask Queue`):**
1. `'1: Script Start'` — runs synchronously on the Call Stack.
2. `setTimeout(..., 0)` — registers a timer in Web APIs and queues its callback in the **Macrotask Queue**.
3. `Promise.resolve().then(...)` — queues the first reaction in the **Microtask Queue**.
4. `'5: Script End'` — finishes synchronous script execution; Call Stack becomes empty.
5. `'3: Promise.then 1'` — Event Loop drains the Microtask Queue before taking any Macrotask, then chains the second `.then()`.
6. `'4: Promise.then 2'` — drained immediately in the same microtask checkpoint.
7. `'2: setTimeout (Macrotask)'` — Event Loop pops the Macrotask only after all microtasks finish.

---

### 5. Predict-First Interview Challenge Arena (`/challenges`)

- Pre-seeded with **10 classic Event Loop interview puzzles** (`EASY` to `MIND_BENDING`).
- **Predict-First Lock:** Explanations unlock only after predicting `console.log` order via **Drag & Drop**, **Move Up/Down**, or **Line-by-Line** entry, verified server-side.
- **"Visualize Why":** Deep-links any puzzle straight into `/sandbox` so you can step through the exact Event Loop state transitions.
- Includes difficulty/search filtering, sorting (`difficulty_asc`, `difficulty_desc`, `newest`), and a modal to submit custom community challenges.

---

### 6. Design System, Typography & Bilingual RTL/LTR

- **Nocturnal Charcoal Dark (`#0E1015`) & Alabaster Paper Light (`#F3F5F9`):** Built around **Signal Coral** (`#EE684B` / `#CA4124`), **Royal Cobalt** (`#5C9CFF` / `#2563D6`), and **Brushed Brass** (`#E5B252` / `#B07414`), paired with custom SVG topic emblems (`StudioLogos`), top-to-bottom View Transitions curtain sweep (`ThemeContext`), and Lenis smooth wheel scrolling (`SmoothScroll`).
- **3-Tier Typography:**
  - **Display:** `Doran` & `Doran FaNum` (`client/public/fonts/doran/*.woff2`, automatic `:dir(rtl)` numeral switching).
  - **Body & UI:** `Inter` (`LTR`) and `Vazirmatn` (`RTL`, preserving cursive ligatures with generous line heights).
  - **Code:** `JetBrains Mono` strictly locked to `dir="ltr"` across editors, console streams, and inline syntax chips.
- **Quick Search (`⌘K` / `Ctrl+K`):** Instant search across all 19 JavaScript concepts from anywhere in the app.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 18, TypeScript, Vite 6, Tailwind CSS 3, Framer Motion, Lenis, React Router 6, CodeMirror 6, Acorn + `acorn-walk` + `astring`, Lucide Icons, Vitest + Testing Library |
| **Backend (`server/`)** | Node.js, Express 4, TypeScript, Prisma 6, SQLite (zero-install embedded DB), Zod, Helmet, CORS, `express-rate-limit`, `nanoid`, Vitest + Supertest |
| **Infrastructure** | Multi-stage Dockerfiles (`server/Dockerfile`, `client/Dockerfile`), Nginx reverse proxy (`client/nginx.conf`), `docker-compose.yml` |

---

## Project Structure

```text
eventloop-studio/
├── client/
│   ├── public/fonts/doran/        # Local Doran & DoranFaNum .woff2 display fonts
│   ├── src/
│   │   ├── components/            # TopBar, StarterJourneyDeck, VisualizerBoard, EventLoopGear, Editor, modals
│   │   ├── components/visualizers/# Specialized visualizers for all 19 JS topics
│   │   ├── context/               # ThemeContext (View Transitions sweep) & I18nContext (EN/FA)
│   │   ├── data/topics/           # Bilingual content & scenarios for all 19 topics
│   │   ├── engine/                # parser.ts, instrumenter.ts, sandbox.ts, presets.ts, localizeTrace.ts
│   │   ├── pages/                 # CatalogPage, TopicPage, PlaygroundPage, ChallengesPage
│   │   ├── services/api.ts        # Typed REST client
│   │   └── utils/formatters.ts    # Locale-aware index/digit formatting
│   └── tests/                     # engine.test.ts (32) + ui.test.tsx (15)
├── server/
│   ├── prisma/                    # schema.prisma (SQLite Snippet, Challenge) & seed.ts (10 challenges)
│   ├── src/
│   │   ├── controllers/           # snippetController.ts, challengeController.ts
│   │   ├── middlewares/           # validate.ts, rateLimiter.ts, errorHandler.ts
│   │   ├── routes/                # /api/health, /api/snippets, /api/challenges
│   │   └── validators/schemas.ts  # Zod request & query validation schemas
│   └── tests/                     # api.test.ts (19)
├── .env.example                   # Environment variable template
├── .gitattributes                 # Cross-platform line ending rules (CRLF for .bat)
├── docker-compose.yml             # Express API (with persistent SQLite volume) + Nginx client
├── LICENSE                        # Apache License 2.0
├── NOTICE                         # Copyright & attribution notice
├── README.md                      # English documentation
├── README.fa.md                   # Persian (فارسی) documentation
└── setup-and-run.bat              # One-click Windows installer & launcher
```

---

## API Overview

Base path: `/api` (proxied automatically in dev by Vite and in Docker by Nginx).

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/snippets` | Save a new shareable sandbox snippet (`nanoid` slug) |
| `GET` | `/api/snippets/:slug` | Fetch a shared snippet and increment view counter |
| `POST` | `/api/snippets/:slug/fork` | Fork an existing snippet into a new slug |
| `GET` | `/api/challenges` | List challenges with `difficulty`, `sort` (`difficulty_asc` \| `difficulty_desc` \| `newest`), and `search` |
| `POST` | `/api/challenges` | Create a new predict-first challenge |
| `POST` | `/api/challenges/:id/verify` | Verify predicted `console.log` order against expected output |
| `POST` | `/api/challenges/:id/upvote` | Upvote a challenge |

---

## Getting Started

### Option 1: One-Click Windows Setup (`setup-and-run.bat`)

On Windows 10/11, simply double-click [`setup-and-run.bat`](setup-and-run.bat) (or run it from terminal). With embedded **SQLite**, there is **zero heavy external database download** — it automatically:
- Creates `server/.env` (`DATABASE_URL="file:./dev.db"`) if missing
- Installs missing/updated npm dependencies, generates Prisma client, pushes schema to `server/prisma/dev.db` & seeds the 10 Interview Arena challenges
- Launches both backend (`4000`) and frontend (`5173`) and opens `http://localhost:5173` automatically (or uses Docker Compose if Docker Desktop is active and chosen)

### Option 2: Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

> **Production note:** Before deploying beyond `localhost`, set `CORS_ORIGIN` in `.env` to your public frontend origin. SQLite persists inside the `sqlite_data` Docker volume.

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000/api/health`

### Option 3: Manual Local Development Setup

Requires only **Node.js >= 20** (no external database installation required).

1. **Configure environment:**
   Create `server/.env` from `.env.example` (`DATABASE_URL="file:./dev.db"`).
2. **Start the backend (`server/`):**
   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
3. **Start the frontend (`client/`):**
   ```bash
   cd client
   npm install
   npm run dev -- --host
   ```
4. Open `http://localhost:5173`.

---

## Tests & Production Builds

```bash
# Backend: 19/19 Vitest + Supertest tests & TypeScript build
cd server && npm test && npm run build

# Frontend: 49/49 Vitest tests (33 AST engine + 16 UI integration) & Vite production build
cd client && npm test && npm run build
```

---

## Frequently Asked Questions

- **What runs first in JavaScript: `Promise.then` (Microtask) or `setTimeout(..., 0)` (Macrotask)?**
  `Promise.then` runs first. Whenever the Call Stack clears, the Event Loop drains the entire **Microtask Queue** (including newly chained microtasks) before dequeuing a single task from the **Macrotask Queue**.
- **How does EventLoop Studio execute arbitrary JavaScript safely without raw `eval`?**
  User scripts are parsed with **Acorn**, statically checked to reject unsafe constructs (`eval`, `Function`, `.constructor` escapes, `with`, `import()`), instrumented via AST transforms + **Astring** with a 500-iteration loop guard, and executed in a strict sandbox that shadows host globals and mocks `Promise`, `queueMicrotask`, and timers.
- **Does it support `async`/`await` execution visualization?**
  Yes. The AST instrumenter lowers `async` functions, `await` expressions, and `for await...of` loops into generator state machines so the visualizer pauses frames on `await` and shows continuations entering the Microtask Queue.
- **Is there a Persian (RTL) interface?**
  Yes. Switching `EN | فا` in the top bar toggles `dir="rtl"`, Persian Mentor explanations across all 19 labs, localized indices, and `Doran FaNum` + `Vazirmatn` typography while keeping code editors strictly `LTR`.

---

## License

Licensed under the **Apache License, Version 2.0** — see [LICENSE](LICENSE) and [NOTICE](NOTICE) for details.
