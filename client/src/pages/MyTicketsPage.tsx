import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PastTicket from '../components/PastTicket';
import UpcomingTicket from '../components/UpcomingTicket';
import { EmptyState, ErrorState, Loading, Notice, type NoticeKind } from '../components/common';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { cancelRegistration, fetchMyRegistrations } from '../store/registrationsSlice';
import type { MyRegistration } from '../types';

const isUpcoming = (r: MyRegistration) =>
  r.status === 'active' && r.event.status !== 'canceled' && !r.event.hasStarted;

export default function MyTicketsPage() {
  const dispatch = useAppDispatch();
  const { mine: registrations, status, error } = useAppSelector((state) => state.registrations);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ kind: NoticeKind; text: string } | null>(null);

  useEffect(() => {
    dispatch(fetchMyRegistrations());
  }, [dispatch]);

  async function handleCancel(registration: MyRegistration) {
    if (!confirm(`Cancel your place at "${registration.event.title}"?`)) return;
    setNotice(null);
    setCancelingId(registration.id);

    const result = await dispatch(cancelRegistration(registration.id));
    if (cancelRegistration.fulfilled.match(result)) {
      setNotice({ kind: 'success', text: `Canceled - you're no longer going to ${registration.event.title}.` });
    } else {
      setNotice({ kind: 'error', text: result.payload?.message ?? 'Could not cancel' });
    }
    setCancelingId(null);
  }

  if (status === 'failed') return <ErrorState message={error!} onRetry={() => dispatch(fetchMyRegistrations())} />;
  if (status !== 'succeeded' && registrations.length === 0) return <Loading />;

  const upcoming = registrations.filter(isUpcoming);
  const pastOrCanceled = registrations.filter((r) => !isUpcoming(r));

  return (
    <>
      <h1 className="page-title">My tickets</h1>

      {notice && (
        <Notice kind={notice.kind} onClose={() => setNotice(null)}>
          {notice.text}
        </Notice>
      )}

      {upcoming.length === 0 ? (
        <EmptyState title="You haven't signed up for anything coming up.">
          <p>
            Have a look at <Link to="/">what's on</Link>.
          </p>
        </EmptyState>
      ) : (
        <ul className="listing">
          {upcoming.map((r) => (
            <UpcomingTicket key={r.id} registration={r} canceling={cancelingId === r.id} onCancel={handleCancel} />
          ))}
        </ul>
      )}

      {pastOrCanceled.length > 0 && (
        <>
          <h2 className="section-head">Past &amp; canceled</h2>
          <ul className="listing listing-old">
            {pastOrCanceled.map((r) => (
              <PastTicket key={r.id} registration={r} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
