import PiNetwork from "pi-backend";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { uid, amount, memo } = req.body || {};

    if (!uid) {
      return res.status(400).json({ error: "Missing uid" });
    }

    const apiKey = (process.env.PI_API_KEY || "").trim();
    const seed = (process.env.APP_WALLET_SEED || "")
      .trim()
      .replace(/^["']|["']$/g, "");

    if (seed.length !== 56) {
      return res.status(500).json({
        error: "seed length " + seed.length + " starts " + seed.slice(0, 1),
      });
    }

    const pi = new PiNetwork(apiKey, seed);

    const paymentId = await pi.createPayment({
      amount: Number(amount) || 0.01,
      memo: memo || "Nubian Guesthouses reward",
      metadata: { type: "reward" },
      uid,
    });

    const txid = await pi.submitPayment(paymentId);
    const completed = await pi.completePayment(paymentId, txid);

    return res.status(200).json({
      ok: true,
      paymentId,
      txid,
      completed,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      error: e.message || String(e),
    });
  }
}