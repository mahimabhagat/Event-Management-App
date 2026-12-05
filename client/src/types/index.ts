export type Role = 'organizer' | 'attendee';
export type EventStatus = 'draft' | 'published' | 'canceled';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  id: number;
  organizerId: number;
  organizerName: string;
  title: string;
  description: string;
  startsAt: string;
  startsLocal: string;
  timezone: string;
  venue: string;
  capacity: number;
  status: EventStatus;
  registeredCount: number;
  spotsLeft: number;
  hasStarted: boolean;
}

export interface EventDetail extends EventItem {
  isOwner: boolean;
  myRegistration: { id: number; registeredAt: string } | null;
}

export interface MyRegistration {
  id: number;
  status: 'active' | 'canceled';
  registeredAt: string;
  canceledAt: string | null;
  event: EventItem;
}

export interface Attendee {
  registrationId: number;
  name: string;
  email: string;
  registeredAt: string;
}

export interface EventFormValues {
  title: string;
  description: string;
  startsLocal: string;
  timezone: string;
  venue: string;
  capacity: number | string;
  status: EventStatus;
}

export interface Registration {
  id: number;
  eventId: number;
  status: 'active' | 'canceled';
  registeredAt: string;
  canceledAt: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export type EventPayload = Omit<EventFormValues, 'capacity'> & { capacity: number };

export interface AttendeeList {
  event: EventItem;
  attendees: Attendee[];
}

export interface ApiError {
  message: string;
  status?: number;
  fields: Record<string, string>;
}

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
