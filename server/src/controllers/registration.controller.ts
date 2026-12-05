import type { Request, Response } from 'express';
import * as registrationService from '../services/registration.service.js';
import { parseIdParam } from '../validators/common.js';

export async function register(req: Request, res: Response) {
  const eventId = parseIdParam(req.params.id);
  const registration = await registrationService.registerForEvent(eventId, req.user!.id);
  res.status(201).json(registration);
}

export async function cancel(req: Request, res: Response) {
  const registrationId = parseIdParam(req.params.id, 'Registration');
  res.json(await registrationService.cancelRegistration(registrationId, req.user!.id));
}

export async function listMine(req: Request, res: Response) {
  res.json(await registrationService.listMyRegistrations(req.user!.id));
}
