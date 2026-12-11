import { memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Rating from './Rating.jsx';

function ProductCard({ product }) {
  const location = useLocation();
  return (
    <Link
      to={`/product/${product.id}`}
      state={{ from: `${location.pathname}${location.search}` }}
      className="card"
    >
      <div className="card-img">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </div>
      <h3 className="card-title" title={product.title}>{product.title}</h3>
      <div className="card-meta">
        <span className="price">${product.price.toFixed(2)}</span>
        <Rating value={product.rating} />
      </div>
    </Link>
  );
}

export default memo(ProductCard);
