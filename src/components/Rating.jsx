/** Star rating out of 5 with partial fill, plus the numeric value. */
export default function Rating({ value, count }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;
  return (
    <span className="rating" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <span className="stars" aria-hidden="true">
        <span className="stars-fill" style={{ width: `${pct}%` }}>★★★★★</span>
        ★★★★★
      </span>
      <span className="rating-num">({value.toFixed(1)}){count != null ? ` · ${count}` : ''}</span>
    </span>
  );
}
