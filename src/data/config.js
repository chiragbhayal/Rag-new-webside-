export const RAG_CONFIG = {
  brand: "RAG",
  legal: "RAG Strength & Nutrition",
  phone: "+91 98752 70200",
  phoneE164: "+919875270200",
  whatsapp: "919875270200",
  email: "info@ragnutrition.in",
  address: "G-23, Time Square, Opp. Shree Bharti Residency, Gaurav Path Road, Pal, Surat, Gujarat 394510, India",
  fssai: "20726031000381",
  gstin: "24ABOFR2172H1Z2",
  udyam: "UDYAM-GJ-22-0663238",
  instagram: "https://www.instagram.com/",
  facebook: "https://www.facebook.com/",
  youtube: "https://www.youtube.com/",

  /* Currency: international prices are shown in USD at this rate (₹ per $1). */
  usdRate: 88,
  intlMarkup: 1.0,

  /* Shipping */
  india: { freeAbove: 999, shipping: 79, codFee: 49, codEnabled: true },
  intl: { freeAboveUSD: 150, shippingUSD: 25 },

  /* Coupons: code -> { type: "pct" | "flat", value, min } (min in INR) */
  coupons: {
    WELCOME10: { type: "pct", value: 10, min: 0, label: "10% off your first order" },
    RAG200: { type: "flat", value: 200, min: 2499, label: "₹200 off orders above ₹2,499" }
  },

  /* Razorpay (NEVER put Key Secret here — keep secret only in server env) */
  razorpayKeyId: "rzp_test_XXXXXXXXXXXXXX",
  apiBase: "/api"
};
