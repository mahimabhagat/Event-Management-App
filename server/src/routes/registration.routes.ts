import { Router } from 'express';
import * as registrationController from '../controllers/registration.controller.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/me/registrations', requireRole('attendee'), registrationController.listMine);
router.post('/registrations/:id/cancel', requireRole('attendee'), registrationController.cancel);

export default router;
