// The whole app, independent of where it runs. server.js (Node) and worker.js (Cloudflare)
// each pass in a `ctx`: { store, page, file, http, sendMail, random, hash, base64, config }.
const flow = require('../public/flow.js');
const mails = require('./mail.js');
const payments = require('./payments.js');
const rude = require('./words.js');
const guides = require('./guides.js');
const palettes = require('../public/palettes.js');
const { OCCASIONS: QUESTIONS } = require('../public/occasions.js');
const { STRINGS } = require('../public/strings.js');
const { readSong } = require('../public/song.js');

const STYLES = ['sure', 'runaway', 'paperwork', 'deal', 'hold'];
const THEMES = ['lagoon', 'cherry', 'butter', 'night', 'sky'];
const LANGS = ['en', 'es'];
const OCCASIONS = Object.keys(QUESTIONS.en);
const SHAPES = ['heart', 'star', 'cloud', 'flower', 'cat', 'bear', 'ghost', 'avocado'];
const PLUS_SHAPES = ['cat', 'bear', 'ghost', 'avocado'];
const ANSWERS = ['yes', 'no', 'talk'];
const STEP_TYPES = ['choice', 'when', 'text', 'scale'];
const SPANISH_COUNTRIES = 'ES MX CO AR PE VE CL EC GT CU BO DO HN PY SV NI CR PA UY PR GQ'.split(' ');
const SUGGESTION_KINDS = ['question', 'character', 'joke', 'other'];
const SUGGESTION_STATES = ['new', 'reviewed', 'planned', 'done', 'declined'];
const REPORT_REASONS = ['bothers', 'spam', 'other'];
const KEEP_DAYS = 180;
const PUBLIC = ['', 'ideas', 'suggest', 'privacy']; // also served as /en/... and /es/..., and listed for search engines
const PAGES = { '': 'index.html', ideas: 'ideas.html', inbox: 'inbox.html', privacy: 'privacy.html', admin: 'admin.html', suggest: 'suggest.html', track: 'track.html' };

// Error codes are translated in the browser (see `errors` in public/strings.js).
class Bad extends Error {
  constructor(status, code, detail) { super(code); this.status = status; this.detail = detail; }
}

// ---------- helpers ----------
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const list = (v, n) => (Array.isArray(v) ? v.map(x => text(x, 80)).filter(Boolean).slice(0, n) : []);
const pick = (v, options) => (options.includes(v) ? v : options[0]);
const whole = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(Number(v)) || 0));
const isEmail = v => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(v);
const hasLink = v => /https?:|www\.|\w\.(com|net|org|io|co|app|xyz|ru|link|info)\b/i.test(v);
const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);
const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString();
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ?lang wins, then the browser's languages in order, then the visitor's country.
function detectLang(req) {
  if (req.lang) return req.lang;
  if (LANGS.includes(req.query.lang)) return req.query.lang;
  const wanted = (req.headers['accept-language'] || '').split(',').map(x => x.trim().slice(0, 2).toLowerCase());
  return wanted.find(x => LANGS.includes(x)) || (SPANISH_COUNTRIES.includes(req.country) ? 'es' : 'en');
}

// ---------- proposals ----------
function createSteps(input) {
  const steps = (Array.isArray(input) ? input : []).slice(0, 10).map(x => {
    const s = x || {};
    const type = pick(s.type, STEP_TYPES);
    return {
      ask: text(s.ask, 120),
      type,
      options: type === 'choice' ? list(s.options, 8) : [],
      other: type === 'choice' && s.other === true,
      when: s.when ? { step: Number(s.when.step), option: text(s.when.option, 80) } : null,
    };
  });
  steps.forEach((s, i) => {
    if (!s.ask) throw new Bad(400, 'step_empty');
    if (s.type === 'choice' && s.options.length < 2) throw new Bad(400, 'step_options', s.ask);
    const parent = s.when && s.when.step < i && steps[s.when.step];
    if (s.when && !(parent && parent.options.includes(s.when.option))) throw new Bad(400, 'step_condition', s.ask);
  });
  return steps;
}

