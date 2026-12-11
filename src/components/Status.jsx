export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state error" role="alert">
      <h2>Something went wrong</h2>
      <p>{error?.message ?? 'Unexpected error.'}</p>
      {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function GridSkeleton({ count = 12 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton">
          <div className="card-img" />
          <div className="line" />
          <div className="line short" />
        </div>
      ))}
    </div>
  );
}