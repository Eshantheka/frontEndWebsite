import { Route, Routes, Link } from 'react-router-dom';
import Header from './components/Header.jsx';
import ListingPage from './pages/ListingPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<ListingPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route
            path="*"
            element={
              <div className="state">
                <h2>Page not found</h2>
                <Link className="btn" to="/">Back to products</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
