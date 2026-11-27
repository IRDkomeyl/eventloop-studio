import { Router } from 'express';
import challengeRoutes from './challengeRoutes';
import snippetRoutes from './snippetRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'eventloop-studio-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/snippets', snippetRoutes);
router.use('/challenges', challengeRoutes);

export default router;
