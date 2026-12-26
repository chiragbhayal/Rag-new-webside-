import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";
import { filterAndSortProducts, getFacetOptions, PRICE_BANDS } from "../utils/productSearch";

const FILTER_MAP = {
  bestsellers: "best",
  trending: "trend",
  new: "new"
};

export function ShopPage() {
  const { products } = useStore();
  const location = useLocation();
  const [sortBy, setSortBy] = useState("featured");
  const [cat, setCat] = useState("all");
  const [form, setForm] = useState("all");
  const [price, setPrice] = useState("all");

  const activeHash = location.hash.replace("#", "");
  const activeTag = FILTER_MAP[activeHash] || "all";

  const { categories, forms } = useMemo(() => getFacetOptions(products), [products]);

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        cat,
        form,
        tag: activeTag,
        price,
        sort: sortBy
      }),
    [products, cat, form, activeTag, price, sortBy]
  );

  const hasFilter = cat !== "all" || form !== "all" || price !== "all" || sortBy !== "featured";

  return (
    <>
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "All products" }]} />

      <section className="wrap">
        <div className="lhead">
          <h1>All products</h1>
          <p>
            Explore the complete RAG range — protein, sports nutrition, vitamins, wellness,
            nutraceuticals, women&apos;s health and high-protein foods.
          </p>
        </div>

        <nav className="chips" aria-label="Filter" style={{ paddingTop: 0, marginBottom: 12 }}>
          <Link className={`chip${activeTag === "all" ? " on" : ""}`} to="/shop#all">
            All
          </Link>
          <Link
            className={`chip${activeHash === "bestsellers" ? " on" : ""}`}
            to="/shop#bestsellers"
          >
            Bestsellers
          </Link>
          <Link className={`chip${activeHash === "trending" ? " on" : ""}`} to="/shop#trending">
            Trending
          </Link>
          <Link className={`chip${activeHash === "new" ? " on" : ""}`} to="/shop#new">
            New
          </Link>
        </nav>

        <div className="fbar" aria-label="Filter products">
          <label>
            <span className="sr">Category</span>
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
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
            <select value={form} onChange={(e) => setForm(e.target.value)}>
              <option value="all">All formats</option>
              {forms.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr">Price range</span>
            <select value={price} onChange={(e) => setPrice(e.target.value)}>
              {PRICE_BANDS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fsort">
            <span className="sr">Sort by</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="az">Name: A–Z</option>
            </select>
          </label>

          {hasFilter && (
            <button
              type="button"
              className="fclear"
              onClick={() => {
                setCat("all");
                setForm("all");
                setPrice("all");
                setSortBy("featured");
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="toolbar" style={{ marginTop: 10 }}>
          <span className="count">
            {visibleProducts.length} product{visibleProducts.length === 1 ? "" : "s"}
          </span>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid">
            {visibleProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No products match these filters.</p>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setCat("all");
                setForm("all");
                setPrice("all");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <UspCards />
    </>
  );
}
