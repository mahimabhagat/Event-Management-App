import type { ReactNode } from 'react';

export type NoticeKind = 'success' | 'error';

interface NoticeProps {
  kind: NoticeKind;
  children: ReactNode;
  onClose?: () => void;
}

export function Notice({ kind, children, onClose }: NoticeProps) {
  return (
    <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onClose && (
        <button className="notice-close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
