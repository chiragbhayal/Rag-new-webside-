import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";
import {
  filterAndSortProducts,
  getFacetOptions,
  PRICE_BANDS,
  TAG_OPTIONS
} from "../utils/productSearch";

const QUICK_TERMS = ["Whey", "Creatine", "Multivitamin", "Omega 3", "Ashwagandha", "Peanut Butter"];

export function SearchPage() {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const cat = searchParams.get("cat") || "all";
  const form = searchParams.get("form") || "all";
  const tag = searchParams.get("tag") || "all";
  const price = searchParams.get("price") || "all";
  const sort = searchParams.get("sort") || "featured";

  const { categories, forms } = useMemo(() => getFacetOptions(products), [products]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || (key === "sort" && value === "featured")) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => setSearchParams({}, { replace: true });

  const hasActiveFilter =
    Boolean(query.trim()) ||
    cat !== "all" ||
    form !== "all" ||
    tag !== "all" ||
    price !== "all" ||
    sort !== "featured";

  const hits = useMemo(
    () => filterAndSortProducts(products, { query, cat, form, tag, price, sort }),
    [products, query, cat, form, tag, price, sort]
  );

  return (
    <>
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Search" }]} />

      <section className="wrap">
        <div className="lhead">
          <h1>Search products</h1>
          <p>
            Search by product name, category, benefit, format or flavour (like &quot;mango&quot;,
            &quot;creatine&quot; or &quot;tablets&quot;).
          </p>
          <form
            className="search"
            style={{ margin: "16px 0 0", maxWidth: 560 }}
            onSubmit={(e) => e.preventDefault()}
          >
            <label className="sr" htmlFor="search-page-input">
              Search products
            </label>
            <input
              id="search-page-input"
              type="search"
              placeholder="Search for whey, creatine, omega 3, mango…"
              value={query}
              onChange={(e) => updateParam("q", e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="sclear"
                aria-label="Clear search"
                onClick={() => updateParam("q", "")}
                style={{ right: 12 }}
              >
                ×
              </button>
            )}
          </form>
        </div>

        <div className="fbar" aria-label="Filter results">
          <label>
            <span className="sr">Category</span>
            <select value={cat} onChange={(e) => updateParam("cat", e.target.value)}>
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr">Format</span>
            <select value={form} onChange={(e) => updateParam("form", e.target.value)}>
              <option value="all">All formats</option>
              {forms.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr">Tag</span>
            <select value={tag} onChange={(e) => updateParam("tag", e.target.value)}>
              {TAG_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr">Price range</span>
            <select value={price} onChange={(e) => updateParam("price", e.target.value)}>
              {PRICE_BANDS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fsort">
            <span className="sr">Sort by</span>
            <select value={sort} onChange={(e) => updateParam("sort", e.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="az">Name: A–Z</option>
            </select>
          </label>

          {hasActiveFilter && (
            <button type="button" className="fclear" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </div>

        <div className="toolbar" style={{ marginTop: 10 }}>
          <span className="count">
            {query.trim()
              ? `${hits.length} result${hits.length === 1 ? "" : "s"} for "${query.trim()}"`
              : `${hits.length} product${hits.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {hits.length > 0 ? (
          <div className="grid">
            {hits.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>
              No products found matching your search or filters. Try clearing filters or searching
              for:
            </p>
            <div className="chips" style={{ justifyContent: "center", marginBottom: 16 }}>
              {QUICK_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="chip"
                  onClick={() => setSearchParams({ q: term }, { replace: true })}
                >
                  {term}
                </button>
              ))}
            </div>
            {hasActiveFilter && (
              <button type="button" className="btn ghost" onClick={clearAll}>
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>

      <UspCards />
    </>
  );
}
