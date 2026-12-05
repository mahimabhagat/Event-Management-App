export type Role = 'organizer' | 'attendee';

export const EVENT_STATUSES = ['draft', 'published', 'canceled'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export type RegistrationStatus = 'active' | 'canceled';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface EventData {
  title: string;
  description: string;
  startsAt: Date;
  timezone: string;
  venue: string;
  capacity: number;
  status: EventStatus;
}
