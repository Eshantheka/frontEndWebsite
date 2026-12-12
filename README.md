# Leegality - Frontend Engineer Assessment 
Product Listing & Detail Page (Amazon-style) 

An Amazon style product listing and detail app built with React 18, React Router 6 and Vite, using the public [DummyJSON](https://dummyjson.com/docs/products) API. 

**Demo link:** https://front-end-website-five.vercel.app

A  product listing app. It has a listing page with filters and pagination, and a detail page for each product. Data comes from the DummyJSON API.

Node 18 or newer.

    npm install
    npm run dev

Then open http://localhost:5173. `npm run build` makes a production build and `npm test` runs the filter tests.

## Architecture

- Filters are stored in the URL (for example `?category=laptops&min=100`) rather than in component state. This keeps filters when navigating back, and makes filtered pages shareable and refresh-safe.

- All products are fetched once with `limit=0` and filtered in the browser, because the API cannot combine category, price and brand in one request and the catalogue is small. Responses are cached in memory, so returning from a product page does not trigger another load.

- Filtering and pagination logic lives in `src/utils/filters.js`, separate from React, which keeps it easy to test.

## Features:

- **Listing page**: filter sidebar on the left, product grid on the right, pagination at the bottom, global search in the header.
- **Filters**: Category (fetched from `/products/categories`), Price range (min/max with Apply), Brand (multi-select, extracted from the products). All work together, update the list immediately, and reset pagination to page 1 when changed.
- **Product card**: image, title, price, star rating.
- **Detail page**: image gallery, name, price, rating, brand, category, description and reviews. Direct links work and 404s are handled.
- **Back button** returns to the listing with the previous filters and page intact.
- **Loading** and **error handling** (message and Retry for network/HTTP failures, empty state, invalid price range, unknown product).
- Responsive: the sidebar becomes a slide-in drawer under 860px.

## What it does:

- Filters for category, price range and brand. They can be used together.
- Changing a filter updates the list and goes back to page 1.
- Search box in the header.
- Product detail page with image, price, rating, brand, category, description and reviews.
- The Back button on the detail page returns to the listing with the same filters and page.
- Loading placeholders, an error message with a retry button, and an empty state.
- Works on phones. The filters open as a side drawer.

## How I built it:

- I kept the filters in the URL (like `?category=laptops&min=100`) instead of in component state. That way the Back button keeps them without extra code, and a filtered page can be shared or refreshed.

- I fetch all products once with `limit=0` and filter in the browser. The API can't combine category, price and brand in one request, and there are only about 190 products, so this is simple and fast. Responses are cached in memory, so coming back from a product page doesn't reload anything.

- The filtering and pagination logic is in `src/utils/filters.js`, separate from React, so it is easy to test.

## Assumptions made:

- Different filters are combined with AND. Several choices inside one filter (like two brands) are combined with OR.
- When categories are selected, the brand list only shows brands from those categories.
- Some products have no brand, so they are left out of the brand list.
- Page size is 12.
- Price min and max are both inclusive, and either can be empty.

## Improvisations with more time:

- Server-driven pagination with TanStack Query for caching, prefetching and background refresh
- Price-range slider with histogram and debounce on price inputs.
- Component and integration tests (React Testing Library) with Playwright smoke tests in CI
- TypeScript types for API responses, ESLint/Prettier setup.
- Image blur-up placeholders, a retry on failed images, and scroll restoration on Back.
