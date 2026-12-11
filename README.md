# ShopFront: Product Listing & Detail (Leegality Frontend Assessment)

An Amazon-style product listing and detail app built with React 18, React Router 6 and Vite, using the public [DummyJSON](https://dummyjson.com/docs/products) API. No UI library; plain CSS.

**Demo link:** https://front-end-website-five.vercel.app

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests for the filter logic (Node's built-in runner)
npm run build      # production build in dist/
npm run preview    # serve the production build
```

Requires Node 18+.

## Features

- **Listing page**: filter sidebar on the left, product grid on the right, pagination at the bottom, global search in the header.
- **Filters**: Category (fetched from `/products/categories`), Price range (min/max with Apply), Brand (multi-select, extracted from the products). All work **together**, update the list immediately, and **reset pagination to page 1** when changed.
- **Product card**: image, title, price, star rating. Clicking navigates to `/product/:id`.
- **Detail page**: image gallery, name, price, rating, brand, category, description and reviews. Direct links work and 404s are handled.
- **Back button** returns to the listing with the previous filters and page intact.
- **Loading** (skeleton grid / spinner) and **error handling** (message and Retry for network/HTTP failures, empty state, invalid price range, unknown product).
- Responsive: the sidebar becomes a slide-in drawer under 860px.

## Architecture decisions

| Decision | Why |
|---|---|
| **Filter state lives in the URL** (`?category=…&brand=…&min=…&max=…&q=…&page=…`) | Gives "Back keeps my filters" for free via browser history, makes filtered views shareable and refresh-safe, and avoids duplicating state in React. `ListingPage` derives everything from `useSearchParams`. |
| **Fetch the full catalogue once** (`/products?limit=0`, ~194 items) and filter/paginate client-side | The API cannot combine category + price + brand + search server-side. One request keeps filtering instant and lets brands be extracted from real data. The assessment explicitly allows client-side filtering. |
| **In-memory request cache** (`api/client.js`) | Returning from a detail page doesn't refetch or flash a spinner. Failed requests are never cached, so Retry really retries. |
| **Pure filter utilities** (`utils/filters.js`) | Filtering, brand extraction, pagination and URL (de)serialization are framework-free and unit-tested (10 tests). |
| **Small custom hooks** (`useAsync`, `useProducts`, …) | Components stay declarative; loading/error/retry handling is in one place and ignores stale responses. |
| **Back via `location.state.from`** | Cards pass the exact listing URL (filters + page) to the detail route. Back navigates there, or falls back to `/` when the page was opened directly. |

```
src/
  api/         fetch client + cache
  hooks/       useAsync, useProducts / useCategories / useProduct
  utils/       filter, pagination and URL logic (+ tests)
  components/  Header, FilterSidebar, ProductCard/Grid, Pagination, Rating, Status
  pages/       ListingPage, ProductDetailPage
```

## Assumptions

- Filters combine with **AND across types** and **OR within a multi-select** (Smartphones + Laptops = either; adding a brand narrows further).
- When categories are selected, the brand list shows only brands in those categories, and selected brands that no longer apply are dropped. Products without a brand (e.g. groceries) are excluded from the brand list and only match when no brand is selected.
- Price bounds are inclusive, may be left empty. Min greater than max is blocked.
- The header search matches title, brand and category, and combines with the other filters.
- Page size is 12 (`PAGE_SIZE` in `utils/filters.js`).
- All CSS Features and colors are taken from screenshots from task pdf file.

## Improvements with more time

- Server-driven pagination with TanStack Query for caching, prefetching and background refresh, if the catalogue were large.
- Sort options (price, rating) and a rating filter.
- Price-range slider with histogram; debounce on price inputs.
- Component and integration tests (React Testing Library) plus Playwright smoke tests in CI.
- TypeScript types for API responses; ESLint/Prettier setup.
- Image blur-up placeholders, a retry on failed images, and scroll restoration on Back.
- Cart, wishlist and accessibility audit (focus trap in the mobile drawer).

## Deploying

The app is a static SPA. `vercel.json` and `public/_redirects` are included for Vercel and Netlify (client-side routing fallback). For example: push to GitHub, import the repo in Vercel or Netlify, build command `npm run build`, output `dist`.
