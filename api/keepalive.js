// Daily ping (Vercel Cron, see vercel.json) so the free Supabase project never
// pauses for inactivity. A paused database means orders are not saved and
// one-of-one pieces are not reserved during checkout.
const db = require('../lib/db');

module.exports = async (req, res) => {
  if (!db.configured()) { res.status(200).json({ ok: false, reason: 'database not configured' }); return; }
  try {
    const rows = await db.listProducts();
    res.status(200).json({ ok: true, products: rows.length });
  } catch (e) {
    console.error('keepalive failed:', e.message);
    res.status(500).json({ ok: false });
  }
};
