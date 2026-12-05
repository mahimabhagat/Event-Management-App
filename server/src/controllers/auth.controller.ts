import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import { loginSchema, signupSchema } from '../validators/auth.validator.js';
import { validateBody } from '../validators/common.js';

export async function signUp(req: Request, res: Response) {
  const input = validateBody(signupSchema, req.body);
  const result = await authService.signUp(input);
  res.status(201).json(result);
}

export async function logIn(req: Request, res: Response) {
  const input = validateBody(loginSchema, req.body);
  const result = await authService.logIn(input);
  res.json(result);
}

export async function getMe(req: Request, res: Response) {
  const user = await authService.getCurrentUser(req.user!.id);
  res.json({ user });
}
