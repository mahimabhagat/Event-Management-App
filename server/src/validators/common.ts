import { z } from 'zod';
import { badRequest, notFound } from '../utils/httpErrors.js';

// Missing and blank fields both get "<label> is required".
export const requiredText = (label: string, max: number) =>
  z.preprocess(
    (v) => (v == null ? '' : v),
    z
      .string(`${label} must be text`)
      .trim()
      .min(1, `${label} is required`)
      .max(max, `${label} is too long (max ${max} characters)`),
  );

export function validateBody<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body ?? {});
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.map(String).join('.') || 'form';
    fields[key] ??= issue.message;
  }
  throw badRequest(Object.values(fields)[0] ?? 'Invalid input', fields);
}

export function parseIdParam(raw: string | string[] | undefined, what = 'Event'): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw notFound(`${what} not found`);
  return id;
}
