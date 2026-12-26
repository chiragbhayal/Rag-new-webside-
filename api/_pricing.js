// Server-side price calculation. Never trust amounts sent by the browser.
const path = require("path");
const fs = require("fs");
const PRODUCTS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "products.json"), "utf8"));
const CFG = {
  usdRate: 88, intlMarkup: 1.0,
  india: { freeAbove: 999, shipping: 79, codFee: 49 },
  intl: { freeAboveUSD: 150, shippingUSD: 25 },
  coupons: { WELCOME10: { type: "pct", value: 10, min: 0 }, RAG200: { type: "flat", value: 200, min: 2499 } }
}; // keep in sync with assets/config.js

function quote({ items = [], country = "IN", coupon = null, pay = "online" }) {
  let subtotal = 0;
  const lines = [];
  for (const l of items) {
    const p = PRODUCTS.find(x => x.id === l.id);
    if (!p) throw new Error("Unknown product " + l.id);
    const s = p.sizes.find(x => x.label === l.size) || p.sizes[0];
    const qty = Math.max(1, Math.min(20, parseInt(l.qty, 10) || 1));
    subtotal += s.price * qty;
    lines.push({ id: p.id, name: p.name, size: s.label, flavour: l.flavour || "", qty, price: s.price });
  }
  let discount = 0;
  const cp = coupon && CFG.coupons[String(coupon).toUpperCase()];
  if (cp && subtotal >= cp.min) discount = cp.type === "pct" ? Math.round(subtotal * cp.value / 100) : cp.value;
  const after = subtotal - discount;
  if (country === "IN") {
    const shipping = after >= CFG.india.freeAbove ? 0 : CFG.india.shipping;
    const cod = pay === "cod" ? CFG.india.codFee : 0;
    const total = after + shipping + cod;
    return { lines, subtotal, discount, shipping, cod, total, currency: "INR", amount: Math.round(total * 100) };
  }
  const usd = Math.round(after / CFG.usdRate * CFG.intlMarkup * 100) / 100;
  const shippingUSD = usd >= CFG.intl.freeAboveUSD ? 0 : CFG.intl.shippingUSD;
  return { lines, subtotal, discount, shipping: shippingUSD, cod: 0, total: usd + shippingUSD, currency: "USD", amount: Math.round(usd * 100) + shippingUSD * 100 };
}
module.exports = { quote };
