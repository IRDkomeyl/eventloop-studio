import { Difficulty, Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middlewares/errorHandler';

function isNotFoundError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'P2025'
  );
}

export function shuffleOutputs(items: string[]): string[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Ensure the shuffled order does not accidentally match the answer when distinct items exist
  const hasDistinct = new Set(copy).size > 1;
  const isIdentical = copy.every((val, idx) => val === items[idx]);
  if (hasDistinct && isIdentical && copy.length > 1) {
    const swapIdx = copy.findIndex((val) => val !== copy[0]);
    if (swapIdx > 0) {
      [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
    }
  }

  return copy;
}

export async function listChallenges(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { difficulty, sort, search } = req.query as {
      difficulty?: 'ALL' | Difficulty;
      sort?: 'difficulty_asc' | 'difficulty_desc' | 'newest';
      search?: string;
    };

    const where: Prisma.ChallengeWhereInput = {};

    if (difficulty && difficulty !== 'ALL') {
      where.difficulty = difficulty;
    }

    if (search && search.trim().length > 0) {
      const term = search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }

    let orderBy: Prisma.ChallengeOrderByWithRelationInput[];
    if (sort === 'newest') {
      orderBy = [{ createdAt: 'desc' }];
    } else if (sort === 'difficulty_desc') {
      orderBy = [{ difficulty: 'desc' }, { id: 'asc' }];
    } else {
      orderBy = [{ difficulty: 'asc' }, { id: 'asc' }];
    }

    const rows = await prisma.challenge.findMany({
      where,
      orderBy,
    });

    const challenges = rows.map((row) => {
      const expected = Array.isArray(row.expectedOutput)
        ? row.expectedOutput.map((item) => String(item))
        : [];
      return {
        id: row.id,
        title: row.title,
        description: row.description,
        code: row.code,
        difficulty: row.difficulty,
        upvotes: row.upvotes,
        solvedCount: row.solvedCount,
        createdAt: row.createdAt,
        outputCount: expected.length,
        shuffledOutputs: shuffleOutputs(expected),
      };
    });

    res.status(200).json({ challenges });
  } catch (err) {
    next(err);
  }
}

export async function createChallenge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { title, description, code, expectedOutput, difficulty } = req.body as {
      title: string;
      description: string;
      code: string;
      expectedOutput: string[];
      difficulty: Difficulty;
    };

    const created = await prisma.challenge.create({
      data: {
        title,
        description,
        code,
        expectedOutput,
        difficulty,
      },
    });

    res.status(201).json({
      challenge: {
        id: created.id,
        title: created.title,
        description: created.description,
        code: created.code,
        expectedOutput,
        difficulty: created.difficulty,
        upvotes: created.upvotes,
        solvedCount: created.solvedCount,
        createdAt: created.createdAt,
        outputCount: expectedOutput.length,
        shuffledOutputs: shuffleOutputs(expectedOutput),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyChallenge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const { prediction } = req.body as { prediction: string[] };

    const challenge = await prisma.challenge.findUnique({ where: { id } });
    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    const expectedOutput = Array.isArray(challenge.expectedOutput)
      ? challenge.expectedOutput.map((item) => String(item))
      : [];

    const normalizedPrediction = prediction.map((line) => line.trim());
    const normalizedExpected = expectedOutput.map((line) => line.trim());

    let firstMismatchIndex = -1;
    const maxLen = Math.max(normalizedExpected.length, normalizedPrediction.length);
    for (let i = 0; i < maxLen; i++) {
      if (normalizedExpected[i] !== normalizedPrediction[i]) {
        firstMismatchIndex = i;
        break;
      }
    }

    const correct =
      normalizedPrediction.length === normalizedExpected.length &&
      firstMismatchIndex === -1;

    let solvedCount = challenge.solvedCount;
    if (correct) {
      const updated = await prisma.challenge.update({
        where: { id: challenge.id },
        data: { solvedCount: { increment: 1 } },
        select: { solvedCount: true },
      });
      solvedCount = updated.solvedCount;
    }

    res.status(200).json({
      correct,
      expectedOutput,
      submittedOutput: prediction,
      firstMismatchIndex,
      solvedCount,
    });
  } catch (err) {
    next(err);
  }
}

export async function upvoteChallenge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params as { id: string };

    let updated;
    try {
      updated = await prisma.challenge.update({
        where: { id },
        data: { upvotes: { increment: 1 } },
        select: { id: true, upvotes: true },
      });
    } catch (err) {
      if (isNotFoundError(err)) {
        throw new AppError(404, 'Challenge not found');
      }
      throw err;
    }

    res.status(200).json({ challenge: updated });
  } catch (err) {
    next(err);
  }
}
