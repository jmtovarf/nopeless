// Ways to pay for a Plus letter. Money rules:
// - the price comes from our settings, never from the browser;
// - a letter is unlocked only after the provider itself confirms amount, currency and reference;
// - amounts are whole cents, for pesos too.
const PAYPAL = { live: 'https://api-m.paypal.com', sandbox: 'https://api-m.sandbox.paypal.com' };
const WOMPI = { live: 'https://production.wompi.co/v1', sandbox: 'https://sandbox.wompi.co/v1' };

const cents = v => Math.round(Number(v) * 100);
const parse = r => { try { return JSON.parse(r.text); } catch (e) { return {}; } };
const fail = (who, r) => new Error(`${who} answered ${r.status}: ${r.text.slice(0, 300)}`);

function readPayments(env) {
  const has = (...keys) => keys.every(k => env[k]);
  const usd = cents(env.PLUS_PRICE_USD || 3.99), cop = cents(env.PLUS_PRICE_COP || 9900);
  const out = {};
  // Staging never touches real money, even with the wrong keys.
  if (env.STAGE === 'staging') env = Object.assign({}, env, { PAYPAL_ENV: 'sandbox', BREB_KEY: '', WOMPI_PUBLIC_KEY: /^pub_test_/.test(env.WOMPI_PUBLIC_KEY) ? env.WOMPI_PUBLIC_KEY : '' });
  if (has('PAYPAL_CLIENT_ID', 'PAYPAL_SECRET', 'PAYPAL_WEBHOOK_ID')) {
    out.paypal = { currency: 'USD', amount: usd, id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET, webhook: env.PAYPAL_WEBHOOK_ID, api: PAYPAL[env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox'] };
  }
  if (has('WOMPI_PUBLIC_KEY', 'WOMPI_INTEGRITY_SECRET', 'WOMPI_EVENTS_SECRET')) {
    out.wompi = { currency: 'COP', amount: cop, key: env.WOMPI_PUBLIC_KEY, integrity: env.WOMPI_INTEGRITY_SECRET, events: env.WOMPI_EVENTS_SECRET, api: WOMPI[/^pub_prod_/.test(env.WOMPI_PUBLIC_KEY) ? 'live' : 'sandbox'] };
  }
  if (env.BREB_KEY) out.breb = { currency: 'COP', amount: cop, key: env.BREB_KEY, holder: env.BREB_HOLDER || '' };
  return out;
}

// ---------- PayPal: create an order, let the buyer approve it, then capture the money ----------
async function paypalToken(ctx, c) {
  const r = await ctx.http('POST', `${c.api}/v1/oauth2/token`, { Authorization: `Basic ${ctx.base64(`${c.id}:${c.secret}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' }, 'grant_type=client_credentials');
  const token = parse(r).access_token;
  if (!token) throw fail('PayPal', r);
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

async function paypalStart(ctx, c, pay, back) {
  const headers = Object.assign(await paypalToken(ctx, c), { 'PayPal-Request-Id': pay.ref });
  const r = await ctx.http('POST', `${c.api}/v2/checkout/orders`, headers, JSON.stringify({
    intent: 'CAPTURE',
    purchase_units: [{ custom_id: pay.ref, description: `${ctx.config.name} Plus`, amount: { currency_code: 'USD', value: (c.amount / 100).toFixed(2) } }],
    payment_source: { paypal: { experience_context: { brand_name: ctx.config.name, user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING', return_url: back, cancel_url: back.replace('pay=', 'canceled=') } } },
  }));
  const order = parse(r);
  const link = (order.links || []).find(l => l.rel === 'payer-action' || l.rel === 'approve');
  if (r.status >= 300 || !link) throw fail('PayPal', r);
  return { external: order.id, url: link.href };
}

const paypalCapture = order => (((order.purchase_units || [])[0] || {}).payments || { captures: [] }).captures[0];
const fromCapture = cap => ({
  ref: cap.custom_id, external: cap.id, currency: cap.amount.currency_code, amount: cents(cap.amount.value),
  fee: cap.seller_receivable_breakdown && cap.seller_receivable_breakdown.paypal_fee ? cents(cap.seller_receivable_breakdown.paypal_fee.value) : 0,
});

// Takes an approved order's money. Safe to call twice: PayPal then reports the first capture.
async function paypalCheck(ctx, c, orderId, ref) {
  const headers = await paypalToken(ctx, c);
  let r = await ctx.http('POST', `${c.api}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, Object.assign({ 'PayPal-Request-Id': `${ref}-c`, Prefer: 'return=representation' }, headers), '{}');
  if (r.status === 422 && /ORDER_ALREADY_CAPTURED/.test(r.text)) r = await ctx.http('GET', `${c.api}/v2/checkout/orders/${encodeURIComponent(orderId)}`, headers);
  if (r.status === 422) return null; // not approved yet, or declined
  if (r.status >= 300) throw fail('PayPal', r);
  const cap = paypalCapture(parse(r));
  return cap && cap.status === 'COMPLETED' ? Object.assign(fromCapture(cap), { ref: cap.custom_id || ref }) : null;
}

async function paypalHook(ctx, c, raw, headers) {
  const h = k => headers[`paypal-${k}`] || '';
  // The event goes back byte for byte: PayPal signs the exact text it sent.
  const fields = JSON.stringify({ auth_algo: h('auth-algo'), cert_url: h('cert-url'), transmission_id: h('transmission-id'), transmission_sig: h('transmission-sig'), transmission_time: h('transmission-time'), webhook_id: c.webhook });
  const r = await ctx.http('POST', `${c.api}/v1/notifications/verify-webhook-signature`, await paypalToken(ctx, c), `${fields.slice(0, -1)},"webhook_event":${raw}}`);
  if (r.status >= 500) throw fail('PayPal', r);
  if (parse(r).verification_status !== 'SUCCESS') return { forged: true };
  const e = JSON.parse(raw), x = e.resource || {};
  if (e.event_type === 'PAYMENT.CAPTURE.COMPLETED') return { paid: fromCapture(x) };
  if (e.event_type === 'PAYMENT.CAPTURE.REFUNDED' || e.event_type === 'PAYMENT.CAPTURE.REVERSED') return { refunded: x.custom_id };
  if (e.event_type === 'CHECKOUT.ORDER.APPROVED') { // the buyer approved but never came back to us
    const ref = ((x.purchase_units || [])[0] || {}).custom_id;
    return { paid: await paypalCheck(ctx, c, x.id, ref) };
  }
  return {};
}

// ---------- Wompi: PSE, Nequi, Bancolombia and Colombian cards on Wompi's own page ----------
async function wompiStart(ctx, c, pay, back) {
  const q = {
    'public-key': c.key, currency: 'COP', 'amount-in-cents': c.amount, reference: pay.ref,
    'signature:integrity': await ctx.hash(`${pay.ref}${c.amount}COP${c.integrity}`), 'redirect-url': back,
  };
  // The colon in signature:integrity stays as it is, which is how Wompi documents it.
  return { url: 'https://checkout.wompi.co/p/?' + Object.keys(q).map(k => `${k}=${encodeURIComponent(q[k])}`).join('&') };
}

// Published rate: 2.65% + 700 pesos, plus 19% VAT on the fee. Wompi doesn't report the exact fee per sale.
const wompiFee = amount => Math.round((amount * 0.0265 + 70000) * 1.19);
const fromWompi = t => ({ ref: t.reference, external: t.id, currency: t.currency, amount: t.amount_in_cents, fee: wompiFee(t.amount_in_cents), feeEstimated: true });

async function wompiCheck(ctx, c, transactionId) {
  if (!/^[\w-]{5,80}$/.test(transactionId || '')) return null;
  const r = await ctx.http('GET', `${c.api}/transactions/${transactionId}`, { Authorization: `Bearer ${c.key}` });
  if (r.status === 404) return null;
  if (r.status >= 300) throw fail('Wompi', r);
  const t = parse(r).data;
  return t && t.status === 'APPROVED' ? fromWompi(t) : null;
}

async function wompiHook(ctx, c, raw) {
  const e = JSON.parse(raw);
  const s = e.signature || {};
  const props = Array.isArray(s.properties) ? s.properties : [];
  const value = path => path.split('.').reduce((o, k) => (o || {})[k], e.data);
  const sum = await ctx.hash(props.map(value).join('') + e.timestamp + c.events);
  const t = (e.data || {}).transaction;
  // The fields we act on must be among the signed ones.
  const signed = ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'].every(k => props.includes(k));
  if (!signed || sum !== String(s.checksum).toLowerCase()) return { forged: true };
  if (e.event !== 'transaction.updated' || !t) return {};
  // The reference isn't signed, so read the transaction from Wompi instead of trusting the message.
  if (t.status === 'APPROVED') return { paid: await wompiCheck(ctx, c, t.id) };
  if (t.status === 'VOIDED') return { refundedExternal: { ref: t.reference, external: t.id } };
  return {};
}

const start = { paypal: paypalStart, wompi: wompiStart };
const hook = { paypal: paypalHook, wompi: wompiHook };
module.exports = { readPayments, start, hook, paypalCheck, wompiCheck, wompiFee };
