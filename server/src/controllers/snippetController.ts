import { NextFunction, Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { prisma } from '../lib/prisma';
import { AppError } from '../middlewares/errorHandler';

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'P2002'
  );
}

function isNotFoundError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'P2025'
  );
}

export async function createSnippet(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { title, code, authorName } = req.body as {
      title: string;
      code: string;
      authorName: string;
    };

    let created = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const slug = nanoid(8);
      try {
        created = await prisma.snippet.create({
          data: {
            slug,
            title,
            code,
            authorName: authorName || 'Anonymous',
          },
        });
        break;
      } catch (err) {
        if (!isUniqueViolation(err) || attempt === 2) {
          throw err;
        }
      }
    }

    if (!created) {
      throw new AppError(500, 'Could not allocate unique snippet slug');
    }

    res.status(201).json({
      snippet: created,
      sharePath: `/s/${created.slug}`,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSnippetBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params as { slug: string };

    let snippet;
    try {
      snippet = await prisma.snippet.update({
        where: { slug },
        data: { views: { increment: 1 } },
      });
    } catch (err) {
      if (isNotFoundError(err)) {
        throw new AppError(404, 'Snippet not found');
      }
      throw err;
    }

    res.status(200).json({ snippet });
  } catch (err) {
    next(err);
  }
}

export async function forkSnippet(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params as { slug: string };
    const { title, code, authorName } = (req.body ?? {}) as {
      title?: string;
      code?: string;
      authorName?: string;
    };

    const existing = await prisma.snippet.findUnique({ where: { slug } });
    if (!existing) {
      throw new AppError(404, 'Snippet not found');
    }

    const baseForkTitle = existing.title.startsWith('Fork of ')
      ? existing.title
      : `Fork of ${existing.title}`;
    const forkTitle = (title ?? baseForkTitle).slice(0, 120);
    const forkCode = code ?? existing.code;
    const forkAuthor = authorName || 'Anonymous';

    let forked = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const newSlug = nanoid(8);
      try {
        const [, createdFork] = await prisma.$transaction([
          prisma.snippet.update({
            where: { id: existing.id },
            data: { forksCount: { increment: 1 } },
          }),
          prisma.snippet.create({
            data: {
              slug: newSlug,
              title: forkTitle,
              code: forkCode,
              authorName: forkAuthor,
            },
          }),
        ]);
        forked = createdFork;
        break;
      } catch (err) {
        if (!isUniqueViolation(err) || attempt === 2) {
          throw err;
        }
      }
    }

    if (!forked) {
      throw new AppError(500, 'Could not allocate unique fork slug');
    }

    res.status(201).json({
      snippet: forked,
      parentSlug: existing.slug,
      sharePath: `/s/${forked.slug}`,
    });
  } catch (err) {
    next(err);
  }
}
