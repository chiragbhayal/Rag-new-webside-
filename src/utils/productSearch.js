export function minProductPrice(product) {
  if (!product || !product.sizes || !product.sizes.length) return 0;
  return Math.min(...product.sizes.map((s) => s.price));
}

export function productSearchText(p) {
  return [
    p.name,
    p.cat,
    p.sub,
    p.form,
    p.short,
    p.keywords,
    ...(p.facts || []),
    ...(p.flavours || [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function productMatchesQuery(product, query) {
  const terms = String(query || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!terms.length) return true;
  const haystack = productSearchText(product);
  return terms.every((t) => haystack.includes(t));
}

export function matchesPriceBand(product, band) {
  if (!band || band === "all") return true;
  const min = minProductPrice(product);
  if (band === "under1000") return min < 1000;
  if (band === "1000-3000") return min >= 1000 && min <= 3000;
  if (band === "above3000") return min > 3000;
  return true;
}

export function getFacetOptions(products) {
  const categories = [...new Set(products.map((p) => p.cat).filter(Boolean))].sort();
  const forms = [...new Set(products.map((p) => p.form).filter(Boolean))].sort();
  return { categories, forms };
}

export function filterAndSortProducts(
  products,
  { query = "", cat = "all", form = "all", tag = "all", price = "all", sort = "featured" } = {}
) {
  const filtered = products.filter((p) => {
    if (query && !productMatchesQuery(p, query)) return false;
    if (cat && cat !== "all" && p.cat !== cat) return false;
    if (form && form !== "all" && p.form !== form) return false;
    if (tag && tag !== "all" && !(p.tags || []).includes(tag)) return false;
    if (!matchesPriceBand(p, price)) return false;
    return true;
  });

  const sorted = [...filtered];
  if (sort === "low") sorted.sort((a, b) => minProductPrice(a) - minProductPrice(b));
  if (sort === "high") sorted.sort((a, b) => minProductPrice(b) - minProductPrice(a));
  if (sort === "az") sorted.sort((a, b) => a.name.localeCompare(b.name));
  return sorted;
}

export const PRICE_BANDS = [
  { value: "all", label: "All prices" },
  { value: "under1000", label: "Under ₹1,000" },
  { value: "1000-3000", label: "₹1,000 – ₹3,000" },
  { value: "above3000", label: "Above ₹3,000" }
];

export const TAG_OPTIONS = [
  { value: "all", label: "All tags" },
  { value: "best", label: "Bestsellers" },
  { value: "trend", label: "Trending" },
  { value: "new", label: "New" }
];
