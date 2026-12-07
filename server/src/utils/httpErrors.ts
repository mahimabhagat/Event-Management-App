import { UniqueConstraintError } from 'sequelize';

export class HttpError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const badRequest = (msg: string, fields?: Record<string, string>) => new HttpError(400, msg, fields);
export const unauthorized = (msg = 'Please log in first') => new HttpError(401, msg);
export const forbidden = (msg = "You don't have access to this") => new HttpError(403, msg);
export const notFound = (msg = 'Not found') => new HttpError(404, msg);
export const conflict = (msg: string, fields?: Record<string, string>) => new HttpError(409, msg, fields);

export const isUniqueViolation = (err: unknown) => err instanceof UniqueConstraintError;
