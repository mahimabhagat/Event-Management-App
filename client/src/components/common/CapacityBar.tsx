export function CapacityBar({ used, total }: { used: number; total: number }) {
  const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  return (
    <div className="cap">
      <div className="cap-track">
        <div className={percent >= 100 ? 'cap-fill cap-full' : 'cap-fill'} style={{ width: `${percent}%` }} />
      </div>
      <span className="cap-text">
        {used}/{total}
      </span>
    </div>
  );
}
