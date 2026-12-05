import type { MyRegistration, Registration } from '../types';
import { http } from './http';

export async function getMyRegistrations() {
  const { data } = await http.get<MyRegistration[]>('/me/registrations');
  return data;
}

export async function registerForEvent(eventId: number) {
  const { data } = await http.post<Registration>(`/events/${eventId}/registrations`);
  return data;
}

export async function cancelRegistration(registrationId: number) {
  const { data } = await http.post<Registration>(`/registrations/${registrationId}/cancel`);
  return data;
}
