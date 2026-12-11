import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Rating from '../components/Rating.jsx';
import { ErrorState, Spinner } from '../components/Status.jsx';
import { useProduct } from '../hooks/useProducts.js';

const titleCase = (slug) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { data: product, loading, error, retry } = useProduct(id);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
    window.scrollTo(0, 0);
  }, [id]);

  
  const goBack = () => navigate(state?.from ?? '/');

  const BackButton = (
    <button className="btn back" onClick={goBack}>← Back</button>
  );

  if (loading) return <Spinner label="Loading product…" />;

  if (error) {
    return (
      <>
        {BackButton}
        {error.status === 404 ? (
          <div className="state"><h2>Product not found</h2></div>
        ) : (
          <ErrorState error={error} onRetry={retry} />
        )}
      </>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];

  return (
    <article className="detail">
      <div className="detail-back">{BackButton}</div>

      <div className="detail-media">
        <div className="detail-img">
          <img src={images[active] ?? product.thumbnail} alt={product.title} />
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((src, i) => (
              <button
                key={src}
                className={i === active ? 'active' : ''}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="detail-info">
        <h1>{product.title}</h1>
        <div className="detail-price">
          <span className="price big">${product.price.toFixed(2)}</span>
          <Rating value={product.rating} />
        </div>

        <dl className="facts">
          <dt>Brand</dt>
          <dd>{product.brand || '—'}</dd>
          <dt>Category</dt>
          <dd>{titleCase(product.category)}</dd>
        </dl>

        <h2>Description</h2>
        <p>{product.description}</p>

        <h2>Reviews</h2>
        {product.reviews?.length ? (
          <ul className="reviews">
            {product.reviews.map((r, i) => (
              <li key={`${r.reviewerEmail}-${i}`}>
                <div className="review-head">
                  <strong>{r.reviewerName}</strong>
                  <Rating value={r.rating} />
                </div>
                <p>{r.comment}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No reviews yet.</p>
        )}
      </div>
    </article>
  );
}