function createProposal(b, ctx) {
  const lang = pick(b.lang, LANGS), occasion = pick(b.occasion, OCCASIONS);
  const p = {
    id: ctx.random(6),
    key: ctx.random(16),
    lang,
    occasion,
    from: text(b.from, 40),
    to: text(b.to, 40),
    email: text(b.email, 120),
    question: QUESTIONS[lang][occasion][3][b.pick] || '', // only ever one of ours
    message: text(b.message, 280),
    style: pick(b.style, STYLES),
    theme: pick(b.theme, THEMES),
    shape: pick(b.shape, SHAPES),
    secret: text(b.secret, 400), // shown only after a Yes
    song: readSong(b.song),
    rounds: whole(b.rounds, 1, 5),
    offers: list(b.offers, 5),
    steps: createSteps(b.steps),
    invites: [],
    createdAt: now(),
  };
  if (!p.from || !p.to) throw new Bad(400, 'names');
  if (text(b.song, 300) && !p.song) throw new Bad(400, 'song');
  p.plus = PLUS_SHAPES.includes(p.shape) || !!p.secret || !!p.song || b.plus === true;
  // Names appear in emails we send, so they must not carry links.
  if (hasLink(p.from) || hasLink(p.to)) throw new Bad(400, 'name_link');
  if (!isEmail(p.email)) throw new Bad(400, 'email');
  if (!Number.isInteger(b.pick) || !p.question) throw new Bad(400, 'question');
  if (p.style === 'deal' && !p.offers.length) throw new Bad(400, 'offers');
  for (const words of [p.from, p.to, p.message, p.secret, ...p.offers, ...p.steps.map(s => s.ask), ...[].concat(...p.steps.map(s => s.options))]) {
    const found = rude(words);
    if (found) throw new Bad(400, 'rude', found);
  }
  return p;
}

// Keeps only the questions the recipient's own answers lead to.
function readDetails(steps, input) {
  const raw = Array.isArray(input) ? input : [];
  const answers = [];
  steps.forEach((s, i) => {
    if (!flow.visible(steps, answers, i)) return;
    const a = raw[i] || {};
    const v = text(a.v, 200);
    if (a.skip === true) answers[i] = { skip: true };
    else if (s.type === 'when') {
      const real = /^\d{4}-\d\d-\d\d$/.test(a.date) && !isNaN(new Date(a.date));
      if (real) answers[i] = { date: a.date, time: /^([01]\d|2[0-3]):[0-5]\d$/.test(a.time) ? a.time : '' };
    } else if (s.type === 'scale') {
      if (/^(\d\d?|100)%$/.test(v)) answers[i] = { v };
    } else if (v && (s.type === 'text' || s.other || s.options.includes(v))) answers[i] = { v };
    if (!answers[i]) throw new Bad(400, 'step_answer', s.ask);
  });
  return steps.map((s, i) => answers[i] && Object.assign({ ask: s.ask }, answers[i])).filter(Boolean);
}

// What the recipient's browser may see: never the email addresses or the private key.
function publicView(p) {
  const { id, from, to, question, message, style, theme, shape, rounds, offers, steps, lang, plus } = p;
  const yes = !!p.answer && p.answer.value === 'yes';
  return { id, from, to, question, message, style, theme, shape, rounds, offers, steps, plus, lang: lang || 'en', song: plus && p.song || null, answer: p.answer && p.answer.value, secret: yes ? p.secret : '', certificate: yes && !!plus };
}

// ---------- requests ----------
const json = (status, body) => ({ status, type: 'application/json', body: JSON.stringify(body) });

async function readJson(req) {
  if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Bad(415, 'bad_request');
  let body;
  try { body = JSON.parse(await req.text()); } catch (e) { /* handled below */ }
  if (!body || typeof body !== 'object') throw new Bad(400, 'bad_request');
  return body;
}

async function limit(ctx, req, what, max) {
  if (!ctx.config.limits) return;
  // Only a one-way, daily hash of the address is kept.
  const who = await ctx.hash(`${today()}|${req.ip}|${ctx.config.adminPassword}`);
  if (await ctx.store.hit(`${today()}|${what}|${who}`) > max) throw new Bad(429, 'too_many');
}

async function deliver(ctx, mail) {
  if (!ctx.sendMail) return 'demo';
  let status = 'sent';
  mail.html = mail.html((await colors(ctx)).site);
  try { await ctx.sendMail(mail); } catch (e) { console.error('Email failed:', e.message); status = 'failed'; }
  await ctx.store.bump(today(), { [`mail.${status}`]: 1 });
  return status;
}

const colors = async ctx => palettes.complete(await ctx.store.setting('colors'));

async function find(ctx, id) {
  const p = /^[0-9a-f]{12}$/.test(id || '') && await ctx.store.get(id);
  if (!p) throw new Bad(404, 'no_link');
  return p;
}

// ---------- paying for a Plus letter ----------
const ways = ctx => Object.keys(ctx.config.pay);
// With no way to pay set up, Plus extras are simply free.
const unpaid = (ctx, p) => !!p.plus && !p.paidAt && ways(ctx).length > 0;

