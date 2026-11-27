import { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Endpoint not found' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Malformed JSON request body' });
    return;
  }

  // Handle Prisma known error codes cleanly without importing internal classes at runtime
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code?: unknown }).code === 'string'
  ) {
    const code = (err as { code: string }).code;
    if (code === 'P2025') {
      res.status(404).json({ error: 'Requested resource was not found' });
      return;
    }
    if (code === 'P2002') {
      res.status(409).json({ error: 'Resource conflict: duplicate unique identifier' });
      return;
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[Server Error]', err);
  }

  res.status(500).json({ error: 'Internal server error' });
}
