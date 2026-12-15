// Runs the whole app in memory, with PayPal and Wompi replaced by stand-ins.
const { test } = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { handle, readConfig } = require('../src/app.js');
const fileStore = require('../src/store-file.js');

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const ENV = {
  ADMIN_PASSWORD: 'pass word ñ', PAYPAL_CLIENT_ID: 'id', PAYPAL_SECRET: 's', PAYPAL_WEBHOOK_ID: 'WH', BREB_KEY: '@nopeless',
  WOMPI_PUBLIC_KEY: 'pub_test_x', WOMPI_INTEGRITY_SECRET: 'integrity', WOMPI_EVENTS_SECRET: 'events',
};

function setup(env = {}, http = async () => { throw new Error('no network in tests'); }) {
  const mails = [];
  const ctx = {
    store: fileStore(fs.mkdtempSync(path.join(os.tmpdir(), 'nopeless-'))),
    page: async f => { const p = path.join(__dirname, '../public', f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; },
    sendMail: async m => { mails.push(m); }, http, file: async f => fs.readFileSync(path.join(__dirname, '../public', f)), base64: s => Buffer.from(s).toString('base64'),
    random: n => crypto.randomBytes(n).toString('hex'), hash: async s => sha(s), config: readConfig(env),
  };
  const call = async (method, url, body, headers = {}) => {
    const u = new URL(url, 'http://x');
    const r = await handle(ctx, { method, path: u.pathname, query: Object.fromEntries(u.searchParams), origin: 'http://x', ip: '1', country: '',
      headers: Object.assign({ 'content-type': 'application/json' }, headers), text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
    return { status: r.status, body: /json/.test(r.headers['Content-Type']) ? JSON.parse(r.body) : r.body };
  };
  const letter = async more => {
    const { body } = await call('POST', '/api/proposals', Object.assign({ from: 'Ana', to: 'Leo', email: 'ana@example.com', occasion: 'date', pick: 0, style: 'sure', rounds: 2 }, more));
    return Object.assign(body, { x: { 'x-key': body.key } });
  };
  const track = async l => (await call('GET', `/api/proposals/${l.id}/track`, null, l.x)).body;
  const admin = { authorization: 'Bearer ' + encodeURIComponent(ENV.ADMIN_PASSWORD) };
  return { ctx, call, letter, track, mails, admin };
}

test('a free letter opens, is answered once and emails the sender', async () => {
  const { call, letter, mails } = setup(ENV);
  const l = await letter();
  assert.equal(l.unpaid, false);
  assert.equal((await call('GET', `/p/${l.id}`)).status, 200);
  assert.equal((await call('POST', `/api/proposals/${l.id}/answer`, { value: 'yes', nos: 1, answers: [] })).status, 200);
  assert.equal((await call('POST', `/api/proposals/${l.id}/answer`, { value: 'no', nos: 0 })).status, 409);
  assert.equal(mails.length, 1);
});

test('a Plus letter stays closed until it is paid, even if the browser claims it is free', async () => {
  const { call, letter } = setup(ENV);
  const l = await letter({ shape: 'cat', plus: false });
  assert.equal(l.unpaid, true);
  assert.equal((await call('GET', `/p/${l.id}`)).status, 402);
  assert.equal((await call('GET', `/api/proposals/${l.id}`)).status, 402);
  assert.equal((await call('POST', `/api/proposals/${l.id}/open`, {})).status, 402);
  assert.equal((await call('POST', `/api/proposals/${l.id}/invite`, { email: 'leo@example.com' }, l.x)).status, 402);
  assert.equal((await call('POST', `/api/proposals/${l.id}/pay`, { provider: 'wompi' })).status, 402);
  assert.equal((await call('POST', `/api/proposals/${l.id}/pay`, { provider: 'test' }, l.x)).status, 400);
});

test('Plus extras are free when no way to pay is set up', async () => {
  const { letter } = setup();
  assert.equal((await letter({ shape: 'ghost', secret: 'hi' })).unpaid, false);
});

test('the secret is only shown after a yes', async () => {
  const { call, letter } = setup();
  const l = await letter({ secret: 'Saturday at 8' });
  assert.equal((await call('GET', `/api/proposals/${l.id}`)).body.secret || '', '');
  assert.equal((await call('POST', `/api/proposals/${l.id}/answer`, { value: 'yes', nos: 0, answers: [] })).body.secret, 'Saturday at 8');
  const m = await letter({ secret: 'Saturday at 8' });
  assert.equal((await call('POST', `/api/proposals/${m.id}/answer`, { value: 'no', nos: 0 })).body.secret, '');
});

test('Wompi: signed checkout, forged notices refused, approved ones unlock exactly once', async () => {
  const db = {};
  const s = setup(ENV, async (method, url) => { const t = db[url.split('/').pop()]; return { status: t ? 200 : 404, text: JSON.stringify({ data: t }) }; });
  const l = await s.letter({ shape: 'cat' });
  const url = new URL((await s.call('POST', `/api/proposals/${l.id}/pay`, { provider: 'wompi' }, l.x)).body.url);
  const ref = url.searchParams.get('reference');
  assert.equal(url.searchParams.get('signature:integrity'), sha(`${ref}990000COPintegrity`));

  const event = (tx, secret = 'events') => {
    const properties = ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'];
    return { event: 'transaction.updated', data: { transaction: tx }, timestamp: 1, signature: { properties, checksum: sha(`${tx.id}${tx.status}${tx.amount_in_cents}1${secret}`).toUpperCase() } };
  };
  const tx = (id, more) => (db[id] = Object.assign({ id, status: 'APPROVED', amount_in_cents: 990000, currency: 'COP', reference: ref }, more));

  assert.equal((await s.call('POST', '/api/hooks/wompi', event(tx('tx-forged'), 'wrong'))).status, 403);
  const e = event(tx('tx-nosig')); e.signature.properties = []; e.signature.checksum = sha('1events');
  assert.equal((await s.call('POST', '/api/hooks/wompi', e)).status, 403);
  await s.call('POST', '/api/hooks/wompi', event(tx('tx-cheap', { amount_in_cents: 100 })));
  await s.call('POST', '/api/hooks/wompi', event(tx('tx-declined', { status: 'DECLINED' })));
  assert.equal((await s.track(l)).unpaid, true);

  for (let i = 0; i < 2; i++) assert.equal((await s.call('POST', '/api/hooks/wompi', event(tx('tx-good')))).status, 200);
  assert.equal((await s.track(l)).unpaid, false);
  assert.equal(s.mails.length, 1);
  assert.match(s.mails[0].link, new RegExp(`/track/${l.id}#${l.key}`));
  const { sales } = (await s.call('GET', '/api/admin?days=7', null, s.admin)).body;
  assert.deepEqual(sales.map(x => [x.provider, x.currency, x.n, x.amount]), [['wompi', 'COP', 1, 990000]]);

  // Someone else's approved transaction can't pay for another letter.
  const other = await s.letter({ shape: 'bear' });
  const otherRef = new URL((await s.call('POST', `/api/proposals/${other.id}/pay`, { provider: 'wompi' }, other.x)).body.url).searchParams.get('reference');
  assert.equal((await s.call('POST', `/api/proposals/${other.id}/paid`, { ref: otherRef, id: 'tx-good' }, other.x)).body.status, 'pending');
  assert.equal((await s.track(other)).unpaid, true);

  await s.call('POST', '/api/hooks/wompi', event(tx('tx-good', { status: 'VOIDED' })));
  assert.equal((await s.call('GET', '/api/admin?days=7', null, s.admin)).body.sales[0].status, 'refunded');
});

test('PayPal: captures an approved order, checks notices with PayPal and counts the real fee', async () => {
  let ref, approved = false, genuine = false;
  const capture = () => ({ id: 'CAP', status: 'COMPLETED', custom_id: ref, amount: { currency_code: 'USD', value: '3.99' }, seller_receivable_breakdown: { paypal_fee: { value: '0.63' } } });
  const seen = [];
  const s = setup(ENV, async (method, url, headers, body) => {
    seen.push({ url, body });
    const reply = (status, o) => ({ status, text: JSON.stringify(o) });
    if (url.endsWith('/token')) return reply(200, { access_token: 't' });
    if (url.endsWith('/orders')) { ref = JSON.parse(body).purchase_units[0].custom_id; return reply(200, { id: 'ORDER', links: [{ rel: 'payer-action', href: 'https://paypal.test/ok' }] }); }
    if (url.endsWith('/capture')) return approved ? reply(201, { purchase_units: [{ payments: { captures: [capture()] } }] }) : reply(422, { details: [{ issue: 'ORDER_NOT_APPROVED' }] });
    if (url.endsWith('/verify-webhook-signature')) return reply(200, { verification_status: genuine ? 'SUCCESS' : 'FAILURE' });
    throw new Error(url);
  });
  const l = await s.letter({ secret: 'x' });
  assert.equal((await s.call('POST', `/api/proposals/${l.id}/pay`, { provider: 'paypal' }, l.x)).body.url, 'https://paypal.test/ok');
  assert.equal((await s.call('POST', `/api/proposals/${l.id}/paid`, { ref }, l.x)).body.status, 'pending');
  const raw = `{ "event_type":"PAYMENT.CAPTURE.COMPLETED",  "resource":${JSON.stringify(capture())}}`;
  assert.equal((await s.call('POST', '/api/hooks/paypal', raw)).status, 403);
  assert.ok(seen[seen.length - 1].body.includes(raw), 'the notice goes back to PayPal unchanged');
  assert.equal((await s.track(l)).unpaid, true);
  approved = genuine = true;
  assert.equal((await s.call('POST', `/api/proposals/${l.id}/paid`, { ref }, l.x)).body.status, 'paid');
  assert.equal((await s.call('POST', '/api/hooks/paypal', raw)).status, 200);
  assert.equal(s.mails.length, 1);
  const { sales } = (await s.call('GET', '/api/admin?days=7', null, s.admin)).body;
  assert.deepEqual([sales[0].n, sales[0].amount, sales[0].fee], [1, 399, 63]);
});

test('Bre-B waits for a person to confirm the transfer', async () => {
  const s = setup(ENV);
  const l = await s.letter({ shape: 'bear' });
  const { ref } = (await s.call('POST', `/api/proposals/${l.id}/pay`, { provider: 'breb' }, l.x)).body;
  assert.equal((await s.call('POST', `/api/proposals/${l.id}/pay`, { provider: 'breb' }, l.x)).body.ref, ref);
  await s.call('POST', `/api/proposals/${l.id}/paid`, { ref }, l.x);
  assert.equal((await s.track(l)).review, true);
  assert.equal((await s.call('POST', `/api/admin/payments/${ref}`, { action: 'confirm' })).status, 401);
  await s.call('POST', `/api/admin/payments/${ref}`, { action: 'confirm' }, s.admin);
  assert.equal((await s.track(l)).unpaid, false);
});

test('suggestions are stored for the admin, and bots are ignored', async () => {
  const s = setup(ENV);
  assert.equal((await s.call('POST', '/api/suggestions', { text: 'short' })).status, 400);
  await s.call('POST', '/api/suggestions', { text: 'A penguin with a pebble', kind: 'character', lang: 'es' });
  await s.call('POST', '/api/suggestions', { text: 'Buy my things right now', website: 'spam' });
  const rows = (await s.call('GET', '/api/admin/suggestions?status=new', null, s.admin)).body;
  assert.deepEqual(rows.map(r => [r.text, r.kind, r.lang]), [['A penguin with a pebble', 'character', 'es']]);
  await s.call('POST', `/api/admin/suggestions/${rows[0].id}`, { status: 'planned' }, s.admin);
  assert.equal((await s.call('GET', '/api/admin/suggestions?status=new', null, s.admin)).body.length, 0);
  assert.equal((await s.call('GET', '/api/admin/suggestions')).status, 401);
});

test('English and Spanish have the same texts, and every character is known to the server', () => {
  global.window = { STRINGS: require('../public/strings.js').STRINGS };
  ['letter-strings', 'characters'].forEach(f => require(`../public/${f}.js`));
  const keys = (o, p = '') => Object.keys(o).flatMap(k => (o[k] && typeof o[k] === 'object' ? keys(o[k], `${p}${k}.`) : p + k)).sort();
  for (const n of ['STRINGS', 'LETTER']) assert.deepEqual(keys(window[n].en), keys(window[n].es));
  const src = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
  const listed = n => src.match(new RegExp(`const ${n} = (\\[.*?\\])`))[1].match(/\w+/g);
  assert.deepEqual(window.CHARACTERS.map(c => c.key), listed('SHAPES'));
  assert.deepEqual(window.CHARACTERS.filter(c => c.plus).map(c => c.key), listed('PLUS_SHAPES'));
});

test('only ready-made questions can be asked, and other texts are checked for rude words', async () => {
  const { call } = setup();
  const make = b => call('POST', '/api/proposals', Object.assign({ from: 'Ana', to: 'Leo', email: 'a@example.com', occasion: 'date', pick: 1, style: 'sure', rounds: 1 }, b));
  const { body } = await make({ question: 'Something else entirely', lang: 'es' });
  assert.equal((await call('GET', `/api/proposals/${body.id}`)).body.question, '¿Un tintico el sábado? Yo invito');
  for (const pick of [99, -1, 'length', undefined, null, 1.5]) assert.equal((await make({ pick })).body.error, 'question', String(pick));
  const rude = [{ message: 'Let’s f.u.c.k' }, { secret: 'send nudes' }, { to: 'Put4' }, { steps: [{ ask: '¿Sexo?', type: 'text' }] }, { steps: [{ ask: 'Pick', type: 'choice', options: ['Tea', 'pooorno'] }] }, { style: 'deal', offers: ['Una malparida cena'] }];
  for (const b of rude) assert.equal((await make(b)).body.error, 'rude', JSON.stringify(b));
  for (const message of ['Computadora, disputa, análisis y Scunthorpe', 'Me matas de risa, marica']) assert.equal((await make({ message })).status, 201);
});

test('both languages list the same questions, follow-ups and advice pages', () => {
  const { OCCASIONS: o } = require('../public/occasions.js'), g = require('../src/guides.js'), rude = require('../src/words.js');
  assert.deepEqual(Object.keys(o.en), Object.keys(o.es));
  for (const k of Object.keys(o.en)) {
    assert.equal(o.en[k][3].length, o.es[k][3].length, k);
    assert.deepEqual(o.en[k][2].map(s => [s[1], (s[2] || []).length, s[3]]), o.es[k][2].map(s => [s[1], (s[2] || []).length, s[3]]), k);
    assert.ok(g.en[k] && g.es[k], k);
  }
  assert.equal(rude(JSON.stringify(o)), undefined);
});

test('colors: only the admin changes them, unreadable ones are refused, and pages use them', async () => {
  const s = setup(ENV);
  const palettes = require('../public/palettes.js');
  const colors = palettes.complete({ site: palettes.SITE.dusk });
  assert.equal((await s.call('POST', '/api/admin/colors', colors)).status, 401);
  assert.equal((await s.call('POST', '/api/admin/colors', { site: { bg: '#ffffff', ink: '#eeeeee' } }, s.admin)).body.error, 'contrast');
  colors.letters.sky.field = 'red}</style><script>';
  assert.equal((await s.call('POST', '/api/admin/colors', colors, s.admin)).status, 200);
  const page = (await s.call('GET', '/en')).body;
  assert.ok(page.includes('--bg:#3a1d5c') && !page.includes('red}'));
  const l = await s.letter();
  await s.call('POST', `/api/proposals/${l.id}/answer`, { value: 'no', nos: 0 });
  assert.ok(s.mails[0].html.includes('#3a1d5c'));
  await s.call('POST', '/api/admin/colors', { reset: true }, s.admin);
  assert.ok((await s.call('GET', '/en')).body.includes('--bg:#12343b'));
});

test('search engines get both languages, real text and a sitemap whose pages all work', async () => {
  const { call, letter } = setup({ APP_URL: 'https://nopeless.test' });
  const map = (await call('GET', '/sitemap.xml')).body;
  const urls = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace('https://nopeless.test', ''));
  assert.equal(urls.length, 36);
  const titles = new Set();
  for (const u of urls) {
    const r = await call('GET', u);
    assert.equal(r.status, 200, u);
    assert.ok(r.body.includes(`<link rel="canonical" href="https://nopeless.test${u}">`), u);
    assert.ok(r.body.includes(`<html lang="${u.slice(1, 3)}"`), u);
    assert.ok(!/{{|undefined|noindex/.test(r.body), u);
    titles.add(r.body.match(/<title>(.*?)<\/title>/)[1]);
  }
  assert.equal(titles.size, 36);
  assert.ok((await call('GET', '/es')).body.includes('>Haz la gran pregunta.'));
  assert.equal((await call('GET', '/es/ideas/nope')).status, 404);
  assert.equal((await call('GET', '/es/admin')).status, 404);
  for (const u of ['/admin', '/inbox', `/p/${(await letter()).id}`]) assert.match((await call('GET', u)).body, /noindex/);
});

test('staging is labeled, hidden from search engines and never takes real money', async () => {
  const live = { PAYPAL_CLIENT_ID: 'a', PAYPAL_SECRET: 'b', PAYPAL_WEBHOOK_ID: 'c', PAYPAL_ENV: 'live', WOMPI_PUBLIC_KEY: 'pub_prod_x', WOMPI_INTEGRITY_SECRET: 'd', WOMPI_EVENTS_SECRET: 'e', BREB_KEY: 'k', ADSENSE_CLIENT: 'ca-pub-1' };
  const { ctx, call } = setup(Object.assign({ STAGE: 'staging' }, live));
  assert.deepEqual(Object.keys(ctx.config.pay), ['paypal']);
  assert.match(ctx.config.pay.paypal.api, /sandbox/);
  const page = (await call('GET', '/en')).body;
  assert.ok(/noindex/.test(page) && page.includes('content:"Staging"') && !/adsense/.test(page));
  const real = setup(live);
  assert.deepEqual(Object.keys(real.ctx.config.pay).sort(), ['breb', 'paypal', 'wompi']);
  assert.ok(!/noindex|content:"Staging"/.test((await real.call('GET', '/en')).body));
});

test('Plus: a song link is kept only from Spotify or YouTube, and only for Plus letters', async () => {
  const { call, letter } = setup();
  const l = await letter({ song: 'https://open.spotify.com/intl-es/track/4uLU6hMCjMI75M1A2tKUQC?si=abc' });
  const view = (await call('GET', `/api/proposals/${l.id}`)).body;
  assert.deepEqual(view.song, { kind: 'spotify', id: 'track/4uLU6hMCjMI75M1A2tKUQC' });
  assert.equal(view.plus, true);
  const bad = await call('POST', '/api/proposals', { from: 'Ana', to: 'Leo', email: 'ana@example.com', occasion: 'date', pick: 0, song: 'https://evil.example/watch?v=dQw4w9WgXcQ' });
  assert.deepEqual([bad.status, bad.body.error], [400, 'song']);
  const s = setup(ENV);
  const paid = await s.letter({ song: 'https://youtu.be/dQw4w9WgXcQ' });
  assert.equal(paid.unpaid, true);
});

test('Plus: the sender is emailed the first time the letter opens, but not for their own visit', async () => {
  const { call, letter, mails } = setup();
  const mine = await letter({ shape: 'cat' });
  await call('POST', `/api/proposals/${mine.id}/open`, {}, mine.x);
  assert.equal(mails.length, 0);
  const l = await letter({ shape: 'cat' });
  await call('POST', `/api/proposals/${l.id}/open`, {});
  await call('POST', `/api/proposals/${l.id}/open`, {});
  assert.equal(mails.length, 1);
  assert.match(mails[0].subject, /Leo just opened your letter/);
  assert.match(mails[0].link, new RegExp(`/track/${l.id}#${l.key}$`));
  const free = await letter();
  await call('POST', `/api/proposals/${free.id}/open`, {});
  assert.equal(mails.length, 1);
});

test('Plus: a yes comes with a certificate; free letters and other answers do not', async () => {
  const { call, letter, mails } = setup();
  const l = await letter({ shape: 'bear' });
  assert.equal((await call('GET', `/p/${l.id}/certificate`)).status, 404);
  const yes = await call('POST', `/api/proposals/${l.id}/answer`, { value: 'yes', nos: 3, answers: [] });
  assert.equal(yes.body.certificate, true);
  const page = await call('GET', `/p/${l.id}/certificate`);
  assert.equal(page.status, 200);
  assert.match(page.body, /Leo<\/b> said yes to <b>Ana/);
  assert.match(page.body, /After pressing No 3 times/);
  assert.match(mails[0].text, new RegExp(`/p/${l.id}/certificate`));
  assert.equal((await call('GET', `/api/proposals/${l.id}`)).body.certificate, true);
  const free = await letter();
  assert.equal((await call('POST', `/api/proposals/${free.id}/answer`, { value: 'yes', nos: 0, answers: [] })).body.certificate, false);
  assert.equal((await call('GET', `/p/${free.id}/certificate`)).status, 404);
  const no = await letter({ shape: 'bear' });
  await call('POST', `/api/proposals/${no.id}/answer`, { value: 'no', nos: 0 });
  assert.equal((await call('GET', `/p/${no.id}/certificate`)).status, 404);
  assert.equal((await call('GET', `/p/${no.id}/other`)).status, 404);
});

test('reports reach the admin panel, which can remove the letter or dismiss them', async () => {
  const { call, letter, admin } = setup(ENV);
  const l = await letter();
  assert.equal((await call('POST', `/api/proposals/${l.id}/report`, { reason: 'nope' })).status, 400);
  assert.equal((await call('POST', `/api/proposals/${l.id}/report`, { reason: 'bothers', note: 'I do not know them' })).status, 201);
  await call('POST', `/api/proposals/${l.id}/report`, { reason: 'spam' });
  const k = await letter();
  await call('POST', `/api/proposals/${k.id}/report`, { reason: 'other' });
  let panel = (await call('GET', '/api/admin', null, admin)).body;
  assert.equal(panel.reports.length, 3);
  const first = panel.reports.find(r => r.proposal === l.id);
  assert.equal(first.letter.from, 'Ana');
  assert.equal(first.letter.email, undefined);
  assert.equal(first.note, 'I do not know them');
  assert.equal((await call('POST', `/api/admin/reports/${first.id}`, { action: 'remove' })).status, 401);
  assert.equal((await call('POST', `/api/admin/reports/${first.id}`, { action: 'remove' }, admin)).status, 200);
  assert.equal((await call('GET', `/api/proposals/${l.id}`)).status, 404);
  panel = (await call('GET', '/api/admin', null, admin)).body;
  assert.deepEqual(panel.reports.map(r => r.proposal), [k.id]);
  await call('POST', `/api/admin/reports/${panel.reports[0].id}`, { action: 'dismiss' }, admin);
  assert.equal((await call('GET', '/api/admin', null, admin)).body.reports.length, 0);
  assert.equal((await call('GET', `/api/proposals/${k.id}`)).status, 200);
});