// The single place where a letter gets unlocked. Repeated confirmations change nothing.
async function settle(ctx, req, paid) {
  const pay = paid && await ctx.store.payment(paid.ref);
  if (!pay) return false;
  if (paid.currency !== pay.currency || paid.amount !== pay.amount) {
    console.error(`Payment ${pay.ref} doesn't match: expected ${pay.amount} ${pay.currency}, got ${paid.amount} ${paid.currency}`);
    return false;
  }
  const at = now();
  if (!await ctx.store.movePayment(pay.ref, ['created', 'review', 'rejected'], 'paid', { external: paid.external, fee: paid.fee, feeEstimated: paid.feeEstimated, paidAt: at })) {
    // Already counted. Carry on only if it is paid but the letter wasn't unlocked, for example after a crash in between.
    if ((await ctx.store.payment(pay.ref)).status !== 'paid') return false;
  } else await ctx.store.bump(today(), { paid: 1 });
  const p = await ctx.store.get(pay.proposal);
  if (p && !p.paidAt) {
    await ctx.store.setPaid(p.id, at);
    await deliver(ctx, mails.ready(p, ctx.config.url || req.origin, ctx.config.name));
  }
  return true;
}

async function startPayment(ctx, req, p, provider, origin) {
  const c = ways(ctx).includes(provider) && ctx.config.pay[provider];
  if (!c) throw new Bad(400, 'bad_request');
  if (!unpaid(ctx, p)) throw new Bad(409, 'already_paid');
  await limit(ctx, req, 'pay', 20);
  const pay = { ref: `NL${ctx.random(5).toUpperCase()}`, proposal: p.id, provider, currency: c.currency, amount: c.amount, status: 'created', createdAt: now() };
  if (provider === 'breb') return pay; // payRoutes reuses a waiting reference or saves this one
  const back = `${origin}/track/${p.id}?pay=${provider}&ref=${pay.ref}`;
  let started = { url: back }; // the local test provider has no page of its own
  if (payments.start[provider]) {
    try { started = await payments.start[provider](ctx, c, pay, back); } catch (e) { console.error(e.message); throw new Bad(502, 'pay_failed'); }
  }
  await ctx.store.addPayment(Object.assign(pay, { external: started.external }));
  return { url: started.url };
}

async function payRoutes(ctx, req, p, action, origin) {
  const body = await readJson(req);
  if (action === 'pay') {
    const started = await startPayment(ctx, req, p, body.provider, origin);
    if (body.provider !== 'breb') return json(200, started);
    // Bre-B has no checkout to ask, so a person compares the transfer with this reference.
    const waiting = (await ctx.store.paymentsFor(p.id)).find(x => x.provider === 'breb' && (x.status === 'created' || x.status === 'review'));
    if (!waiting) await ctx.store.addPayment(started);
    const { key, holder } = ctx.config.pay.breb;
    return json(200, { ref: (waiting || started).ref, key, holder, amount: (waiting || started).amount });
  }
  const pay = await ctx.store.payment(text(body.ref, 40));
  if (!pay || pay.proposal !== p.id) throw new Bad(404, 'nothing');
  if (pay.status === 'paid') return json(200, { status: 'paid' });
  const c = ctx.config.pay[pay.provider];
  if (!c) throw new Bad(400, 'bad_request');
  if (pay.provider === 'breb') {
    if (await ctx.store.movePayment(pay.ref, ['created'], 'review', {})) await ctx.store.bump(today(), { 'breb.waiting': 1 });
    return json(200, { status: 'review' });
  }
  let paid = null;
  try {
    if (pay.provider === 'paypal') paid = await payments.paypalCheck(ctx, c, pay.external, pay.ref);
    if (pay.provider === 'wompi') paid = await payments.wompiCheck(ctx, c, body.id);
    if (pay.provider === 'test') paid = { ref: pay.ref, external: 'test', currency: pay.currency, amount: pay.amount, fee: 0 };
  } catch (e) { console.error(e.message); } // the provider's own notice can still arrive
  // A transaction id from the address bar must belong to this very payment.
  const ok = paid && paid.ref === pay.ref && await settle(ctx, req, paid);
  return json(200, { status: ok ? 'paid' : 'pending' });
}

// Notices sent by the providers. Anything that doesn't prove where it came from is refused.
async function hooks(ctx, req, provider) {
  if (!['paypal', 'wompi'].includes(provider) || !ctx.config.pay[provider] || req.method !== 'POST') throw new Bad(404, 'nothing');
  const c = ctx.config.pay[provider];
  const raw = await req.text();
  try { JSON.parse(raw); } catch (e) { throw new Bad(400, 'bad_request'); }
  const out = await payments.hook[provider](ctx, c, raw, req.headers);
  if (out.forged) throw new Bad(403, 'private');
  if (out.paid) await settle(ctx, req, out.paid);
  let refunded = out.refunded;
  if (out.refundedExternal) {
    const pay = await ctx.store.payment(out.refundedExternal.ref);
    if (pay && pay.external === out.refundedExternal.external) refunded = pay.ref;
  }
  if (refunded) await ctx.store.movePayment(refunded, ['paid'], 'refunded', {});
  return json(200, { ok: true });
}

