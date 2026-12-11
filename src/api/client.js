const BASE_URL = 'https://dummyjson.com';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
const cache = new Map();

async function request(path, { signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Network error. Check your connection and try again.', 0);
  }
  if (!res.ok) {
    throw new ApiError(
      res.status === 404 ? 'Not found-':`Request failed (${res.status}).`,
      res.status,
    );
  }
  return res.json();
}



function cached(key, loader) {
  if (!cache.has(key)) {
    const promise = loader().catch((err) => {
      cache.delete(key); 
      throw err;
    });
    cache.set(key, promise);
  }
  return cache.get(key);
}


export function getAllProducts() {
  return cached('products', async () => (await request('/products?limit=0')).products);
}


export function getCategories() {
  return cached('categories', async () => {
    const data = await request('/products/categories');
    return data.map((c) =>
      typeof c === 'string' ? { slug: c, name: c } : { slug: c.slug, name: c.name },
    );
  });
}

export function getProduct(id) {
  return cached(`product:${id}`, () => request(`/products/${encodeURIComponent(id)}`));
}
