// Shared by every sender page: language, header and footer, API calls, remembered questions, ads.
// The server picks a language from the browser (then the country); a click on the switch is remembered.
(function () {
  const config = window.CONFIG;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const fromUrl = new URLSearchParams(location.search).get('lang');
  // These pages arrive written in one language, so a click on the switch loads the other version.
  const written = !!config.paths && !document.getElementById('form');
  let lang = [config.fixed || written ? config.lang : '', fromUrl, read('nopeless-lang'), config.lang].find(l => STRINGS[l]);

  const fill = (s, vars) => s.replace(/{(\w+)}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));
  const t = (key, vars) => fill(key.split('.').reduce((o, k) => (o || {})[k], STRINGS[lang]) || key, vars);
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  const header = document.querySelector('header'), footer = document.querySelector('footer');
  function chrome() {
    const home = /^\/(en|es)?$/.test(location.pathname);
    const link = (page, key) => el('a', { href: `/${lang}${page}`, textContent: t(key) });
    header.replaceChildren(el('a', { className: 'logo', href: `/${lang}`, textContent: config.name }),
      el('nav', {}, ...(home ? [] : [link('', 'ask')]), link('/ideas', 'ideas'), el('a', { href: '/inbox', textContent: t('inbox') }),
        el('button', { type: 'button', className: 'quiet', id: 'lang', lang: lang === 'es' ? 'en' : 'es', textContent: t('other'), onclick: () => setLang(lang === 'es' ? 'en' : 'es') })));
    if (footer) footer.replaceChildren(el('span', { textContent: t('tagline') }), regions(), link('/suggest', 'suggest'), link('/privacy', 'privacy'), ...(config.contact ? [el('a', { href: `mailto:${config.contact}`, textContent: config.contact })] : []));
  }
  // Where the app works: two flags and a line, in the footer and on the home page.
  function regions() {
    const flag = (c, name) => el('img', { src: `/static/flag-${c}.svg`, alt: name, width: 22, height: 15 });
    return el('span', { className: 'regions' }, flag('us', 'US'), flag('co', 'CO'), el('span', { textContent: t('regions') }));
  }
  const listeners = [];
  function apply() {
    document.documentElement.lang = lang;
    if (config.titles) document.title = config.titles[lang];
    chrome();
    const where = document.getElementById('where');
    if (where) where.replaceChildren(regions());
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    listeners.forEach(f => f(lang));
  }
  function setLang(l) {
    write('nopeless-lang', l);
    if (written) { location.href = config.paths[l]; return; }
    lang = l;
    if (config.paths) history.replaceState(null, '', config.paths[l]);
    else if (fromUrl) history.replaceState(null, '', location.pathname + location.hash);
    apply();
    document.getElementById('lang').focus();
  }

  async function api(method, path, body, key) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (key) headers['X-Key'] = key;
    let r, d;
    try { r = await fetch('/api' + path, { method, headers, body: body && JSON.stringify(body) }); d = await r.json(); } catch (e) { throw new Error(t('errors.network')); }
    if (!r.ok) throw Object.assign(new Error(t('errors.' + d.error, { x: d.detail })), { status: r.status });
    return d;
  }

  // Google ads, only on pages without personal data, and only once ADSENSE_CLIENT is set.
  function ads() {
    const spot = document.getElementById('ad');
    if (!config.ads || !spot) return;
    document.head.append(el('script', { async: true, crossOrigin: 'anonymous', src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.ads.client}` }));
    if (!config.ads.slot) return; // without a slot, Google's automatic ads decide
    const ins = el('ins', { className: 'adsbygoogle' });
    Object.assign(ins.dataset, { adClient: config.ads.client, adSlot: config.ads.slot, adFormat: 'auto', fullWidthResponsive: 'true' });
    spot.append(el('small', { textContent: t('ad') }), ins);
    spot.hidden = false;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  const money = (cents, currency) => currency === 'USD' ? `US$${(cents / 100).toFixed(2)}` : `$${Math.round(cents / 100).toLocaleString('es-CO')} ${currency}`;
  // "US$3.99 or $9.900 COP", in the order that suits the visitor's country.
  const price = () => [...new Set(config.plus.ways.map(w => money(w.amount, w.currency)))].join(t('or'));

  window.site = {
    money, price,
    t, el, api, config,
    get lang() { return lang; },
    get locale() { return lang === 'es' ? 'es-CO' : 'en-US'; },
    when: at => new Date(at).toLocaleString(site.locale, { dateStyle: 'medium', timeStyle: 'short' }),
    mine: () => read('nopeless') || [],
    setMine: list => write('nopeless', list.slice(0, 20)),
    // Runs now and again whenever the language changes.
    onLang(f) { listeners.push(f); f(lang); },
  };
  if (config.fixed) write('nopeless-lang', lang);
  apply();
  ads();
})();