// ---------- suggestions ----------
async function suggest(ctx, req) {
  await limit(ctx, req, 'suggest', 5);
  const b = await readJson(req);
  const words = text(b.text, 500);
  if (words.length < 10) throw new Bad(400, 'suggestion_short');
  // `website` is a field people never see; only bots fill it in.
  if (!b.website) {
    await ctx.store.addSuggestion({ id: ctx.random(6), createdAt: now(), lang: pick(b.lang, LANGS), kind: pick(b.kind, SUGGESTION_KINDS), text: words });
    await ctx.store.bump(today(), { suggestions: 1 });
  }
  return json(201, { ok: true });
}

async function proposals(ctx, req, id, action) {
  const { store, config } = ctx;
  if (req.method === 'POST' && !id) {
    await limit(ctx, req, 'create', 20);
    const p = createProposal(await readJson(req), ctx);
    await store.insert(p);
    await store.bump(today(), { created: 1, [`created.style.${p.style}`]: 1, [`created.occasion.${p.occasion}`]: 1, [`created.lang.${p.lang}`]: 1, [`created.shape.${p.shape}`]: 1, 'created.plus': p.plus ? 1 : 0 });
    return json(201, { id: p.id, key: p.key, unpaid: unpaid(ctx, p) });
  }
  const p = await find(ctx, id);
  const origin = config.url || req.origin;

  const owner = same(req.headers['x-key'], p.key);
  if (unpaid(ctx, p) && !owner) throw new Bad(402, 'not_ready');
  if (req.method === 'GET' && !action) return json(200, publicView(p));
  if (req.method === 'POST' && action === 'open') {
    await readJson(req);
    if (await store.open(p.id, now())) {
      await store.bump(today(), { opened: 1 });
      // Plus: the sender hears about it right away, unless it's the sender trying their own link.
      if (p.plus && !owner) await deliver(ctx, mails.opened(p, origin, config.name));
    }
    return json(200, { ok: true });
  }
  if (req.method === 'POST' && action === 'report') {
    await limit(ctx, req, 'report', 5);
    const body = await readJson(req);
    if (!REPORT_REASONS.includes(body.reason)) throw new Bad(400, 'bad_request');
    await store.addReport({ id: ctx.random(6), proposal: p.id, reason: body.reason, note: text(body.note, 400), createdAt: now() });
    await store.bump(today(), { reports: 1 });
    return json(201, { ok: true });
  }
  if (req.method === 'POST' && action === 'answer') {
    const body = await readJson(req);
    if (unpaid(ctx, p)) throw new Bad(402, 'not_ready');
    if (!ANSWERS.includes(body.value)) throw new Bad(400, 'bad_request');
    const nos = whole(body.nos, 0, 99);
    const yes = body.value === 'yes';
    const answer = {
      value: body.value,
      nos,
      deals: yes && p.style === 'deal' ? p.offers.slice(0, nos) : [],
      details: yes ? readDetails(p.steps || [], body.answers) : [],
      note: text(body.note, 400),
      at: now(),
    };
    if (!await store.answer(p.id, answer)) throw new Bad(409, 'already');
    await store.bump(today(), { [body.value]: 1, nos, [`answered.style.${p.style}`]: 1, [`${body.value}.style.${p.style}`]: 1 });
    p.answer = answer;
    await store.setMail(p.id, await deliver(ctx, mails.answer(p, origin, config.name)));
    return json(200, { ok: true, secret: yes ? p.secret : '', certificate: yes && !!p.plus });
  }

  // Everything below belongs to the sender and needs the private key.
  if (!owner) throw new Bad(403, 'private');
  if (req.method === 'POST' && (action === 'pay' || action === 'paid')) return payRoutes(ctx, req, p, action, origin);
  if (req.method === 'GET' && action === 'track') {
    const last = p.plus && !p.paidAt ? (await store.paymentsFor(p.id)).find(x => x.status === 'review') : null;
    return json(200, Object.assign(publicView(p), {
      email: p.email, createdAt: p.createdAt, openedAt: p.openedAt, answer: p.answer, mail: p.mail, invites: p.invites || [], realMail: !!ctx.sendMail, secret: p.secret,
      unpaid: unpaid(ctx, p), paidAt: p.paidAt, review: !!last,
    }));
  }
  if (req.method === 'POST' && action === 'invite') {
    const to = text((await readJson(req)).email, 120);
    if (!isEmail(to)) throw new Bad(400, 'email');
    if (p.answer) throw new Bad(409, 'already');
    if (unpaid(ctx, p)) throw new Bad(402, 'not_ready');
    const invites = p.invites || [];
    if (invites.length >= 3) throw new Bad(429, 'invite_limit');
    await limit(ctx, req, 'invite', 10);
    const status = await deliver(ctx, mails.invite(p, to, origin, config.name));
    if (status === 'failed') throw new Bad(502, 'mail_failed');
    await store.setInvites(p.id, invites.concat({ to, at: now(), demo: status === 'demo' }));
    await store.bump(today(), { 'invite.email': 1 });
    return json(200, { status });
  }
  if (req.method === 'DELETE' && !action) {
    await store.remove(p.id);
    return json(200, { ok: true });
  }
  throw new Bad(404, 'nothing');
}

