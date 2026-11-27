import vm from 'node:vm';
import { z } from 'zod';

export function validateJavaScriptSyntax(code: string): { valid: boolean; error?: string } {
  try {
    // Compile-only syntax check using Node's VM parser; never executes the code.
    new vm.Script(code);
    return { valid: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JavaScript syntax';
    return { valid: false, error: message };
  }
}

export function stripCommentsRespectingStrings(code: string): string {
  let out = '';
  let i = 0;
  const n = code.length;
  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    // String or template literal
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < n) {
        const c = code[i];
        out += c;
        if (c === '\\') {
          i += 1;
          if (i < n) {
            out += code[i];
            i += 1;
          }
          continue;
        }
        i += 1;
        if (c === quote) break;
      }
      continue;
    }

    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < n && code[i] !== '\n') i += 1;
      out += ' ';
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i += 1;
      i += 2;
      out += ' ';
      continue;
    }

    out += ch;
    i += 1;
  }
  return out;
}

export const createSnippetSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Title must be at most 120 characters'),
  code: z
    .string()
    .min(1, 'Code cannot be empty')
    .max(30000, 'Code cannot exceed 30,000 characters')
    .refine((val) => val.trim().length > 0, 'Code cannot be blank'),
  authorName: z
    .string()
    .trim()
    .max(60, 'Author name must be at most 60 characters')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : 'Anonymous')),
});

export const forkSnippetSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .max(120, 'Title must be at most 120 characters')
      .optional(),
    code: z
      .string()
      .min(1, 'Code cannot be empty')
      .max(30000, 'Code cannot exceed 30,000 characters')
      .refine((val) => val.trim().length > 0, 'Code cannot be blank')
      .optional(),
    authorName: z
      .string()
      .trim()
      .max(60, 'Author name must be at most 60 characters')
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
  })
  .optional()
  .default({});

export const snippetSlugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(4, 'Invalid snippet slug')
    .max(32, 'Invalid snippet slug')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Slug contains invalid characters'),
});

export const Difficulty = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  HARD: 'HARD',
  MIND_BENDING: 'MIND_BENDING',
} as const;

export type Difficulty = (typeof Difficulty)[keyof typeof Difficulty];

export const difficultyEnumSchema = z.enum([
  Difficulty.EASY,
  Difficulty.MEDIUM,
  Difficulty.HARD,
  Difficulty.MIND_BENDING,
]);

export const listChallengesQuerySchema = z.object({
  difficulty: z
    .enum(['ALL', 'EASY', 'MEDIUM', 'HARD', 'MIND_BENDING'])
    .optional()
    .default('ALL'),
  sort: z
    .enum(['difficulty_asc', 'difficulty_desc', 'newest'])
    .optional()
    .default('difficulty_asc'),
  search: z.string().trim().max(100).optional(),
});

export const createChallengeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(600, 'Description must be at most 600 characters'),
  code: z
    .string()
    .min(5, 'Code must be at least 5 characters')
    .max(20000, 'Code cannot exceed 20,000 characters')
    .superRefine((code, ctx) => {
      const syntax = validateJavaScriptSyntax(code);
      if (!syntax.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `JavaScript syntax error: ${syntax.error}`,
        });
        return;
      }
      const withoutComments = stripCommentsRespectingStrings(code);
      if (!/\bconsole\.(log|warn|error|info)\b/.test(withoutComments)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            'Challenge code must contain at least one console.log/warn/error/info call',
        });
      }
    }),
  expectedOutput: z
    .array(z.string().max(500, 'Output line too long'))
    .min(1, 'Expected output must have at least 1 line')
    .max(100, 'Expected output cannot exceed 100 lines'),
  difficulty: difficultyEnumSchema,
});

export const challengeIdParamSchema = z.object({
  id: z.string().uuid('Invalid challenge ID format'),
});

export const verifyChallengeSchema = z.object({
  prediction: z
    .array(z.string().max(500))
    .min(1, 'Prediction cannot be empty')
    .max(100, 'Prediction cannot exceed 100 lines'),
});
