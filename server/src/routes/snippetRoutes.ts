import { Router } from 'express';
import {
  createSnippet,
  forkSnippet,
  getSnippetBySlug,
} from '../controllers/snippetController';
import { writeRateLimiter } from '../middlewares/rateLimiter';
import { validate } from '../middlewares/validate';
import {
  createSnippetSchema,
  forkSnippetSchema,
  snippetSlugParamSchema,
} from '../validators/schemas';

const router = Router();

router.post(
  '/',
  writeRateLimiter,
  validate({ body: createSnippetSchema }),
  createSnippet
);

router.get(
  '/:slug',
  validate({ params: snippetSlugParamSchema }),
  getSnippetBySlug
);

router.post(
  '/:slug/fork',
  writeRateLimiter,
  validate({ params: snippetSlugParamSchema, body: forkSnippetSchema }),
  forkSnippet
);

export default router;
