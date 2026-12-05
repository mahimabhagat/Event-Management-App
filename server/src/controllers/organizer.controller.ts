import type { Request, Response } from 'express';
import * as organizerService from '../services/organizer.service.js';
import { parseIdParam } from '../validators/common.js';

export async function listMyEvents(req: Request, res: Response) {
  res.json(await organizerService.listOrganizerEvents(req.user!.id));
}

export async function listAttendees(req: Request, res: Response) {
  const eventId = parseIdParam(req.params.id);
  res.json(await organizerService.getAttendeeList(req.user!.id, eventId));
}
