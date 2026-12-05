export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="box box-error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-plain" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
