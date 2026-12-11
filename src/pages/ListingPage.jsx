import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterSidebar from '../components/FilterSidebar.jsx';
import Pagination from '../components/Pagination.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { ErrorState, GridSkeleton } from '../components/Status.jsx';
import { useCategories, useProducts } from '../hooks/useProducts.js';

import {
  applyFilters,
  extractBrands,
  hasActiveFilters,
  paginate,
  parseFilters,
  serializeFilters,
} from '../utils/filters.js';

const toggle = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export default function ListingPage() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const products = useProducts();
  const categories = useCategories();

  const allProducts = products.data ?? [];
  const brands = useMemo(
    () => extractBrands(allProducts, filters.categories),
    [allProducts, filters.categories],
  );
  const filtered = useMemo(() => applyFilters(allProducts, filters), [allProducts, filters]);
  const { items, page, totalPages } = paginate(filtered, filters.page);

  const update = (patch, { resetPage = true } = {}) => {
    const next = { ...filters, ...patch };
    if (resetPage) next.page = 1;
    setParams(serializeFilters(next));
  };

  const toggleCategory = (slug) => {
    const nextCategories = toggle(filters.categories, slug);
    const available = new Set(extractBrands(allProducts, nextCategories));
    update({
      categories: nextCategories,
      brands: filters.brands.filter((b) => available.has(b)),
    });
  };

  const goToPage = (p) => {
    update({ page: p }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAll = () => setParams(new URLSearchParams());
  const canClear = hasActiveFilters(filters);

  return (
    <div className="listing">
      <FilterSidebar
        filters={filters}
        categories={categories.data ?? []}
        categoriesError={Boolean(categories.error)}
        brands={brands}
        onToggleCategory={toggleCategory}
        onToggleBrand={(b) => update({ brands: toggle(filters.brands, b) })}
        onPriceApply={(min, max) => update({ min, max })}
        onClear={clearAll}
        canClear={canClear}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
      />

      <section className="results" aria-live="polite">
        <div className="results-bar">
          <button className="btn open-filters" onClick={() => setFiltersOpen(true)}>
            Filters{canClear ? ' •' : ''}
          </button>
          {!products.loading && !products.error && (
            <p className="muted">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              {filters.q.trim() && <> for “{filters.q.trim()}”</>}
            </p>
          )}
        </div>

        {products.loading && <GridSkeleton />}

        {products.error && <ErrorState error={products.error} onRetry={products.retry} />}

        {!products.loading && !products.error && filtered.length === 0 && (
          <div className="state">
            <h2>No products match your filters</h2>
            <p className="muted">Try removing a filter or widening the price range.</p>
            {canClear && <button className="btn" onClick={clearAll}>Clear all filters</button>}
          </div>
        )}

        {!products.loading && !products.error && filtered.length > 0 && (
          <>
            <ProductGrid products={items} />
            <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
          </>
        )}
      </section>
    </div>
  );
}
