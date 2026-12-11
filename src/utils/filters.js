export const PAGE_SIZE = 12;


export function parseFilters(params) {
  const num = (key) => {
    const raw = params.get(key);
    if (raw === null || raw.trim() === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const page = Math.floor(Number(params.get('page')));
  return {
    q: params.get('q') ?? '',
    categories: params.getAll('category'),
    brands: params.getAll('brand'),
    min: num('min'),
    max: num('max'),
    page: Number.isFinite(page) && page >= 1 ? page : 1,
  };
}

export function serializeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  filters.categories.forEach((c) => params.append('category', c));
  filters.brands.forEach((b) => params.append('brand', b));
  if (filters.min !== null) params.set('min', String(filters.min));
  if (filters.max !== null) params.set('max', String(filters.max));
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function applyFilters(products, { q, categories, brands, min, max }) {
  const query = q.trim().toLowerCase();
  return products.filter((p) => {
    if (categories.length && !categories.includes(p.category)) return false;
    if (brands.length && !brands.includes(p.brand)) return false;
    if (min !== null && p.price < min) return false;
    if (max !== null && p.price > max) return false;
    if (query) {
      const haystack = `${p.title} ${p.brand ?? ''} ${p.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}


export function extractBrands(products, categories = []) {
  const set = new Set();
  for (const p of products) {
    if (!p.brand) continue;
    if (categories.length && !categories.includes(p.category)) continue;
    set.add(p.brand);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

export function paginate(items, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: current, totalPages };
}

export function pageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}


export function hasActiveFilters(f) {
  return Boolean(
    f.q.trim() || f.categories.length || f.brands.length || f.min !== null || f.max !== null,
  );
}
