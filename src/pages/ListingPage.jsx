import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";
import { CustomSelect } from "../components/CustomSelect";

const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "az", label: "Name: A–Z" }
];

export function ListingPage({ listing }) {
  const { productsById } = useStore();
  const [sortBy, setSortBy] = useState("featured");

  const items = useMemo(() => {
    const list = (listing.productIds || []).map((id) => productsById[id]).filter(Boolean);
    const minPrice = (p) => Math.min(...p.sizes.map((s) => s.price));
    if (sortBy === "low") list.sort((a, b) => minPrice(a) - minPrice(b));
    if (sortBy === "high") list.sort((a, b) => minPrice(b) - minPrice(a));
    if (sortBy === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [listing, productsById, sortBy]);

  return (
    <>
      <Breadcrumbs items={listing.crumbs} />

      <section className="wrap">
        <div className="lhead">
          <h1>{listing.heading}</h1>
          {listing.intro && <p>{listing.intro}</p>}
        </div>

        {listing.pills && listing.pills.length > 0 && (
          <nav
            className="chips"
            aria-label="Sub-categories"
            style={{ paddingTop: 0, marginBottom: 12 }}
          >
            {listing.pills.map((pill) => (
              <Link key={pill.to} className="chip" to={pill.to}>
                {pill.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="toolbar">
          <span className="count">
            {items.length} product{items.length === 1 ? "" : "s"}
          </span>
          <div>
            <CustomSelect
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={setSortBy}
              searchable={false}
              compact
              alignRight
            />
          </div>
        </div>

        <div className="grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {listing.seoHtml && (
        <div className="wrap" style={{ marginTop: 48 }} dangerouslySetInnerHTML={{ __html: listing.seoHtml }} />
      )}

      <UspCards />
    </>
  );
}