// Demo inbox: emails for the questions this browser holds keys for.
async function inbox(ctx, req) {
  const items = (await readJson(req)).items;
  const out = [];
  for (const it of (Array.isArray(items) ? items : []).slice(0, 20)) {
    const p = it && /^[0-9a-f]{12}$/.test(it.id) && await ctx.store.get(it.id);
    if (!p || !same(it.key, p.key)) continue;
    const origin = ctx.config.url || req.origin;
    const add = (m, at) => out.push({ to: m.to, subject: m.subject, text: m.text, link: m.link, button: m.button, at });
    if (p.answer) add(mails.answer(p, origin, ctx.config.name), p.answer.at);
    if (p.paidAt) add(mails.ready(p, origin, ctx.config.name), p.paidAt);
    if (p.plus && p.openedAt) add(mails.opened(p, origin, ctx.config.name), p.openedAt);
    (p.invites || []).forEach(i => add(mails.invite(p, i.to, origin, ctx.config.name), i.at));
  }
  return json(200, out.sort((a, b) => (a.at < b.at ? 1 : -1)));
}

// Percent-encoded by the page, because headers can't carry every character a password can.
function decodeBearer(value) {
  try { return decodeURIComponent((value || '').replace(/^Bearer /, '')); } catch (e) { return ''; }
}

async function admin(ctx, req, section, id) {
  const { config, store } = ctx;
  if (!config.adminPassword) throw new Bad(503, 'admin_off');
  const given = decodeBearer(req.headers.authorization);
  // Compare hashes, so neither length nor content leaks through timing.
  if (!same(await ctx.hash(given), await ctx.hash(config.adminPassword))) {
    await limit(ctx, req, 'admin', 10);
    throw new Bad(401, 'admin_password');
  }
  if (section === 'payments' && req.method === 'POST') {
    const pay = await store.payment(id);
    if (!pay || pay.provider !== 'breb') throw new Bad(404, 'nothing');
    if ((await readJson(req)).action === 'confirm') await settle(ctx, req, { ref: pay.ref, currency: pay.currency, amount: pay.amount, fee: 0 });
    else await store.movePayment(pay.ref, ['review'], 'rejected', {});
    return json(200, { ok: true });
  }
  if (section === 'reports' && req.method === 'POST') {
    const r = await store.report(id);
    if (!r) throw new Bad(404, 'nothing');
    const act = (await readJson(req)).action;
    if (act === 'remove') { await store.remove(r.proposal); await store.closeReports(r.proposal, 'removed'); await store.bump(today(), { removed: 1 }); }
    else if (act === 'dismiss') await store.closeReports(r.proposal, 'dismissed');
    else throw new Bad(400, 'bad_request');
    return json(200, { ok: true });
  }
  if (section === 'suggestions') {
    if (req.method === 'GET') return json(200, await store.suggestions(SUGGESTION_STATES.includes(req.query.status) ? req.query.status : ''));
    const status = (await readJson(req)).status;
    if (!SUGGESTION_STATES.includes(status) || !await store.setSuggestion(id, status)) throw new Bad(400, 'bad_request');
    return json(200, { ok: true });
  }
  if (section === 'colors' && req.method === 'POST') {
    const b = await readJson(req);
    if (b.reset === true) { await store.saveSetting('colors', null); return json(200, { ok: true }); }
    const next = palettes.complete(b);
    const weak = palettes.weak('site', next.site) || Object.keys(next.letters).map(k => palettes.weak('letter', next.letters[k])).find(Boolean);
    if (weak) throw new Bad(400, 'contrast');
    await store.saveSetting('colors', next);
    return json(200, { ok: true });
  }
  if (section || req.method !== 'GET') throw new Bad(404, 'nothing');
  const days = whole(req.query.days, 1, 365);
  return json(200, {
    today: today(), days, counts: await store.counts(daysAgo(days - 1).slice(0, 10)),
    sales: await store.paymentsSince(daysAgo(days - 1).slice(0, 10)), reports: await openReports(ctx), reviews: await store.paymentsToReview(), suggestions: await store.suggestions(''), colors: await colors(ctx),
    setup: { mail: !!ctx.sendMail, ads: !!config.adsClient, contact: !!config.contact, url: !!config.url, storage: store.kind, pay: ways(ctx).map(w => (/sandbox/.test(config.pay[w].api) ? `${w} (sandbox, not real money)` : w)) },
  });
}

