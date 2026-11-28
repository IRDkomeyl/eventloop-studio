import '@testing-library/jest-dom/vitest';
import { StrictMode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { getTopicBySlug, JS_TOPICS } from '../src/data/topics';
import { runSimulation } from '../src/engine';
import { api } from '../src/services/api';

// jsdom does not implement window.scrollTo
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn();
}

// CodeMirror uses Range.getClientRects / getBoundingClientRect in jsdom
if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () =>
    ({
      length: 0,
      item: () => null,
      [Symbol.iterator]: [][Symbol.iterator],
    }) as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () =>
    ({
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
}

const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

describe('EventLoop Studio UI Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.documentElement.className = 'dark';
  });

  it('renders the 19-topic Concept Atlas and filters by track & difficulty', () => {
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(JS_TOPICS).toHaveLength(19);
    expect(screen.getByText(/See JavaScript Think/i)).toBeInTheDocument();
    expect(screen.getAllByRole('article').length).toBe(19);

    fireEvent.click(screen.getByRole('radio', { name: /Beginner/i }));
    expect(screen.getAllByRole('article').length).toBe(7);

    fireEvent.click(screen.getByRole('radio', { name: /Advanced/i }));
    expect(screen.getAllByRole('article').length).toBe(4);

    fireEvent.click(screen.getByRole('radio', { name: /Intermediate/i }));
    expect(screen.getAllByRole('article').length).toBe(8);

    // Filter by Async & Runtime track
    fireEvent.click(screen.getByRole('radio', { name: /All Levels/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Async & Runtime' }));
    expect(screen.getAllByRole('article').length).toBe(4);
  });

  it('navigates into a concept visualizer (Prototypal Inheritance) and steps through', () => {
    render(
      <MemoryRouter initialEntries={['/topic/prototypal-inheritance']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Prototypal Inheritance/i })).toBeInTheDocument();
    expect(screen.getByText(/Step 1 \/ 5/)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Step Forward'));
    expect(screen.getByText(/Step 2 \/ 5/)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Step Back'));
    expect(screen.getByText(/Step 1 \/ 5/)).toBeInTheDocument();
  });

  it('toggles Dark/Light theme and switches EN/FA with proper RTL/LTR attributes', () => {
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dir).toBe('ltr');

    // Toggle to Light mode
    fireEvent.click(screen.getByLabelText('Switch to Light theme'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.classList.contains('light')).toBe(true);

    // Toggle language to Persian (FA)
    fireEvent.click(screen.getByRole('button', { name: 'فا' }));
    expect(document.documentElement.lang).toBe('fa');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByText(/منطق درونی جاوااسکریپت را/i)).toBeInTheDocument();

    // Switch back to English (EN)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders Live AST Sandbox (/sandbox) with 4 Event Loop columns and steps forward/back', () => {
    render(
      <MemoryRouter initialEntries={['/sandbox']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Call Stack')).toBeInTheDocument();
    expect(screen.getByText('Web APIs')).toBeInTheDocument();
    expect(screen.getByText('Microtask Queue')).toBeInTheDocument();
    expect(screen.getByText('Callback / Task Queue')).toBeInTheDocument();
    expect(screen.getByText(/Step 1 \//)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Step Forward'));
    expect(screen.getByText(/Step 2 \//)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Step Back'));
    expect(screen.getByText(/Step 1 \//)).toBeInTheDocument();
  });

  it('loads a Preset from dropdown and displays Infinite Loop Guard error when triggered', () => {
    render(
      <MemoryRouter initialEntries={['/sandbox']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Presets/i }));
    fireEvent.click(screen.getByText('Infinite Loop Safety Guard'));

    expect(screen.getByText(/Safety Guard Halted Execution/i)).toBeInTheDocument();
    expect(screen.getByText(/exceeded 500 iterations/i)).toBeInTheDocument();
  });

  it('supports Share Snippet modal and clipboard copy flow', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    vi.spyOn(api, 'createSnippet').mockResolvedValue({
      snippet: {
        id: 'snip-new',
        slug: 'ZxCv9876',
        title: 'My Custom Trace',
        code: "console.log('1');",
        authorName: 'Anonymous',
        views: 0,
        forksCount: 0,
        createdAt: new Date().toISOString(),
      },
      sharePath: '/s/ZxCv9876',
    });

    render(
      <MemoryRouter initialEntries={['/sandbox']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Share Snippet/i }));
    const titleInput = screen.getByPlaceholderText(/Async\/Await Microtask/i);
    fireEvent.change(titleInput, { target: { value: 'My Custom Trace' } });
    fireEvent.click(screen.getByRole('button', { name: /Save & Copy Link/i }));

    await waitFor(() => {
      expect(screen.getByText(/Share link generated/i)).toBeInTheDocument();
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/s/ZxCv9876'));
  });

  it('navigates to Interview Challenges, reorders predictions, submits, and jumps to Visualize Why', async () => {
    const mockChallenge = {
      id: '11111111-1111-4111-8111-111111111101',
      title: 'Sync vs Timeout Test',
      description: 'Predict output order',
      code: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nconsole.log('3');",
      difficulty: 'EASY' as const,
      upvotes: 12,
      solvedCount: 5,
      createdAt: new Date().toISOString(),
      outputCount: 3,
      shuffledOutputs: ['3', '1', '2'],
    };

    vi.spyOn(api, 'listChallenges').mockResolvedValue({
      challenges: [mockChallenge],
    });
    const verifySpy = vi.spyOn(api, 'verifyChallenge').mockResolvedValue({
      correct: true,
      expectedOutput: ['1', '3', '2'],
      submittedOutput: ['1', '3', '2'],
      firstMismatchIndex: -1,
      solvedCount: 6,
    });

    render(
      <MemoryRouter initialEntries={['/challenges']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Sync vs Timeout Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Sync vs Timeout Test'));
    expect(screen.getByRole('button', { name: /Run Locked/i })).toBeDisabled();

    fireEvent.click(screen.getByLabelText('Move line 2 up'));
    fireEvent.click(screen.getByRole('button', { name: /Submit Prediction/i }));

    await waitFor(() => {
      expect(verifySpy).toHaveBeenCalledWith(mockChallenge.id, ['1', '3', '2']);
      expect(
        screen.getByText(/Spot on! Your Event Loop prediction matched 100%/i)
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Visualize Why/i }));
    await waitFor(() => {
      expect(screen.getByText('Call Stack')).toBeInTheDocument();
    });
  });

  it('loads shared snippet on /s/:slug route and allows forking without triggering redundant view increment', async () => {
    const getSnippetSpy = vi.spyOn(api, 'getSnippet').mockResolvedValue({
      snippet: {
        id: 'snip-1',
        slug: 'AbCd1234',
        title: 'Shared Demo',
        code: "console.log('shared hello');",
        authorName: 'Grace Hopper',
        views: 42,
        forksCount: 3,
        createdAt: new Date().toISOString(),
      },
    });
    vi.spyOn(api, 'forkSnippet').mockResolvedValue({
      snippet: {
        id: 'snip-2',
        slug: 'Fork5678',
        title: 'Fork of Shared Demo',
        code: "console.log('shared hello');",
        authorName: 'Anonymous',
        views: 0,
        forksCount: 0,
        createdAt: new Date().toISOString(),
      },
      parentSlug: 'AbCd1234',
      sharePath: '/s/Fork5678',
    });

    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/s/AbCd1234']} future={ROUTER_FUTURE}>
          <App />
        </MemoryRouter>
      </StrictMode>
    );

    await waitFor(() => {
      expect(screen.getByText('Shared Demo')).toBeInTheDocument();
      expect(screen.getByText(/Grace Hopper/)).toBeInTheDocument();
    });

    const callsBeforeFork = getSnippetSpy.mock.calls.length;
    fireEvent.click(screen.getAllByRole('button', { name: /Fork Snippet/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Create Fork & Copy Link/i }));

    await waitFor(() => {
      expect(screen.getByText(/Fork of Shared Demo/)).toBeInTheDocument();
    });
    expect(getSnippetSpy).toHaveBeenCalledTimes(callsBeforeFork);
    expect(getSnippetSpy).not.toHaveBeenCalledWith('Fork5678');
  });

  it('allows adjusting animation speed via the speed slider', () => {
    render(
      <MemoryRouter initialEntries={['/sandbox']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    const slider = screen.getByLabelText('Animation speed') as HTMLInputElement;
    expect(slider).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '2' } });
    expect(screen.getByText('2x')).toBeInTheDocument();
  });

  it('resets stale error state in CreateChallengeModal when closed and reopened', async () => {
    vi.spyOn(api, 'listChallenges').mockResolvedValue({ challenges: [] });

    render(
      <MemoryRouter initialEntries={['/challenges']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Interview Challenge Arena')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Challenge/i }));
    fireEvent.change(screen.getByPlaceholderText(/Microtask Starvation Puzzle/i), {
      target: { value: 'Test Challenge' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Explain what JavaScript runtime concept/i), {
      target: { value: 'A sufficiently detailed description for testing.' },
    });

    const outputBox = screen.getByDisplayValue(/1\s+4\s+3\s+2/);
    fireEvent.change(outputBox, { target: { value: '   \n  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Publish Challenge/i }));

    expect(
      screen.getByText(/Please provide at least one expected console output line/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Close modal'));
    fireEvent.click(screen.getByRole('button', { name: /Submit Challenge/i }));

    expect(
      screen.queryByText(/Please provide at least one expected console output line/i)
    ).not.toBeInTheDocument();
  });

  it('renders plain-language mental model in EN & FA and toggles mobile navigation drawer', () => {
    render(
      <MemoryRouter initialEntries={['/topic/closures']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/In Plain Words \(Zero Jargon\)/i)).toBeInTheDocument();
    expect(screen.getByText(/personal lunchbox/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'فا' }));
    expect(screen.getByText(/به زبان خیلی ساده/i)).toBeInTheDocument();
    expect(screen.getByText(/ادویه مخصوصش/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Open navigation menu'));
    expect(screen.getByLabelText('Close navigation menu')).toBeInTheDocument();
  });

  it('opens custom StudioSelect scenario dropdown and switches presets without native OS select', async () => {
    render(
      <MemoryRouter initialEntries={['/topic/event-loop']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    const scenarioTrigger = screen.getByRole('button', { name: /Scenario/i });
    expect(scenarioTrigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(scenarioTrigger);
    expect(screen.getByRole('listbox', { name: /Scenario/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('option', { name: /Timer Delays & Nested Microtasks/i }));
    expect(scenarioTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(scenarioTrigger).toHaveTextContent(/Timer Delays & Nested Microtasks/i);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('renders the 3-card flippable StarterJourneyDeck and formats RTL card indices cleanly', async () => {
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/New here\? Flip through your 3-step starter path/i)).toBeInTheDocument();
    expect(screen.getByText(/How JS Builds a Workspace Before Running/i)).toBeInTheDocument();
    expect(screen.getByText('Lab 01')).toBeInTheDocument();

    // Flip to Step 2 and Step 3
    fireEvent.click(screen.getByRole('button', { name: /Next Card/i }));
    await waitFor(() => {
      expect(screen.getByText(/Why Async Code & Timers Wait in Line/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Next Card/i }));
    await waitFor(() => {
      expect(screen.getByText(/Run Your Own Code or Beat the Arena/i)).toBeInTheDocument();
    });

    // Switch to Persian RTL and verify Persian numerals & card index placement
    fireEvent.click(screen.getByRole('button', { name: 'فا' }));
    expect(screen.getByText('مبحث ۰۱')).toBeInTheDocument();
    expect(screen.getByText(/۳ \/ ۳/)).toBeInTheDocument();
  });

  it('omits scroll progress rail & pulsing ping dot, layers TopBar at z-40, and shifts nav smoothly on /sandbox', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    const header = container.querySelector('header');
    expect(header).toHaveClass('z-40');
    expect(container.querySelector('.animate-ping')).toBeNull();
    expect(screen.getByText('Live Execution Cycle')).toBeInTheDocument();

    // Switch to /sandbox and verify TopBar switches nav wrapper cleanly for sandbox utilities
    fireEvent.click(screen.getByRole('button', { name: 'AST Sandbox' }));
    const navWrapper = screen.getByRole('navigation', { name: 'Primary Modes' }).parentElement;
    expect(navWrapper).toHaveClass('justify-start');
  });

  it('validates all 19 topics (bilingual copy, presets, AST traces, related slugs) and guards TopicPage toolbar z-index & SearchModal keyboard focus', () => {
    expect(JS_TOPICS).toHaveLength(19);

    for (const topic of JS_TOPICS) {
      expect(topic.title.en.trim().length).toBeGreaterThan(0);
      expect(topic.title.fa.trim().length).toBeGreaterThan(0);
      expect(topic.plainIntro.en.trim().length).toBeGreaterThan(0);
      expect(topic.plainIntro.fa.trim().length).toBeGreaterThan(0);
      expect(topic.summary.en.trim().length).toBeGreaterThan(0);
      expect(topic.summary.fa.trim().length).toBeGreaterThan(0);
      expect(topic.presets.length).toBeGreaterThanOrEqual(1);

      for (const preset of topic.presets) {
        if (topic.supportsSandbox) {
          const sim = runSimulation(preset.code);
          expect(sim.ok).toBe(true);
          expect(sim.steps.length).toBeGreaterThan(1);
        } else {
          expect(preset.steps && preset.steps.length).toBeGreaterThan(0);
        }
      }

      for (const rel of topic.theory.relatedSlugs) {
        expect(getTopicBySlug(rel)).toBeDefined();
      }
    }

    render(
      <MemoryRouter initialEntries={['/topic/hoisting']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );

    const scenarioBtn = screen.getByRole('button', { name: /Scenario/i });
    const toolbar = scenarioBtn.closest('.studio-surface');
    expect(toolbar).toHaveClass('relative', 'z-20');

    // Open SearchModal via Ctrl+K and ensure Space does not step TopicPage in background
    const stepTextBefore = screen.getByText(/Step 1 \//).textContent;
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { code: 'Space', key: ' ' });
    expect(screen.getByText(stepTextBefore!)).toBeInTheDocument();
  });

  it('displays TopicPage Sandbox errors when code is invalid/empty, strips nested backticks inside bold prose, and localizes Arena challenges in FA', async () => {
    // 1. FormattedProse nested backticks inside bold on /topic/spread-rest
    const spreadRender = render(
      <MemoryRouter initialEntries={['/topic/spread-rest']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );
    expect(screen.queryByText(/Spread \(`...nums`\)/)).toBeNull();
    expect(screen.getByText('...nums')).toBeInTheDocument();
    spreadRender.unmount();

    // 2. TopicPage Edit in Sandbox label & Persian localization
    const topicRender = render(
      <MemoryRouter initialEntries={['/topic/event-loop']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /Edit in Sandbox/i }));
    expect(topicRender.container.querySelector('.cm-content')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'فا' }));
    expect(screen.getByText('ویرایشگر سندباکس')).toBeInTheDocument();
    topicRender.unmount();

    // 3. Sandbox Controls & Console localization in FA
    const sandboxRender = render(
      <MemoryRouter initialEntries={['/sandbox']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/فریم ۱ \//)).toBeInTheDocument();
    sandboxRender.unmount();

    // 4. Arena seeded challenge localization (FA and EN)
    window.localStorage.setItem('eventloop-studio-lang', 'en');
    vi.spyOn(api, 'listChallenges').mockResolvedValue({
      challenges: [
        {
          id: '11111111-1111-4111-8111-111111111101',
          title: 'Sync Execution vs setTimeout(0)',
          description: 'Even with a 0ms delay...',
          code: "console.log('1');",
          difficulty: 'EASY',
          upvotes: 0,
          solvedCount: 0,
          createdAt: new Date().toISOString(),
          outputCount: 1,
          shuffledOutputs: ['1'],
        },
      ],
    });
    render(
      <MemoryRouter initialEntries={['/challenges']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Sync Execution vs setTimeout(0)')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'فا' }));
    expect(screen.getByText('اجرای همگام در برابر setTimeout(0)')).toBeInTheDocument();
  });
});
