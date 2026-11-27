import { Router } from 'express';
import {
  createChallenge,
  listChallenges,
  upvoteChallenge,
  verifyChallenge,
} from '../controllers/challengeController';
import { writeRateLimiter } from '../middlewares/rateLimiter';
import { validate } from '../middlewares/validate';
import {
  challengeIdParamSchema,
  createChallengeSchema,
  listChallengesQuerySchema,
  verifyChallengeSchema,
} from '../validators/schemas';

const router = Router();

router.get(
  '/',
  validate({ query: listChallengesQuerySchema }),
  listChallenges
);

router.post(
  '/',
  writeRateLimiter,
  validate({ body: createChallengeSchema }),
  createChallenge
);

router.post(
  '/:id/verify',
  writeRateLimiter,
  validate({ params: challengeIdParamSchema, body: verifyChallengeSchema }),
  verifyChallenge
);

router.post(
  '/:id/upvote',
  writeRateLimiter,
  validate({ params: challengeIdParamSchema }),
  upvoteChallenge
);

export default router;