// Reports waiting for a decision, each with the letter it is about (never the sender's email or key).
async function openReports(ctx) {
  const out = [];
  for (const r of await ctx.store.reports()) {
    const p = await ctx.store.get(r.proposal);
    if (!p) { await ctx.store.closeReports(r.proposal, 'gone'); continue; }
    const v = publicView(p);
    out.push(Object.assign(r, { letter: { from: v.from, to: v.to, question: v.question, message: v.message, secret: p.secret, offers: v.offers, steps: v.steps.map(s => s.ask), createdAt: p.createdAt, answer: v.answer } }));
  }
  return out;
}

// A label on every staging page, so nobody takes it for the real site.
const STAGING = 'body::before{content:"Staging";position:fixed;left:8px;bottom:8px;z-index:9;padding:4px 12px;border-radius:99px;background:#ffd23f;color:#1d1d1d;font:800 14px Nunito,sans-serif;pointer-events:none}';

async function renderPage(ctx, req, name, extra) {
  const c = ctx.config;
  const lang = (extra && extra.lang) || detectLang(req);
  const ads = c.adsClient && ['index.html', 'ideas.html', 'guide.html'].includes(name);
  // People in Colombia see the local options first.
  const local = req.country === 'CO' || (!req.country && /-CO/i.test(req.headers['accept-language'] || ''));
  const order = local ? ['wompi', 'breb', 'paypal', 'test'] : ['paypal', 'wompi', 'breb', 'test'];
  const plus = ways(ctx).length ? { ways: order.filter(w => c.pay[w]).map(w => ({ way: w, currency: c.pay[w].currency, amount: c.pay[w].amount })) } : null;
  const palette = await colors(ctx);
  const page = extra && extra.seo;
  const shared = { plus, titles: page && page.titles, paths: page && page.paths, fixed: !!req.lang, letters: palette.letters, name: c.name, lang, contact: c.contact, ads: ads ? { client: c.adsClient, slot: c.adsSlot } : null };
  const fill = {
    name: esc(c.name), lang, title: esc((extra && extra.title) || ''),
    config: JSON.stringify(shared).replace(/</g, '\\u003c'),
    colors: `<link rel="icon" href="/static/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/static/icon.png"><meta name="theme-color" content="${palette.site.bg}"><style>${palettes.css(palette)}${c.staging ? STAGING : ''}</style>`,
    seo: page && !c.staging ? seoTags(ctx, req, lang, page) : `<title>${esc(c.name)}</title><meta name="robots" content="noindex">`,
    base: c.url || req.origin,
    about: STRINGS[lang].letterAbout,
    body: (extra && extra.body) || '',
    head: ads ? `<meta name="google-adsense-account" content="${esc(c.adsClient)}">` : '',
  };
  const words = key => key.split('.').reduce((o, k) => (o || {})[k], STRINGS[lang]);
  const body = (await ctx.page(name))
    // Texts are already in the page for search engines and slow phones; the browser only swaps them on a language change.
    .replace(/(data-t="([\w.]+)"[^>]*>)[^<]*(?=<\/)/g, (m, open, key) => open + esc(words(key) || ''))
    .replace(/{{(\w+)}}/g, (m, k) => fill[k]);
  return { status: 200, type: 'text/html', body, noindex: !page };
}

// Plus, after a yes: a page to print or save as a PDF.
function certificatePage(ctx, req, p) {
  if (!p.plus || !p.answer || p.answer.value !== 'yes') throw new Bad(404, 'nothing');
  const lang = p.lang || 'en', w = STRINGS[lang].cert, day = new Date(p.answer.at);
  const date = day.toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const n = p.answer.nos, tries = n ? (n === 1 ? w.tries1 : w.triesN.replace('{n}', n)) : w.tries0;
  const fill = s => esc(s).replace('{to}', `<b>${esc(p.to)}</b>`).replace('{from}', `<b>${esc(p.from)}</b>`);
  const body = `<article class="cert" data-shape="${esc(p.shape)}"><p class="kicker">${esc(w.kicker)}</p><h1>${esc(w.title)}</h1>
<p class="lead">${fill(w.line)}</p><blockquote>“${esc(p.question)}”</blockquote>
<div class="facts"><p><span>${esc(w.on)}</span><b>${esc(date)}</b></p><p><span>${esc(w.how)}</span><b>${esc(tries)}</b></p></div>
<div class="seal scene" id="seal" data-theme="${esc(p.theme)}"></div><p class="names"><span>${esc(p.from)}</span><span>${esc(p.to)}</span></p></article>
<div class="tools"><button class="go" type="button" id="print">${esc(w.print)}</button></div>`;
  return renderPage(ctx, req, 'certificate.html', { lang, title: `${w.title} · ${p.to} & ${p.from}`, body });
}

