// Runs the app on your computer. No dependencies, works on Node 12+.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { handle, cleanup, readConfig } = require('./src/app.js');
const { resend } = require('./src/mail.js');
const fileStore = require('./src/store-file.js');

// Settings come from the environment, then from .env (see .env.example).
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split('\n').forEach(line => {
    const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1');
  });
}
const env = process.env;
const PORT = Number(env.PORT) || 4520;
const HOST = env.HOST || '127.0.0.1'; // 0.0.0.0 lets phones on the same Wi-Fi open a link

const call = (method, url, headers, body = '') => new Promise((resolve, reject) => {
  const r = https.request(url, { method, headers: Object.assign({ 'Content-Length': Buffer.byteLength(body) }, headers), timeout: 10000 }, res => {
    let text = '';
    res.on('data', c => { text += c; });
    res.on('end', () => resolve({ status: res.statusCode, text }));
  });
  r.on('timeout', () => r.destroy(new Error('timed out')));
  r.on('error', reject);
  r.end(body);
});

const ctx = {
  store: fileStore(env.DATA_DIR || path.join(__dirname, 'data')),
  page: async name => { const f = path.join(__dirname, 'public', name); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; },
  file: async name => { const f = path.join(__dirname, 'public', name); return fs.existsSync(f) ? fs.readFileSync(f) : null; },
  sendMail: env.RESEND_API_KEY && env.MAIL_FROM ? resend(call, env.RESEND_API_KEY, env.MAIL_FROM) : null,
  http: call,
  base64: s => Buffer.from(s).toString('base64'),
  random: n => crypto.randomBytes(n).toString('hex'),
  hash: async s => crypto.createHash('sha256').update(s).digest('hex'),
  config: Object.assign(readConfig(env), { limits: HOST !== '127.0.0.1' }),
};

const bodyText = req => new Promise((resolve, reject) => {
  const parts = [];
  let size = 0;
  req.on('data', c => { size += c.length; if (size > 65536) { reject(new Error('too long')); req.resume(); } else parts.push(c); });
  req.on('error', reject);
  req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
});

// Pretend payments, to try the whole flow. Only ever on this computer.
if (env.PAYMENTS_TEST === '1' && HOST === '127.0.0.1') ctx.config.pay.test = { currency: 'USD', amount: Math.round((Number(env.PLUS_PRICE_USD) || 3.99) * 100) };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const out = await handle(ctx, {
    method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), headers: req.headers,
    origin: `http://${req.headers.host}`, ip: req.socket.remoteAddress, country: '', text: () => bodyText(req),
  });
  res.writeHead(out.status, out.headers);
  res.end(out.body);
}).listen(PORT, HOST, () => console.log(`${ctx.config.name} is running at http://localhost:${PORT}`));
cleanup(ctx);
