import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";

const FILTER_MAP = {
  bestsellers: { tag: "best", label: "Bestsellers" },
  trending: { tag: "trend", label: "Trending" },
  new: { tag: "new", label: "New products" }
};

export function ShopPage() {
  const { products } = useStore();
  const location = useLocation();
  const [sortBy, setSortBy] = useState("featured");

  const activeHash = location.hash.replace("#", "");
  const activeFilter = FILTER_MAP[activeHash] || null;

  const visibleProducts = useMemo(() => {
    const list = activeFilter
      ? products.filter((p) => p.tags.includes(activeFilter.tag))
      : products.slice();

    const minPrice = (p) => Math.min(...p.sizes.map((s) => s.price));
    if (sortBy === "low") list.sort((a, b) => minPrice(a) - minPrice(b));
    if (sortBy === "high") list.sort((a, b) => minPrice(b) - minPrice(a));
    if (sortBy === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, activeFilter, sortBy]);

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
          <Link className={`chip${!activeFilter ? " on" : ""}`} to="/shop#all">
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

        <div className="toolbar">
          <span className="count">
            {visibleProducts.length} product{visibleProducts.length === 1 ? "" : "s"}
          </span>
          <label>
            <span className="sr">Sort by</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="az">Name: A–Z</option>
            </select>
          </label>
        </div>

        <div className="grid">
          {visibleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <UspCards />
    </>
  );
}