// ---------- search engines ----------
// Title, description, language versions and the picture that chat apps show.
function seoTags(ctx, req, lang, page) {
  const base = ctx.config.url || req.origin, tag = (k, v, by) => `<meta ${by || 'property'}="${k}" content="${esc(v)}">`;
  const url = base + page.paths[lang], title = page.titles[lang], about = page.about[lang];
  const card = `${base}/static/card-${lang}.png`;
  const data = { '@context': 'https://schema.org', '@type': 'WebApplication', name: ctx.config.name, url, description: about, inLanguage: lang, applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', image: card, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } };
  return `<title>${esc(title)}</title>${tag('description', about, 'name')}<link rel="canonical" href="${esc(url)}">`
    + LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${esc(base + page.paths[l])}">`).join('')
    + (page.home ? `<link rel="alternate" hreflang="x-default" href="${esc(base)}/">` : '')
    + tag('og:type', 'website') + tag('og:site_name', ctx.config.name) + tag('og:title', title) + tag('og:description', about) + tag('og:url', url)
    + tag('og:locale', lang === 'es' ? 'es_CO' : 'en_US') + tag('og:image', card) + tag('og:image:width', '1200') + tag('og:image:height', '630') + tag('twitter:card', 'summary_large_image', 'name')
    + (page.home ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : '');
}
const both = f => LANGS.reduce((o, l) => Object.assign(o, { [l]: f(l) }), {});
const publicPage = (ctx, a) => ({ home: !a, paths: both(l => `/${l}${a && '/' + a}`), titles: both(l => STRINGS[l].seo[a || 'home'][0].replace('{app}', ctx.config.name)), about: both(l => STRINGS[l].seo[a || 'home'][1]) });

const guidePath = (l, k) => `/${l}/ideas/${guides[l][k][0]}`;
const guideLinks = l => Object.keys(guides[l]).map(k => `<li><a href="${guidePath(l, k)}">${esc(guides[l][k][1])}</a></li>`).join('');
const askLink = (l, k, i) => `<a href="/${l}?ask=${k}&amp;n=${i}">${esc(QUESTIONS[l][k][3][i])}</a>`;
function guidePage(ctx, lang, slug) {
  const k = Object.keys(guides[lang]).find(x => guides[lang][x][0] === slug);
  if (!k) throw new Bad(404, 'nothing');
  const [, title, tips] = guides[lang][k], o = QUESTIONS[lang][k], w = STRINGS[lang];
  const list = (tagName, items) => `<${tagName}>${items.map(i => `<li>${i}</li>`).join('')}</${tagName}>`;
  return {
    seo: { paths: both(l => guidePath(l, k)), titles: both(l => `${guides[l][k][1]} | ${ctx.config.name}`), about: both(l => `${QUESTIONS[l][k][3][0]} ${STRINGS[l].guideAbout}`) },
    body: `<h1>${esc(title)}</h1><p>${esc(w.guideIntro)}</p><p><a class="go" href="/${lang}?ask=${k}&amp;n=0">${esc(w.guideGo)}</a></p>
<h2>${esc(w.guideTips)}</h2>${list('ol', tips.map(esc))}<h2>${esc(w.guideQuestions)}</h2>${list('ul', o[3].map((q, i) => askLink(lang, k, i)))}`
      + (o[2].length ? `<h2>${esc(w.afterTitle)}</h2>${list('ul', o[2].map(s => esc(s[0] + (s[2] && s[2].length ? ` ${s[2].join(', ')}.` : ''))))}` : '')
      + `<h2>${esc(w.guideMore)}</h2><ul>${guideLinks(lang)}</ul>`,
  };
}
const ideasBody = l => Object.keys(guides[l]).map(k => `<section><h2><a href="${guidePath(l, k)}">${esc(QUESTIONS[l][k][0])}</a></h2><p>${esc(guides[l][k][2][0])}</p><ul>${QUESTIONS[l][k][3].map((q, i) => `<li>${askLink(l, k, i)}</li>`).join('')}</ul></section>`).join('');

function sitemap(base) {
  const pages = PUBLIC.map(a => both(l => `/${l}${a && '/' + a}`)).concat(Object.keys(guides.en).map(k => both(l => guidePath(l, k))));
  const links = p => LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(base + p[l])}"/>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map(p => LANGS.map(l => `<url><loc>${esc(base + p[l])}</loc>${links(p)}</url>`).join('\n')).join('\n')}\n</urlset>\n`;
}

