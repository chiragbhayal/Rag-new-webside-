// POST /api/razorpay-webhook  -> backup confirmation from Razorpay (set this URL in Razorpay Dashboard > Webhooks)
const crypto = require("crypto");
module.exports.config = { api: { bodyParser: false } };
module.exports = async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  const sig = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(raw).digest("hex");
  if (sig !== req.headers["x-razorpay-signature"]) return res.status(400).end("bad signature");
  const evt = JSON.parse(raw);
  if (evt.event === "payment.captured") {
    // TODO: mark order as paid in your database and send confirmation email / WhatsApp
    console.log("Paid:", evt.payload.payment.entity.id, evt.payload.payment.entity.amount);
  }
  res.status(200).end("ok");
};
