// Runs the app on Cloudflare Workers with a D1 database. Settings are in wrangler.toml.
import app from './src/app.js';
import mail from './src/mail.js';
import d1Store from './src/store-d1.js';

const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
const http = async (method, url, headers, body) => {
  const r = await fetch(url, { method, headers, body: body || undefined, signal: AbortSignal.timeout(10000) });
  return { status: r.status, text: await r.text() };
};

const context = env => ({
  store: d1Store(env.DB),
  page: async name => { const r = await env.ASSETS.fetch(`https://assets.local/${name}`); return r.ok ? r.text() : null; },
  file: async name => { const r = await env.ASSETS.fetch(`https://assets.local/${name}`); return r.ok ? r.arrayBuffer() : null; },
  sendMail: env.RESEND_API_KEY && env.MAIL_FROM ? mail.resend(http, env.RESEND_API_KEY, env.MAIL_FROM) : null,
  http,
  base64: s => btoa(s),
  random: n => hex(crypto.getRandomValues(new Uint8Array(n))),
  hash: async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))),
  config: app.readConfig(env),
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const out = await app.handle(context(env), {
      method: request.method, path: url.pathname, query: Object.fromEntries(url.searchParams), headers: Object.fromEntries(request.headers),
      origin: url.origin, ip: request.headers.get('cf-connecting-ip') || '', country: (request.cf && request.cf.country) || '',
      text: async () => {
        if (Number(request.headers.get('content-length')) > 65536) throw new Error('too long');
        return request.text();
      },
    });
    return new Response(request.method === 'HEAD' ? null : out.body, { status: out.status, headers: out.headers });
  },
  async scheduled(event, env) { await app.cleanup(context(env)); },
};
