// POST /api/verify-payment  -> checks Razorpay signature so a payment cannot be faked
const crypto = require("crypto");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = b || {};
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
  const verified = typeof razorpay_signature === "string" && razorpay_signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));
  // TODO: save the order (customer, items, payment id) to your database / Google Sheet / email here.
  res.status(200).json({ verified });
};
