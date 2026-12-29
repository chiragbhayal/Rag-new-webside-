import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";
import { CustomSelect } from "../components/CustomSelect";
import { filterAndSortProducts, getFacetOptions, PRICE_BANDS } from "../utils/productSearch";

const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "az", label: "Name: A–Z" }
];

const FILTER_MAP = {
  bestsellers: "best",
  trending: "trend",
  new: "new"
};

export function ShopPage() {
  const { products, catalogLoading } = useStore();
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
          <CustomSelect
            options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]}
            value={cat}
            onChange={setCat}
            searchable
            searchPlaceholder="Search category…"
            compact
          />

          <CustomSelect
            options={[{ value: "all", label: "All formats" }, ...forms.map((f) => ({ value: f, label: f }))]}
            value={form}
            onChange={setForm}
            searchable
            searchPlaceholder="Search format…"
            compact
          />

          <CustomSelect
            options={PRICE_BANDS}
            value={price}
            onChange={setPrice}
            searchable={false}
            compact
          />

          <div className="fsort">
            <CustomSelect
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={setSortBy}
              searchable={false}
              compact
              alignRight
            />
          </div>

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
            {catalogLoading
              ? "Loading products…"
              : `${visibleProducts.length} product${visibleProducts.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {catalogLoading ? (
          <div className="empty">
            <p>Loading products…</p>
          </div>
        ) : visibleProducts.length > 0 ? (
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
