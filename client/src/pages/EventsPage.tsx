import { useEffect } from 'react';
import EventListItem from '../components/EventListItem';
import { EmptyState, ErrorState, Loading } from '../components/common';
import { fetchUpcomingEvents } from '../store/eventsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export default function EventsPage() {
  const dispatch = useAppDispatch();
  const { items: events, status, error } = useAppSelector((state) => state.events.upcoming);

  useEffect(() => {
    dispatch(fetchUpcomingEvents());
  }, [dispatch]);

  function renderContent() {
    if (status === 'failed') {
      return <ErrorState message={error!} onRetry={() => dispatch(fetchUpcomingEvents())} />;
    }
    if (status !== 'succeeded' && events.length === 0) return <Loading label="Loading events..." />;
    if (events.length === 0) {
      return (
        <EmptyState title="Nothing on right now.">
          <p>No events have been published yet, check back later.</p>
        </EmptyState>
      );
    }
    return (
      <ul className="listing">
        {events.map((event) => (
          <EventListItem key={event.id} event={event} />
        ))}
      </ul>
    );
  }

  return (
    <>
      <h1 className="page-title">What's on</h1>
      {events.length > 0 && (
        <p className="lede">
          {events.length} upcoming {events.length === 1 ? 'event' : 'events'}
        </p>
      )}
      {renderContent()}
    </>
  );
}
