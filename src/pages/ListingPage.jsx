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
  const { products, productsById } = useStore();
  const [sortBy, setSortBy] = useState("featured");

  const items = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const id of listing.productIds || []) {
      const p = productsById[id];
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        list.push(p);
      }
    }
    // Also include newly created live products whose cat/sub matches this listing heading or slug
    const headingKey = String(listing.heading || "").trim().toLowerCase();
    const slugKey = String(listing.slug || "").trim().toLowerCase();
    for (const p of products) {
      if (seen.has(p.id)) continue;
      const pCat = String(p.cat || "").trim().toLowerCase();
      const pSub = String(p.sub || "").trim().toLowerCase();
      if (
        (headingKey && (pCat === headingKey || pSub === headingKey)) ||
        (slugKey && (pCat === slugKey || pSub === slugKey))
      ) {
        seen.add(p.id);
        list.push(p);
      }
    }
    const minPrice = (p) => Math.min(...(p.sizes || [{ price: 0 }]).map((s) => s.price));
    if (sortBy === "low") list.sort((a, b) => minPrice(a) - minPrice(b));
    if (sortBy === "high") list.sort((a, b) => minPrice(b) - minPrice(a));
    if (sortBy === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [listing, products, productsById, sortBy]);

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
