import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import OrganizerEventsTable from '../../components/OrganizerEventsTable';
import { EmptyState, ErrorState, Loading, Notice } from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyEvents } from '../../store/organizerSlice';

export default function DashboardPage() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [notice, setNotice] = useState<string | null>((location.state as { notice?: string } | null)?.notice ?? null);
  const { items: events, status, error } = useAppSelector((state) => state.organizer.myEvents);

  useEffect(() => {
    dispatch(fetchMyEvents());
  }, [dispatch]);

  function renderContent() {
    if (status === 'failed') return <ErrorState message={error!} onRetry={() => dispatch(fetchMyEvents())} />;
    if (status !== 'succeeded' && events.length === 0) return <Loading />;
    if (events.length === 0) {
      return (
        <EmptyState title="No events yet.">
          <p>
            <Link to="/organizer/events/new">Create your first one</Link> - it stays a draft until you publish it.
          </p>
        </EmptyState>
      );
    }
    return <OrganizerEventsTable events={events} />;
  }

  return (
    <>
      <div className="title-row">
        <h1 className="page-title">Your events</h1>
        <Link to="/organizer/events/new" className="btn">
          + New event
        </Link>
      </div>

      {notice && (
        <Notice kind="success" onClose={() => setNotice(null)}>
          {notice}
        </Notice>
      )}

      {renderContent()}
    </>
  );
}
