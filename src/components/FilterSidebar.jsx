import { useEffect, useState } from 'react';


const titleCase = (slug) =>
  slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function CheckList({ items, selected, onToggle, label, max = 8 }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, max);

  return (
    <fieldset>
      <legend>{label}</legend>
      <ul className="checks">
        {visible.map(({ value, text }) => (
          <li key={value}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(value)}
                onChange={() => onToggle(value)}
              />
              {text}
            </label>
          </li>
        ))}
      </ul>
      {items.length > max && (
        <button type="button" className="link" onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Show less' : `Show all (${items.length})`}
        </button>
      )}
    </fieldset>
  );
}

export default function FilterSidebar({
  filters,
  categories,
  brands,
  categoriesError,
  onToggleCategory,
  onToggleBrand,
  onPriceApply,
  onClear,
  canClear,
  open,
  onClose,
}) {

  const [min, setMin] = useState(filters.min ?? '');
  const [max, setMax] = useState(filters.max ?? '');
  useEffect(() => {
    setMin(filters.min ?? '');
    setMax(filters.max ?? '');
  }, [filters.min, filters.max]);

  const invalidRange = min !== '' && max !== '' && Number(min) > Number(max);

  const submit = (e) => {
    e.preventDefault();
    if (invalidRange) return;
    onPriceApply(min === '' ? null : Number(min), max === '' ? null : Number(max));
    onClose?.();
  };

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Filters">
      <div className="sidebar-head">
        <h2>Filters</h2>
        {canClear && (
          <button type="button" className="link" onClick={onClear}>Clear all</button>
        )}
        <button type="button" className="close-filters" onClick={onClose} aria-label="Close filters">
          ✕
        </button>
      </div>

      {categoriesError ? (
        <p className="muted">Couldn’t load categories.</p>
      ) : (
        <CheckList
          label="Categories"
          items={categories.map((c) => ({ value: c.slug, text: c.name || titleCase(c.slug) }))}
          selected={filters.categories}
          onToggle={onToggleCategory}
        />
      )}

      <form onSubmit={submit} className="price">
        <fieldset>
          <legend>Price Range</legend>
          <div className="price-inputs">
            <input
              type="number" min="0" inputMode="decimal" placeholder="Min"
              value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price"
            />
            <input
              type="number" min="0" inputMode="decimal" placeholder="Max"
              value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price"
            />
          </div>
          {invalidRange && <p className="field-error" role="alert">Min must be less than max.</p>}
          <button className="btn primary block" type="submit" disabled={invalidRange}>Apply</button>
        </fieldset>
      </form>

      {brands.length > 0 && (
        <CheckList
          label="Brands"
          items={brands.map((b) => ({ value: b, text: b }))}
          selected={filters.brands}
          onToggle={onToggleBrand}
        />
      )}
    </aside>
  );
}
