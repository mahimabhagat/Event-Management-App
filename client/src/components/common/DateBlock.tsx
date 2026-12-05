import { dayAndMonth } from '../../utils/format';

interface DateBlockProps {
  iso: string;
  timeZone: string;
  muted?: boolean;
}

export function DateBlock({ iso, timeZone, muted }: DateBlockProps) {
  const { day, month } = dayAndMonth(iso, timeZone);
  return (
    <div className={muted ? 'date-block date-block-muted' : 'date-block'}>
      <span className="date-block-month">{month}</span>
      <span className="date-block-day">{day}</span>
    </div>
  );
}
