import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="box box-empty">
      <p className="box-title">{title}</p>
      {children}
    </div>
  );
}
