import type { EventDetail, EventItem, EventPayload } from '../types';
import { http } from './http';

export async function getUpcomingEvents() {
  const { data } = await http.get<EventItem[]>('/events');
  return data;
}

export async function getEvent(id: number) {
  const { data } = await http.get<EventDetail>(`/events/${id}`);
  return data;
}

export async function createEvent(payload: EventPayload) {
  const { data } = await http.post<EventItem>('/events', payload);
  return data;
}

export async function updateEvent(id: number, payload: EventPayload) {
  const { data } = await http.put<EventItem>(`/events/${id}`, payload);
  return data;
}

export async function cancelEvent(id: number) {
  const { data } = await http.post<EventItem>(`/events/${id}/cancel`);
  return data;
}
