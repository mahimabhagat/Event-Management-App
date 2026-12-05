import type { ErrorRequestHandler, RequestHandler } from 'express';
import { HttpError, isUniqueViolation } from '../utils/httpErrors.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found' });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, fields: err.fields });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body is not valid JSON' });
    return;
  }
  // the partial unique index on registrations is the last line of defence against duplicates
  if (isUniqueViolation(err)) {
    res.status(409).json({ error: 'That already exists' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side, please try again' });
};
