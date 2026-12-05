import { z } from 'zod';
import { IANAZone } from 'luxon';
import { EVENT_STATUSES } from '../types/index.js';
import { requiredText } from './common.js';

export const eventSchema = z.object({
  title: requiredText('Title', 150),
  description: requiredText('Description', 5000),
  startsLocal: z
    .string('Start date and time is required')
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Start date and time is required'),
  timezone: z
    .string('Time zone is required')
    .refine((tz) => IANAZone.isValidZone(tz), 'Unknown time zone'),
  venue: requiredText('Venue', 300),
  capacity: z.coerce
    .number('Capacity must be a number')
    .int('Capacity must be a whole number')
    .positive('Capacity must be at least 1')
    .max(100000, 'Capacity is unrealistically large'),
  status: z.enum(EVENT_STATUSES, 'Status must be draft, published or canceled').default('draft'),
});

export type EventInput = z.infer<typeof eventSchema>;
