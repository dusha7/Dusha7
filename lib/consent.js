// Records a customer's consent (cookie notice or terms of purchase) in Supabase
// as evidence: time, visitor id, email, payment, IP, browser, and the exact text
// they agreed to (stored once per version in consent_documents, keyed by SHA-256).
const db = require('./db');

function clientInfo(req) {
  const h = req.headers || {};
  return {
    ip: String(h['x-forwarded-for'] || h['x-real-ip'] || '').split(',')[0].trim(),
    user_agent: String(h['user-agent'] || '').slice(0, 400)
  };
}

async function recordConsent(req, c) {
  if (!db.configured()) return;
  const info = clientInfo(req);
  try {
    await db.rpc('gt_consent_add', {
      p_consent: {
        kind: c.kind,
        visitor: String(c.visitor || '').slice(0, 64),
        email: String(c.email || '').slice(0, 120),
        payment_ref: String(c.payment_ref || '').slice(0, 120),
        doc_text: String(c.doc_text || '').slice(0, 60000),
        page: String(c.page || '').slice(0, 300),
        ip: info.ip,
        user_agent: info.user_agent
      }
    });
  } catch (e) { console.error('consent save failed:', e.message); }
}

module.exports = { recordConsent: recordConsent };
