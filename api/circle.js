// Keeper's Circle — emails each entry request to the shop owner via Resend.
// Needs RESEND_API_KEY (and optionally ORDER_EMAIL / ORDER_FROM, shared with order emails).
// Each request is also saved to Supabase (table circle_requests) when the database is configured.
const db = require('../lib/db');
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (body.website) { res.status(200).json({ ok: true }); return; } // honeypot: bots fill hidden fields
    const email = String(body.email || '').trim().slice(0, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'Please enter a valid email.' }); return; }
    if (db.configured()) {
      try { await db.rpc('gt_circle_add', { p_email: email }); } catch (e) { console.error('circle save failed:', e.message); }
    }
    const rk = process.env.RESEND_API_KEY;
    if (!rk) { console.log('RESEND_API_KEY missing — Circle request not emailed: ' + email); res.status(200).json({ ok: true }); return; }
    const to = process.env.ORDER_EMAIL || 'dyshabbb@gmail.com';
    const from = process.env.ORDER_FROM || 'Gallerytales <onboarding@resend.dev>';
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + rk, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: from, to: [to], reply_to: email,
        subject: "Keeper's Circle request — " + email,
        text: "New request to join the Keeper's Circle.\n\nEmail: " + email + '\nTime: ' + new Date().toISOString()
      })
    });
    if (!r.ok) { console.error('resend failed', r.status, await r.text().catch(function () { return ''; })); res.status(502).json({ error: 'Could not send right now. Please try again later.' }); return; }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Could not send right now. Please try again later.' });
  }
};
