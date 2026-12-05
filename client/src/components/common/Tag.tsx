import type { EventStatus } from '../../types';

const TAG_TEXT: Record<EventStatus | 'past', string> = {
  draft: 'draft',
  published: 'live',
  canceled: 'canceled',
  past: 'past',
};

export function Tag({ status }: { status: EventStatus | 'past' }) {
  return <span className={`tag tag-${status}`}>{TAG_TEXT[status]}</span>;
}
