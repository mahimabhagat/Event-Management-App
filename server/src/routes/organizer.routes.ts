import { Router } from 'express';
import * as organizerController from '../controllers/organizer.controller.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireRole('organizer'));

router.get('/events', organizerController.listMyEvents);
router.get('/events/:id/attendees', organizerController.listAttendees);

export default router;
