// Stores a visitor's acceptance of the cookie notice (see lib/consent.js).
const { recordConsent } = require('../lib/consent');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (body.kind !== 'cookies') { res.status(400).json({ error: 'Unknown consent' }); return; }
    await recordConsent(req, { kind: 'cookies', visitor: body.visitor, doc_text: body.text, page: body.page });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(200).json({ ok: false });
  }
};
