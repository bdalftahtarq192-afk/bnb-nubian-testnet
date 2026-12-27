import PiNetwork from "pi-backend";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { accessToken } = req.body || {};
    const meRes = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const me = await meRes.json();
    if (!me.uid) return res.status(401).json({ error: "bad token", me });

    const apiKey = (process.env.PI_API_KEY || "").trim();
    const seed = (process.env.APP_WALLET_SEED || "").trim().replace(/^["']|["']$/g, "");
    if (seed.length !== 56) {
      return res.status(500).json({ error: "seed length " + seed.length + " starts " + seed.slice(0, 1) });
    }

    const pi = new PiNetwork(apiKey, seed);
    const paymentId = await pi.createPayment({
      amount: 0.01,
      memo: "BNB test reward",
      metadata: { type: "test" },
      uid: me.uid
    });
    const txid = await pi.submitPayment(paymentId);
    const done = await pi.completePayment(paymentId, txid);
    return res.status(200).json({ ok: true, username: me.username, paymentId, txid, done });
  } catch (e) {
    return res.status(500).json({ error: String(e && e.message || e) });
  }
}