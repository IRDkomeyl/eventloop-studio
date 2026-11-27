import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPrisma = vi.hoisted(() => ({
  snippet: {
    create: vi.fn(),
    update: vi.fn(),
    findUnique: vi.fn(),
  },
  challenge: {
    findMany: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  $transaction: vi.fn(),
}));

vi.mock('../src/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import { createApp } from '../src/app';
import { shuffleOutputs } from '../src/controllers/challengeController';

const app = createApp();

describe('EventLoop Studio API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('returns health status ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });

  describe('Snippets API', () => {
    it('POST /api/snippets creates a snippet with default Anonymous author', async () => {
      const createdSnippet = {
        id: 'uuid-1',
        slug: 'AbCd1234',
        title: 'Test Snippet',
        code: "console.log('hi');",
        authorName: 'Anonymous',
        views: 0,
        forksCount: 0,
        createdAt: new Date().toISOString(),
      };
      mockPrisma.snippet.create.mockResolvedValue(createdSnippet);

      const res = await request(app)
        .post('/api/snippets')
        .send({ title: 'Test Snippet', code: "console.log('hi');", authorName: '   ' });

      expect(res.status).toBe(201);
      expect(res.body.snippet.authorName).toBe('Anonymous');
      expect(res.body.sharePath).toBe('/s/AbCd1234');
      expect(mockPrisma.snippet.create).toHaveBeenCalledTimes(1);
    });

    it('POST /api/snippets rejects empty or whitespace-only code with 400', async () => {
      const resEmpty = await request(app)
        .post('/api/snippets')
        .send({ title: 'Empty', code: '' });
      expect(resEmpty.status).toBe(400);
      expect(resEmpty.body.error).toBe('Validation failed');

      const resBlank = await request(app)
        .post('/api/snippets')
        .send({ title: 'Blank', code: '   \n  ' });
      expect(resBlank.status).toBe(400);
      expect(resBlank.body.error).toBe('Validation failed');
    });

    it('GET /api/snippets/:slug increments views and returns snippet', async () => {
      const snippet = {
        id: 'uuid-1',
        slug: 'AbCd1234',
        title: 'Test',
        code: "console.log('1');",
        authorName: 'Ada',
        views: 5,
        forksCount: 1,
        createdAt: new Date().toISOString(),
      };
      mockPrisma.snippet.update.mockResolvedValue(snippet);

      const res = await request(app).get('/api/snippets/AbCd1234');

      expect(res.status).toBe(200);
      expect(res.body.snippet.views).toBe(5);
      expect(mockPrisma.snippet.update).toHaveBeenCalledWith({
        where: { slug: 'AbCd1234' },
        data: { views: { increment: 1 } },
      });
    });

    it('GET /api/snippets/:slug returns 404 when snippet does not exist', async () => {
      mockPrisma.snippet.update.mockRejectedValue({ code: 'P2025' });

      const res = await request(app).get('/api/snippets/NotFound1');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Snippet not found');
    });

    it('POST /api/snippets/:slug/fork increments forksCount and returns forked snippet', async () => {
      const original = {
        id: 'uuid-1',
        slug: 'Orig1234',
        title: 'Original',
        code: 'console.log(1);',
        authorName: 'Ada',
        views: 10,
        forksCount: 0,
      };
      const forked = {
        id: 'uuid-2',
        slug: 'Fork5678',
        title: 'Fork of Original',
        code: 'console.log(2);',
        authorName: 'Bob',
        views: 0,
        forksCount: 0,
      };
      mockPrisma.snippet.findUnique.mockResolvedValue(original);
      mockPrisma.$transaction.mockResolvedValue([
        { ...original, forksCount: 1 },
        forked,
      ]);

      const res = await request(app)
        .post('/api/snippets/Orig1234/fork')
        .send({ code: 'console.log(2);', authorName: 'Bob' });

      expect(res.status).toBe(201);
      expect(res.body.snippet.title).toBe('Fork of Original');
      expect(res.body.parentSlug).toBe('Orig1234');
      expect(res.body.sharePath).toBe('/s/Fork5678');
    });
  });

  describe('Challenges API', () => {
    const validUuid = '11111111-1111-4111-8111-111111111101';

    it('shuffleOutputs scrambles distinct elements', () => {
      const items = ['1', '2', '3', '4'];
      const scrambled = shuffleOutputs(items);
      expect(scrambled).toHaveLength(4);
      expect([...scrambled].sort()).toEqual([...items].sort());
      expect(scrambled).not.toEqual(items);
    });

    it('GET /api/challenges supports difficulty filter and omits raw ordered expectedOutput', async () => {
      mockPrisma.challenge.findMany.mockResolvedValue([
        {
          id: validUuid,
          title: 'Sync vs Timer',
          description: 'Test description',
          code: "console.log('a'); console.log('b');",
          expectedOutput: ['a', 'b'],
          difficulty: 'EASY',
          upvotes: 10,
          solvedCount: 5,
          createdAt: new Date().toISOString(),
        },
      ]);

      const res = await request(app).get('/api/challenges?difficulty=EASY&sort=difficulty_asc');

      expect(res.status).toBe(200);
      expect(res.body.challenges).toHaveLength(1);
      expect(res.body.challenges[0].outputCount).toBe(2);
      expect(res.body.challenges[0].shuffledOutputs).toHaveLength(2);
      expect(res.body.challenges[0].expectedOutput).toBeUndefined();
      expect(mockPrisma.challenge.findMany).toHaveBeenCalledWith({
        where: { difficulty: 'EASY' },
        orderBy: [{ difficulty: 'asc' }, { id: 'asc' }],
      });
    });

    it('GET /api/challenges sorts EASY -> MEDIUM -> HARD -> MIND_BENDING semantically (not alphabetically)', async () => {
      mockPrisma.challenge.findMany.mockResolvedValue([
        {
          id: '11111111-1111-4111-8111-111111111103',
          title: 'Hard Puzzle',
          description: 'Hard',
          code: 'console.log(3);',
          expectedOutput: ['3'],
          difficulty: 'HARD',
          upvotes: 0,
          solvedCount: 0,
          createdAt: new Date().toISOString(),
        },
        {
          id: '11111111-1111-4111-8111-111111111102',
          title: 'Medium Puzzle',
          description: 'Medium',
          code: 'console.log(2);',
          expectedOutput: ['2'],
          difficulty: 'MEDIUM',
          upvotes: 0,
          solvedCount: 0,
          createdAt: new Date().toISOString(),
        },
        {
          id: '11111111-1111-4111-8111-111111111104',
          title: 'Mind Bending Puzzle',
          description: 'Mind Bending',
          code: 'console.log(4);',
          expectedOutput: ['4'],
          difficulty: 'MIND_BENDING',
          upvotes: 0,
          solvedCount: 0,
          createdAt: new Date().toISOString(),
        },
        {
          id: '11111111-1111-4111-8111-111111111101',
          title: 'Easy Puzzle',
          description: 'Easy',
          code: 'console.log(1);',
          expectedOutput: ['1'],
          difficulty: 'EASY',
          upvotes: 0,
          solvedCount: 0,
          createdAt: new Date().toISOString(),
        },
      ]);

      const ascRes = await request(app).get('/api/challenges?sort=difficulty_asc');
      expect(ascRes.status).toBe(200);
      expect(ascRes.body.challenges.map((c: { difficulty: string }) => c.difficulty)).toEqual([
        'EASY',
        'MEDIUM',
        'HARD',
        'MIND_BENDING',
      ]);

      const descRes = await request(app).get('/api/challenges?sort=difficulty_desc');
      expect(descRes.status).toBe(200);
      expect(descRes.body.challenges.map((c: { difficulty: string }) => c.difficulty)).toEqual([
        'MIND_BENDING',
        'HARD',
        'MEDIUM',
        'EASY',
      ]);
    });

    it('POST /api/challenges rejects invalid JS syntax', async () => {
      const res = await request(app)
        .post('/api/challenges')
        .send({
          title: 'Broken Syntax',
          description: 'Invalid code test challenge',
          code: 'console.log(((()',
          expectedOutput: ['1'],
          difficulty: 'EASY',
        });

      expect(res.status).toBe(400);
      expect(res.body.details[0].message).toContain('JavaScript syntax error');
    });

    it('POST /api/challenges rejects code without real console output (including commented-out calls)', async () => {
      const res = await request(app)
        .post('/api/challenges')
        .send({
          title: 'No Console Call',
          description: 'Valid JS without console output',
          code: 'const x = 1 + 2;',
          expectedOutput: ['3'],
          difficulty: 'EASY',
        });

      expect(res.status).toBe(400);
      expect(res.body.details[0].message).toContain('console.log');

      const resCommentOnly = await request(app)
        .post('/api/challenges')
        .send({
          title: 'Commented Console Call',
          description: 'Only has console.log inside a comment',
          code: "// console.log('fake');\nconst x = 1 + 2;",
          expectedOutput: ['3'],
          difficulty: 'EASY',
        });

      expect(resCommentOnly.status).toBe(400);
      expect(resCommentOnly.body.details[0].message).toContain('console.log');

      mockPrisma.challenge.create.mockResolvedValue({
        id: validUuid,
        title: 'Info Output',
        description: 'Uses console.info inside code',
        code: "console.info('hello');",
        expectedOutput: ['hello'],
        difficulty: 'EASY',
        upvotes: 0,
        solvedCount: 0,
        createdAt: new Date().toISOString(),
      });
      const resInfo = await request(app)
        .post('/api/challenges')
        .send({
          title: 'Info Output',
          description: 'Uses console.info inside code',
          code: "console.info('hello');",
          expectedOutput: ['hello'],
          difficulty: 'EASY',
        });
      expect(resInfo.status).toBe(201);
    });

    it('POST /api/challenges creates a valid challenge', async () => {
      const created = {
        id: validUuid,
        title: 'Promise Order',
        description: 'Predict microtask vs sync execution order',
        code: "console.log('1'); Promise.resolve().then(() => console.log('2'));",
        expectedOutput: ['1', '2'],
        difficulty: 'MEDIUM',
        upvotes: 0,
        solvedCount: 0,
        createdAt: new Date().toISOString(),
      };
      mockPrisma.challenge.create.mockResolvedValue(created);

      const res = await request(app)
        .post('/api/challenges')
        .send({
          title: created.title,
          description: created.description,
          code: created.code,
          expectedOutput: created.expectedOutput,
          difficulty: created.difficulty,
        });

      expect(res.status).toBe(201);
      expect(res.body.challenge.id).toBe(validUuid);
    });

    it('POST /api/challenges/:id/verify marks correct prediction and increments solvedCount', async () => {
      mockPrisma.challenge.findUnique.mockResolvedValue({
        id: validUuid,
        expectedOutput: ['1', '3', '2'],
        solvedCount: 10,
      });
      mockPrisma.challenge.update.mockResolvedValue({ solvedCount: 11 });

      const res = await request(app)
        .post(`/api/challenges/${validUuid}/verify`)
        .send({ prediction: ['1', '3', '2'] });

      expect(res.status).toBe(200);
      expect(res.body.correct).toBe(true);
      expect(res.body.firstMismatchIndex).toBe(-1);
      expect(res.body.solvedCount).toBe(11);
      expect(mockPrisma.challenge.update).toHaveBeenCalledTimes(1);
    });

    it('POST /api/challenges/:id/verify reports mismatch index on wrong prediction', async () => {
      mockPrisma.challenge.findUnique.mockResolvedValue({
        id: validUuid,
        expectedOutput: ['1', '3', '2'],
        solvedCount: 10,
      });

      const res = await request(app)
        .post(`/api/challenges/${validUuid}/verify`)
        .send({ prediction: ['1', '2', '3'] });

      expect(res.status).toBe(200);
      expect(res.body.correct).toBe(false);
      expect(res.body.firstMismatchIndex).toBe(1);
      expect(res.body.solvedCount).toBe(10);
      expect(mockPrisma.challenge.update).not.toHaveBeenCalled();
    });

    it('POST /api/challenges/:id/upvote increments upvotes', async () => {
      mockPrisma.challenge.update.mockResolvedValue({ id: validUuid, upvotes: 43 });

      const res = await request(app).post(`/api/challenges/${validUuid}/upvote`);

      expect(res.status).toBe(200);
      expect(res.body.challenge.upvotes).toBe(43);
    });

    it('POST /api/challenges/:id/upvote rejects non-UUID id with 400', async () => {
      const res = await request(app).post('/api/challenges/not-a-uuid/upvote');
      expect(res.status).toBe(400);
    });
  });

  describe('CORS & Seed Module Safety', () => {
    it('rejects disallowed CORS origins with HTTP 403 instead of 500', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil.example.com');

      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Origin not allowed by CORS');

      const preflight = await request(app)
        .options('/api/challenges')
        .set('Origin', 'https://evil.example.com')
        .set('Access-Control-Request-Method', 'POST');

      expect(preflight.status).toBe(403);
      expect(preflight.body.error).toBe('Origin not allowed by CORS');
    });

    it('allows configured CORS origins with HTTP 200', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'http://localhost:5173');

      expect(res.status).toBe(200);
      expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    });

    it('exports SEED_CHALLENGES without triggering database seeding on import', async () => {
      const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const exitSpy = vi
        .spyOn(process, 'exit')
        .mockImplementation((() => undefined) as never);

      try {
        const { SEED_CHALLENGES } = await import('../prisma/seed');
        await new Promise((resolve) => setTimeout(resolve, 20));

        expect(SEED_CHALLENGES.length).toBeGreaterThanOrEqual(8);
        expect(logSpy).not.toHaveBeenCalled();
        expect(errSpy).not.toHaveBeenCalled();
        expect(exitSpy).not.toHaveBeenCalled();
      } finally {
        logSpy.mockRestore();
        errSpy.mockRestore();
        exitSpy.mockRestore();
      }
    });
  });
});
