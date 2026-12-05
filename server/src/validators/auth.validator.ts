import { z } from 'zod';
import { requiredText } from './common.js';

export const signupSchema = z.object({
  name: requiredText('Name', 100),
  email: z.email('Enter a valid email address').transform((e) => e.toLowerCase()),
  password: z.string('Password is required').min(8, 'Password must be at least 8 characters'),
  role: z.enum(['organizer', 'attendee'], 'Pick either organizer or attendee'),
});

export const loginSchema = z.object({
  email: z.string('Email is required').trim().toLowerCase().min(1, 'Email is required'),
  password: z.string('Password is required').min(1, 'Password is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
