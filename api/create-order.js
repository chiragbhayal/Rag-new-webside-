// POST /api/create-order  -> creates a Razorpay order for the basket
const Razorpay = require("razorpay");
const { quote } = require("./_pricing");
const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const q = quote(body);
    if (!q.lines.length) return res.status(400).json({ error: "Empty basket" });
    const order = await rzp.orders.create({
      amount: q.amount, currency: q.currency, receipt: "RAG-" + Date.now(),
      notes: { items: q.lines.map(l => `${l.name} ${l.flavour} ${l.size} x${l.qty}`).join(" | ").slice(0, 250) }
    });
    res.status(200).json({ id: order.id, amount: order.amount, currency: order.currency });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not create order" });
  }
};
