import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/signup', authController.signUp);
router.post('/login', authController.logIn);
router.get('/me', requireAuth, authController.getMe);

export default router;
