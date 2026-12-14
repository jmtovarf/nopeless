// Prints new suggestions as JSON, leaving out those already in a report in reviews/.
// Reads the live site when SITE_URL is set in .env, otherwise this computer's data/ folder. Changes nothing.
const fs = require('fs');
const path = require('path');
const https = require('https');
const root = path.join(__dirname, '..');
const read = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return ''; } };

const env = {};
read('.env').split('\n').forEach(line => { const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line); if (m) env[m[1]] = m[2].replace(/^"(.*)"$/, '$1'); });

const live = () => new Promise((resolve, reject) => {
  if (!/^https:\/\//.test(env.SITE_URL)) { reject(new Error('SITE_URL must start with https://')); return; }
  const url = `${env.SITE_URL.replace(/\/$/, '')}/api/admin/suggestions?status=new`;
  https.get(url, { timeout: 15000, headers: { Authorization: 'Bearer ' + encodeURIComponent(env.SITE_ADMIN_PASSWORD || '') } }, res => {
    let body = '';
    res.on('data', c => { body += c; });
    res.on('end', () => { if (res.statusCode === 200) resolve(JSON.parse(body)); else reject(new Error(`${env.SITE_URL} answered ${res.statusCode}`)); });
  }).on('timeout', function () { this.destroy(new Error('The site took too long to answer')); }).on('error', reject);
});
const local = async () => Object.values(JSON.parse(read('data/store.json') || '{}').suggestions || {}).filter(s => s.status === 'new');

(async () => {
  const dir = path.join(root, 'reviews');
  const seen = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => read(`reviews/${f}`)).join('\n') : '';
  const all = await (env.SITE_URL ? live() : local());
  console.log(JSON.stringify(all.filter(s => !seen.includes(s.id)), null, 2));
})().catch(e => { console.error(e.message); process.exit(1); });
