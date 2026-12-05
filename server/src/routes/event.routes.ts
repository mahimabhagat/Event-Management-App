import { Router } from 'express';
import * as eventController from '../controllers/event.controller.js';
import * as registrationController from '../controllers/registration.controller.js';
import { optionalAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', eventController.listEvents);
router.get('/:id', optionalAuth, eventController.getEvent);

router.post('/', requireRole('organizer'), eventController.createEvent);
router.put('/:id', requireRole('organizer'), eventController.updateEvent);
router.post('/:id/cancel', requireRole('organizer'), eventController.cancelEvent);

router.post('/:id/registrations', requireRole('attendee'), registrationController.register);

export default router;
