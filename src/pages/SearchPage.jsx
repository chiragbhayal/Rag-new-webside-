import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function SearchPage() {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const hits = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return products;
    return products.filter((p) =>
      terms.every((t) => (p.keywords + ' ' + p.name + ' ' + p.cat + ' ' + p.sub).toLowerCase().includes(t))
    );
  }, [products, query]);

  return (
    <>
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li aria-current="page">Search</li>
        </ol>
      </nav>

      <section className="cathead wrap">
        <h1>Search products</h1>
        <form
          className="search"
          style={{ margin: '18px 0 0', maxWidth: 520 }}
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="sr" htmlFor="search-page-input">
            Search products
          </label>
          <input
            id="search-page-input"
            type="search"
            placeholder="Search for whey, creatine, omega 3…"
            value={query}
            onChange={(e) => {
              const v = e.target.value;
              setSearchParams(v ? { q: v } : {}, { replace: true });
            }}
          />
        </form>
        <p style={{ marginTop: 12 }}>
          {query.trim()
            ? `${hits.length} result${hits.length === 1 ? '' : 's'} for "${query.trim()}"`
            : `All ${hits.length} products`}
        </p>
      </section>

      <section className="wrap">
        {hits.length > 0 ? (
          <div className="grid">
            {hits.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No products found. Try &quot;whey&quot;, &quot;creatine&quot; or &quot;vitamin&quot;.</p>
            <Link className="btn" to="/shop">
              Browse all products
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
