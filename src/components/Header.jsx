import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { parseFilters, serializeFilters } from '../utils/filters.js';


export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const onListing = pathname === '/';
  const urlQuery = onListing ? params.get('q') ?? '' : '';
  const [text, setText] = useState(urlQuery);

  useEffect(() => setText(urlQuery), [urlQuery]);

  const commit = (value) => {
    const base = onListing ? parseFilters(params) : parseFilters(new URLSearchParams());
    const next = serializeFilters({ ...base, q: value, page: 1 }).toString();
    navigate({ pathname: '/', search: next ? `?${next}` : '' }, { replace: onListing });
  };

  useEffect(() => {
    if (!onListing || text.trim() === urlQuery.trim()) return undefined;
    const id = setTimeout(() => commit(text), 350);
    return () => clearTimeout(id);
  }, [text]);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="ShopFront home">
          <span aria-hidden="true">🛒</span> ShopFront
        </Link>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            commit(text);
          }}
        >
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
          />
        </form>
      </div>
    </header>
  );
}