async function route(ctx, req) {
  let parts = req.path.split('/').slice(1);
  if (LANGS.includes(parts[0])) {
    req.lang = parts[0];
    parts = parts.slice(1);
    if (!PUBLIC.includes(parts[0] || '')) throw new Bad(404, 'nothing');
  }
  const [a = '', b, c, d] = parts;
  if (a === 'api') {
    if (b === 'proposals') return proposals(ctx, req, c, d);
    if (b === 'inbox' && req.method === 'POST') return inbox(ctx, req);
    if (b === 'admin') return admin(ctx, req, c, d);
    if (b === 'hooks') return hooks(ctx, req, c);
    if (b === 'suggestions' && req.method === 'POST') return suggest(ctx, req);
    throw new Bad(404, 'nothing');
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') throw new Bad(404, 'nothing');
  if (a === 'static' && /^[\w-]+\.(js|css)$/.test(b || '')) {
    const body = await ctx.page(b);
    if (body) return { status: 200, type: /js$/.test(b) ? 'text/javascript' : 'text/css', body, cache: 'public, max-age=300' };
  }
  if (a === 'static' && /^[\w-]+\.(png|svg)$/.test(b || '')) {
    const body = await ctx.file(b);
    if (body) return { status: 200, type: /png$/.test(b) ? 'image/png' : 'image/svg+xml', body, cache: 'public, max-age=86400' };
  }
  if (a === 'sitemap.xml') return { status: 200, type: 'application/xml', body: sitemap(ctx.config.url || req.origin) };
  if (a === 'ads.txt' && ctx.config.adsClient) {
    return { status: 200, type: 'text/plain', body: `google.com, ${ctx.config.adsClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` };
  }
  if (a === 'robots.txt') return { status: 200, type: 'text/plain', body: `User-agent: *\nDisallow: /api/\n\nSitemap: ${ctx.config.url || req.origin}/sitemap.xml\n` };
  if (a === 'p') {
    // The title is filled in here so chat apps show a nice link preview.
    const p = await find(ctx, b);
    if (unpaid(ctx, p)) throw new Bad(402, 'not_ready');
    const lang = p.lang || 'en';
    if (c === 'certificate') return certificatePage(ctx, req, p);
    if (c) throw new Bad(404, 'nothing');
    return renderPage(ctx, req, 'proposal.html', { lang, title: mails.inviteTitle(p, lang) });
  }
  if (a === 'outbox') return { status: 302, type: 'text/plain', body: '', headers: { Location: '/inbox' } };
  if (a === 'ideas' && b && req.lang && !c) return renderPage(ctx, req, 'guide.html', guidePage(ctx, req.lang, b));
  if (Object.prototype.hasOwnProperty.call(PAGES, a) && (a === 'track' || !b)) {
    if (!a && !/bot|crawl|spider|preview|facebookexternalhit|whatsapp/i.test(req.headers['user-agent'] || 'bot')) await ctx.store.bump(today(), { visits: 1 });
    if (!PUBLIC.includes(a)) return renderPage(ctx, req, PAGES[a]);
    return renderPage(ctx, req, PAGES[a], { seo: publicPage(ctx, a), body: a === 'ideas' ? ideasBody(detectLang(req)) : '' });
  }
  throw new Bad(404, 'nothing');
}

async function handle(ctx, req) {
  let res;
  try {
    res = await route(ctx, req);
  } catch (e) {
    if (!e.status) console.error(e);
    const status = e.status || 500, code = e.status ? e.message : 'server';
    if (req.path.startsWith('/api/')) res = json(status, { error: code, detail: e.detail });
    else res = Object.assign(await renderPage(ctx, req, 'lost.html', { title: code }), { status });
  }
  return {
    status: res.status,
    body: res.body,
    headers: Object.assign({
      'Content-Type': res.type.startsWith('image/') ? res.type : `${res.type}; charset=utf-8`,
      'Cache-Control': res.cache || 'no-store',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    }, (res.noindex || ctx.config.staging) && { 'X-Robots-Tag': 'noindex' }, res.headers),
  };
}

// Old letters and old rate-limit marks are deleted; the anonymous daily totals stay.
const cleanup = ctx => ctx.store.purge(daysAgo(KEEP_DAYS), today());

function readConfig(env) {
  const staging = env.STAGE === 'staging';
  return {
    staging,
    name: env.APP_NAME || 'Nopeless',
    url: (env.APP_URL || '').replace(/\/$/, ''),
    adminPassword: env.ADMIN_PASSWORD || '',
    contact: env.CONTACT_EMAIL || '',
    adsClient: !staging && /^ca-pub-\d+$/.test(env.ADSENSE_CLIENT || '') ? env.ADSENSE_CLIENT : '',
    adsSlot: /^\d+$/.test(env.ADSENSE_SLOT || '') ? env.ADSENSE_SLOT : '',
    pay: payments.readPayments(env),
    limits: true,
  };
}

module.exports = { handle, cleanup, readConfig };
