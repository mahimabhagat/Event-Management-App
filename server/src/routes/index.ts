import { Router } from 'express';
import authRoutes from './auth.routes.js';
import eventRoutes from './event.routes.js';
import organizerRoutes from './organizer.routes.js';
import registrationRoutes from './registration.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true });
});

router.use('/auth', authRoutes);
router.use('/events', eventRoutes);
router.use('/organizer', organizerRoutes);
router.use('/', registrationRoutes);

export default router;
