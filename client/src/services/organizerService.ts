import type { AttendeeList, EventItem } from '../types';
import { http } from './http';

export async function getMyEvents() {
  const { data } = await http.get<EventItem[]>('/organizer/events');
  return data;
}

export async function getAttendees(eventId: number) {
  const { data } = await http.get<AttendeeList>(`/organizer/events/${eventId}/attendees`);
  return data;
}
