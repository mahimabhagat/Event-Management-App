import type { Request, Response } from 'express';
import * as eventService from '../services/event.service.js';
import { parseIdParam, validateBody } from '../validators/common.js';
import { eventSchema } from '../validators/event.validator.js';

export async function listEvents(_req: Request, res: Response) {
  res.json(await eventService.listUpcomingEvents());
}

export async function getEvent(req: Request, res: Response) {
  const eventId = parseIdParam(req.params.id);
  res.json(await eventService.getEventForViewer(eventId, req.user));
}

export async function createEvent(req: Request, res: Response) {
  const input = validateBody(eventSchema, req.body);
  const event = await eventService.createEvent(req.user!.id, input);
  res.status(201).json(event);
}

export async function updateEvent(req: Request, res: Response) {
  const eventId = parseIdParam(req.params.id);
  const input = validateBody(eventSchema, req.body);
  res.json(await eventService.updateEvent(req.user!.id, eventId, input));
}

export async function cancelEvent(req: Request, res: Response) {
  const eventId = parseIdParam(req.params.id);
  res.json(await eventService.cancelEvent(req.user!.id, eventId));
}
