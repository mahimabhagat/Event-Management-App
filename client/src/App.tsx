import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { EmptyState } from './components/common';
import { fetchCurrentUser } from './store/authSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

import EventsPage from './pages/EventsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import MyTicketsPage from './pages/MyTicketsPage';
import DashboardPage from './pages/organizer/DashboardPage';
import NewEventPage from './pages/organizer/NewEventPage';
import EditEventPage from './pages/organizer/EditEventPage';
import AttendeesPage from './pages/organizer/AttendeesPage';

export default function App() {
  const dispatch = useAppDispatch();
  const { token, user } = useAppSelector((state) => state.auth);

  // after a page refresh we only have the token, so look up who it belongs to
  useEffect(() => {
    if (token && !user) dispatch(fetchCurrentUser());
  }, [dispatch, token, user]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute role="attendee" />}>
          <Route path="/my-tickets" element={<MyTicketsPage />} />
        </Route>

        <Route element={<ProtectedRoute role="organizer" />}>
          <Route path="/organizer" element={<DashboardPage />} />
          <Route path="/organizer/events/new" element={<NewEventPage />} />
          <Route path="/organizer/events/:id/edit" element={<EditEventPage />} />
          <Route path="/organizer/events/:id/attendees" element={<AttendeesPage />} />
        </Route>

        <Route path="*" element={<EmptyState title="Page not found." />} />
      </Route>
    </Routes>
  );
}
