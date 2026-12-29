import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { Breadcrumbs, UspCards } from "../components/SharedSections";
import { CustomSelect } from "../components/CustomSelect";
import {
  filterAndSortProducts,
  getFacetOptions,
  PRICE_BANDS,
  TAG_OPTIONS
} from "../utils/productSearch";

const QUICK_TERMS = ["Whey", "Creatine", "Multivitamin", "Omega 3", "Ashwagandha", "Peanut Butter"];
const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "az", label: "Name: A–Z" }
];

export function SearchPage() {
  const { products, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const cat = searchParams.get("cat") || "all";
  const form = searchParams.get("form") || "all";
  const tag = searchParams.get("tag") || "all";
  const price = searchParams.get("price") || "all";
  const sort = searchParams.get("sort") || "featured";

  const { categories, forms } = useMemo(() => getFacetOptions(products), [products]);

  const suggestedTerms = useMemo(() => {
    const qNorm = query.trim().toLowerCase();
    return QUICK_TERMS.filter((term) => {
      if (term.toLowerCase() === qNorm) return false;
      if (!products.length) return true;
      return filterAndSortProducts(products, { query: term }).length > 0;
    });
  }, [products, query]);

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
          <CustomSelect
            options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]}
            value={cat}
            onChange={(v) => updateParam("cat", v)}
            searchable
            searchPlaceholder="Search category…"
            compact
          />

          <CustomSelect
            options={[{ value: "all", label: "All formats" }, ...forms.map((f) => ({ value: f, label: f }))]}
            value={form}
            onChange={(v) => updateParam("form", v)}
            searchable
            searchPlaceholder="Search format…"
            compact
          />

          <CustomSelect
            options={TAG_OPTIONS}
            value={tag}
            onChange={(v) => updateParam("tag", v)}
            searchable={false}
            compact
          />

          <CustomSelect
            options={PRICE_BANDS}
            value={price}
            onChange={(v) => updateParam("price", v)}
            searchable={false}
            compact
          />

          <div className="fsort">
            <CustomSelect
              options={SORT_OPTIONS}
              value={sort}
              onChange={(v) => updateParam("sort", v)}
              searchable={false}
              compact
              alignRight
            />
          </div>

          {hasActiveFilter && (
            <button type="button" className="fclear" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </div>

        <div className="toolbar" style={{ marginTop: 10 }}>
          <span className="count">
            {catalogLoading
              ? "Searching products…"
              : query.trim()
              ? `${hits.length} result${hits.length === 1 ? "" : "s"} for "${query.trim()}"`
              : `${hits.length} product${hits.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {catalogLoading ? (
          <div className="empty">
            <p>Loading products…</p>
          </div>
        ) : hits.length > 0 ? (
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
              {suggestedTerms.map((term) => (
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
