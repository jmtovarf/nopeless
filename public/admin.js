// Statistics for the owner. Only daily totals reach this page, never anyone's letters.
{
  const W = {
    en: { title: 'Statistics', pass: 'Admin password', enter: 'See statistics', out: 'Sign out', days: '{n} days', daily: 'Letters created per day', table: 'See as a table', funnel: 'From visit to Yes', occasions: 'What people ask', styles: 'Which No works best', setup: 'Setup',
      visits: 'Visits', created: 'Created', opened: 'Opened', answered: 'Answered', yes: 'Said yes', day: 'Day', style: 'No style', rate: 'Yes rate', share: 'of created letters', earnings: 'Earnings', letters: 'Letters', gross: 'Sales', fees: 'Fees', net: 'You keep', sold: 'Letters sold', way: 'Paid with', refunds: 'Refunded', perDay: 'Sales per day, {c}', noSales: 'No sales in this period.', feeNote: 'Fees for Wompi are estimated from its public rate. Taxes, withholding and currency conversion are not included, and neither is ad income, which Google reports in AdSense.', test: 'Pretend payments (not real money)', breb: 'Bre-B', reports: 'Reported letters', reportsSub: 'People who received these letters reported them. Removing deletes the letter for good; dismissing keeps it.', remove: 'Remove letter', removeSure: 'Delete this letter for good?', dismiss: 'Dismiss', reasons: { bothers: 'Bothers or scares them', spam: 'Spam or a scam', other: 'Something else' }, reportedBy: '{n} reports', letterBy: '{a} to {b}', secretW: 'Secret', reviews: 'Transfers to confirm', reviewsSub: 'Find each one in your bank app first. Confirming unlocks the letter and emails the link.', confirm: 'It arrived', reject: 'Not found', suggestions: 'Suggestions', states: { new: 'New', reviewed: 'Reviewed', planned: 'Planned', done: 'Done', declined: 'Declined' }, payOn: 'Payments on: {x}.', payOff: 'Payments are off, so Plus extras are free.', shareA: 'of answers', colors: 'Colors', colorsSub: 'Changes reach every page, letter and email as soon as you save.', presets: 'Ready-made for the site', presetNames: { lagoon: 'Lagoon', honey: 'Honey', blush: 'Blush', dusk: 'Dusk', coral: 'Coral' }, moods: 'Moods people can pick for a letter', saveColors: 'Save colors', resetColors: 'Back to the original colors', resetSure: 'Go back to the original colors everywhere?', saved: 'Saved.', hard: '{x}: “{a}” on “{b}” is too hard to read ({n} to 1, and it needs {m}).', site: 'Site', parts: { bg: 'Background', ink: 'Text', accent: 'Buttons', on: 'Button text', paper: 'Cards', deep: 'Card text', field: 'Background', ground: 'Ground', btn: 'Yes button', btnink: 'Yes text', heart: 'Heart', shade: 'Heart shadow', line: 'Outline' }, tCreated: 'Letters created', tOpened: 'Opened', tAnswered: 'Answered', tYes: 'Yes rate', nos: 'Avg. No tries',
      lead: '{y} of {a} answers were a yes in the last {n} days.', none: 'No answers yet in the last {n} days.', empty: 'Nothing yet.', nLetters: '{n} letters', letter: '1 letter', langs: 'Letters in English: {en}. In Spanish: {es}.',
      mailOn: 'Real emails are on. Sent: {s}. Failed: {f}.', mailOff: 'Real emails are off. Set RESEND_API_KEY and MAIL_FROM.', adsOn: 'Ads are on.', adsOff: 'Ads are off. Set ADSENSE_CLIENT.', urlOn: 'Public address is set.', urlOff: 'Set APP_URL so emailed links use your domain.', contactOn: 'Contact address is shown in the footer.', contactOff: 'Set CONTACT_EMAIL. Visitors need a way to reach you.', store: { file: 'Data is in a file on this computer.', d1: 'Data is in Cloudflare D1.' },
      admin_password: 'That password is not right.', admin_off: 'The panel is off. Set ADMIN_PASSWORD and restart.', too_many: 'Too many tries. Come back tomorrow.' },
    es: { title: 'Estadísticas', pass: 'Contraseña de administración', enter: 'Ver estadísticas', out: 'Salir', days: '{n} días', daily: 'Cartas creadas por día', table: 'Ver como tabla', funnel: 'De la visita al Sí', occasions: 'Qué pregunta la gente', styles: 'Cuál No funciona mejor', setup: 'Configuración',
      visits: 'Visitas', created: 'Creadas', opened: 'Abiertas', answered: 'Respondidas', yes: 'Dijeron sí', day: 'Día', style: 'Estilo de No', rate: 'Porcentaje de Sí', share: 'de las cartas creadas', earnings: 'Ganancias', letters: 'Cartas', gross: 'Ventas', fees: 'Comisiones', net: 'Te queda', sold: 'Cartas vendidas', way: 'Pagado con', refunds: 'Reembolsado', perDay: 'Ventas por día, {c}', noSales: 'No hubo ventas en este periodo.', feeNote: 'Las comisiones de Wompi se estiman con su tarifa pública. No incluye impuestos, retenciones ni cambio de moneda, ni los anuncios, que Google reporta en AdSense.', test: 'Pagos simulados (no es dinero real)', breb: 'Bre-B', reports: 'Cartas reportadas', reportsSub: 'Quienes recibieron estas cartas las reportaron. Quitar la borra para siempre; descartar la deja como está.', remove: 'Quitar carta', removeSure: '¿Borrar esta carta para siempre?', dismiss: 'Descartar', reasons: { bothers: 'Le molesta o le asusta', spam: 'Spam o estafa', other: 'Otra cosa' }, reportedBy: '{n} reportes', letterBy: '{a} para {b}', secretW: 'Secreto', reviews: 'Transferencias por confirmar', reviewsSub: 'Primero búscalas en la app de tu banco. Cuando confirmes, la carta se desbloquea y mandamos el enlace.', confirm: 'Sí llegó', reject: 'No aparece', suggestions: 'Sugerencias', states: { new: 'Nueva', reviewed: 'Revisada', planned: 'Planeada', done: 'Hecha', declined: 'Descartada' }, payOn: 'Pagos activos: {x}.', payOff: 'Los pagos están apagados, así que los extras Plus son gratis.', shareA: 'de las respuestas', colors: 'Colores', colorsSub: 'Los cambios llegan a todas las páginas, cartas y correos apenas guardes.', presets: 'Listos para el sitio', presetNames: { lagoon: 'Laguna', honey: 'Miel', blush: 'Rubor', dusk: 'Atardecer', coral: 'Coral' }, moods: 'Colores que la gente escoge para su carta', saveColors: 'Guardar colores', resetColors: 'Volver a los colores originales', resetSure: '¿Volver a los colores originales en todo el sitio?', saved: 'Guardado.', hard: '{x}: “{a}” sobre “{b}” no se lee bien ({n} a 1, y necesita {m}).', site: 'Sitio', parts: { bg: 'Fondo', ink: 'Texto', accent: 'Botones', on: 'Texto del botón', paper: 'Tarjetas', deep: 'Texto de tarjetas', field: 'Fondo', ground: 'Piso', btn: 'Botón de Sí', btnink: 'Texto del Sí', heart: 'Corazón', shade: 'Sombra del corazón', line: 'Contorno' }, tCreated: 'Cartas creadas', tOpened: 'Abiertas', tAnswered: 'Respondidas', tYes: 'Porcentaje de Sí', nos: 'Veces que le dan a No (prom.)',
      lead: '{y} de {a} respuestas fueron un sí en los últimos {n} días.', none: 'Aún no hay respuestas en los últimos {n} días.', empty: 'Todavía nada.', nLetters: '{n} cartas', letter: '1 carta', langs: 'Cartas en inglés: {en}. En español: {es}.',
      mailOn: 'Los correos reales están activos. Enviados: {s}. Fallidos: {f}.', mailOff: 'Los correos reales están apagados. Configura RESEND_API_KEY y MAIL_FROM.', adsOn: 'Los anuncios están activos.', adsOff: 'Los anuncios están apagados. Configura ADSENSE_CLIENT.', urlOn: 'La dirección pública está configurada.', urlOff: 'Configura APP_URL para que los correos usen tu dominio.', contactOn: 'El contacto aparece al pie de página.', contactOff: 'Configura CONTACT_EMAIL para que la gente pueda escribirte.', store: { file: 'Los datos están en un archivo de este computador.', d1: 'Los datos están en Cloudflare D1.' },
      admin_password: 'Esa contraseña no es correcta.', admin_off: 'El panel está apagado. Configura ADMIN_PASSWORD y reinicia.', too_many: 'Muchos intentos. Vuelve mañana.' },
  };
  const { el } = site;
  const $ = id => document.getElementById(id);
  const w = (k, v) => k.split('.').reduce((o, x) => o[x], W[site.lang]).replace(/{(\w+)}/g, (m, x) => v[x]);
  const pct = (a, b) => (b ? Math.round(a / b * 100) + '%' : '–');
  const num = n => n.toLocaleString(site.locale);
  let password = sessionStorage.getItem('nopeless-admin') || '', days = 30, data = null, error = '';

  async function load() {
    const r = await fetch(`/api/admin?days=${days}`, { headers: { Authorization: 'Bearer ' + encodeURIComponent(password) } }).catch(() => null);
    const d = r ? await r.json() : { error: 'network' };
    if (r && r.ok) { data = d; error = ''; sessionStorage.setItem('nopeless-admin', password); } else { data = null; error = d.error; password = ''; sessionStorage.removeItem('nopeless-admin'); }
    draw();
  }
  const bars = (rows, max) => rows.length ? rows.map(([label, n]) => el('div', { className: 'hbar' }, el('span', { textContent: label }), el('div', {}, Object.assign(el('i', {}), { style: `width:${max ? n / max * 100 : 0}%` })), el('b', { textContent: num(n) }))) : [el('p', { textContent: w('empty') })];
  const table = (head, rows) => [el('thead', {}, el('tr', {}, ...head.map(h => el('th', { textContent: h, scope: 'col' })))), el('tbody', {}, ...rows.map(r => el('tr', {}, ...r.map(c => el('td', { textContent: c })))))];

  // One column per day, with the exact value on hover.
  function columns(box, list, get, label, tickLabel, name) {
    const days = list.length;
    const peak = Math.max(1, ...list.map(get));
    const size = Math.pow(10, Math.floor(Math.log10(peak / 4 || 1)));
    const step = Math.max(1, [1, 2, 5, 10].map(m => m * size).find(s => peak / s <= 4));
    const top = Math.ceil(peak / step) * step;
    const tip = el('div', { className: 'tip', hidden: true });
    const cols = el('div', { className: 'cols' }, ...list.map((d, i) => {
      const c = el('div', { className: 'col' }, el('i', { style: `height:${get(d) / top * 100}%` }));
      c.onpointerenter = () => { tip.textContent = `${name(d)}: ${label(get(d))}`; tip.hidden = false; tip.style.left = `${Math.min(85, Math.max(15, (i + .5) / days * 100))}%`; };
      c.onpointerleave = () => { tip.hidden = true; };
      return c;
    }));
    cols.setAttribute('aria-hidden', 'true');
    const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
    box.replaceChildren(el('div', { className: 'plot' }, ...ticks.map(v => el('span', { className: 'tick', textContent: tickLabel(v), style: `bottom:${v / top * 100}%` })), cols, tip),
      el('div', { className: 'dates' }, ...[0, Math.floor((days - 1) / 2), days - 1].map(i => el('span', { textContent: name(list[i]) }))));
  }

  const send = async (path, body) => {
    const r = await fetch('/api/admin/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(password) }, body: JSON.stringify(body) }).catch(() => null);
    if (!r || !r.ok) alert(site.t('errors.server'));
    load();
  };

  // Currencies are never added together, and pretend payments never count as earnings.
  function drawMoney(list, name) {
    const real = data.sales.filter(s => s.provider !== 'test'), paid = real.filter(s => s.status === 'paid');
    const total = (rows, k) => rows.reduce((n, r) => n + r[k], 0);
    const currencies = ['USD', 'COP'].filter(c => real.some(s => s.currency === c));
    $('earned').replaceChildren(...(currencies.length ? currencies : []).flatMap(c => {
      const rows = paid.filter(s => s.currency === c);
      return [['net', site.money(total(rows, 'amount') - total(rows, 'fee'), c)], ['gross', site.money(total(rows, 'amount'), c)], ['fees', site.money(total(rows, 'fee'), c)], ['sold', num(total(rows, 'n'))]]
        .map(([k, v]) => el('div', {}, el('span', { textContent: k === 'sold' ? `${w(k)}, ${c}` : w(k) }), el('b', { textContent: v })));
    }));
    if (!currencies.length) $('earned').append(el('p', { textContent: w('noSales') }));
    $('earnCharts').replaceChildren(...currencies.map(c => {
      const box = el('div', { className: 'chart' }), short = v => c === 'USD' ? `$${num(v)}` : `$${v.toLocaleString(site.locale, { notation: 'compact' })}`;
      columns(box, list, d => total(paid.filter(s => s.currency === c && s.day === d), 'amount') / 100, v => site.money(v * 100, c), short, name);
      return el('section', {}, el('b', { textContent: w('perDay', { c }) }), box);
    }));
    const groups = [...new Set(data.sales.map(s => `${s.provider}|${s.currency}`))].map(k => data.sales.filter(s => `${s.provider}|${s.currency}` === k));
    $('sales').hidden = !groups.length;
    $('sales').replaceChildren(...table(['way', 'sold', 'gross', 'fees', 'net', 'refunds'].map(k => w(k)), groups.map(g => {
      const ok = g.filter(s => s.status === 'paid'), c = g[0].currency, p = g[0].provider;
      return [p === 'test' || p === 'breb' ? w(p) : p === 'paypal' ? 'PayPal' : 'Wompi', num(total(ok, 'n')), site.money(total(ok, 'amount'), c), site.money(total(ok, 'fee'), c), site.money(total(ok, 'amount') - total(ok, 'fee'), c), site.money(total(g.filter(s => s.status === 'refunded'), 'amount'), c)];
    })));
    // One row per reported letter, with every reason given for it.
    const byLetter = {};
    data.reports.forEach(r => { (byLetter[r.proposal] = byLetter[r.proposal] || []).push(r); });
    $('reportBox').hidden = !data.reports.length;
    $('reports').replaceChildren(...Object.values(byLetter).map(list => {
      const l = list[0].letter, first = list[0];
      const lines = [l.question, l.message, l.secret && `${w('secretW')}: ${l.secret}`, ...l.offers, ...l.steps].filter(Boolean);
      return el('li', {},
        el('div', { className: 'what' }, el('b', { textContent: w('letterBy', { a: l.from, b: l.to }) }), ...lines.map(x => el('p', { textContent: x })),
          el('small', { textContent: `${site.when(l.createdAt)}${l.answer ? ' · ' + w('answered') : ''}` })),
        el('div', { className: 'why' }, el('b', { textContent: list.length > 1 ? w('reportedBy', { n: list.length }) : w('reasons.' + first.reason) }),
          ...list.map(r => el('p', { textContent: `${list.length > 1 ? w('reasons.' + r.reason) + (r.note ? ': ' : '') : ''}${r.note ? '“' + r.note + '”' : ''}` })).filter(p => p.textContent),
          el('small', { textContent: site.when(list[list.length - 1].createdAt) })),
        el('span', { className: 'tools' },
          el('button', { type: 'button', className: 'quiet', textContent: w('remove'), onclick: () => { if (confirm(w('removeSure'))) send(`reports/${first.id}`, { action: 'remove' }); } }),
          el('button', { type: 'button', className: 'quiet', textContent: w('dismiss'), onclick: () => send(`reports/${first.id}`, { action: 'dismiss' }) })));
    }));
    $('reviewBox').hidden = !data.reviews.length;
    $('reviews').replaceChildren(...data.reviews.map(r => el('li', {}, el('b', { textContent: r.ref }), el('span', { textContent: `${site.money(r.amount, r.currency)}, ${site.when(r.createdAt)}` }),
      el('span', { className: 'tools' }, el('button', { type: 'button', className: 'quiet', textContent: w('confirm'), onclick: () => send(`payments/${r.ref}`, { action: 'confirm' }) }), el('button', { type: 'button', className: 'quiet', textContent: w('reject'), onclick: () => send(`payments/${r.ref}`, { action: 'reject' }) })))));
    $('suggestions').replaceChildren(...data.suggestions.slice(0, 50).map(s => {
      const pick = el('select', { onchange: () => send(`suggestions/${s.id}`, { status: pick.value }) }, ...Object.keys(W.en.states).map(k => el('option', { value: k, textContent: w('states.' + k), selected: k === s.status })));
      pick.setAttribute('aria-label', s.text);
      return el('li', {}, el('p', {}, el('b', { textContent: site.t('kinds.' + s.kind) + ': ' }), s.text), el('small', { textContent: site.when(s.createdAt) }), pick);
    }));
    if (!data.suggestions.length) $('suggestions').append(el('li', { textContent: w('empty') }));
  }

  // ---------- colors ----------
  // `edit` is the version on screen; nothing changes for visitors until it is saved.
  let edit = null;
  const problem = () => {
    const check = (kind, name, c) => { const p = palettes.weak(kind, c); return p && w('hard', { x: name, a: w('parts.' + p[0]), b: w('parts.' + p[1]), n: palettes.contrast(c[p[0]], c[p[1]]).toFixed(1), m: p[2] }); };
    return check('site', w('site'), edit.site) || Object.keys(edit.letters).map(k => check('letter', site.t('themes.' + k), edit.letters[k])).find(Boolean) || '';
  };
  function paint() {
    let sheet = $('colorPreview');
    if (!sheet) document.head.append(sheet = el('style', { id: 'colorPreview' }));
    sheet.textContent = palettes.css(edit);
    $('colorErr').textContent = problem();
    $('saveColors').disabled = !!problem();
  }
  const pickers = colors => Object.keys(colors).map(k => {
    const input = el('input', { type: 'color', value: colors[k], oninput: () => { colors[k] = input.value; paint(); } });
    return el('label', {}, w('parts.' + k), input);
  });
  function drawColors() {
    const open = [...$('moodColors').children].map(d => d.open);
    $('presets').replaceChildren(...Object.keys(palettes.SITE).map(k => el('button', { type: 'button', className: 'add', onclick: () => { Object.assign(edit.site, palettes.SITE[k]); drawColors(); } },
      ...['bg', 'accent', 'paper'].map(c => el('i', { style: `background:${palettes.SITE[k][c]}` })), w('presetNames.' + k))));
    $('siteColors').replaceChildren(...pickers(edit.site));
    $('moodColors').replaceChildren(...Object.keys(edit.letters).map((k, i) => {
      const scene = el('div', { className: 'scene' }), box = el('details', { open: !!open[i] }, el('summary', { textContent: site.t('themes.' + k) }), el('div', { className: 'palette' }, ...pickers(edit.letters[k]), scene));
      const show = () => { if (box.open && !scene.firstChild) mountScene(scene, { lang: site.lang, from: 'Alex', to: 'Sam', question: OCCASIONS[site.lang].date[3][0], message: '', style: 'sure', rounds: 1, offers: [], steps: [], theme: k, shape: 'heart', plus: true }, { preview: true, onAnswer: async () => {} }); };
      box.ontoggle = show;
      return box;
    }));
    paint();
  }
  async function saveColors(body) {
    const r = await fetch('/api/admin/colors', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(password) }, body: JSON.stringify(body) }).catch(() => null);
    if (r && r.ok) { edit = null; await load(); $('colorErr').textContent = w('saved'); } else $('colorErr').textContent = site.t('errors.server');
  }
  $('colorform').onsubmit = e => { e.preventDefault(); if (!problem()) saveColors(edit); };
  $('resetColors').onclick = () => { if (confirm(w('resetSure'))) saveColors({ reset: true }); };

  function draw() {
    document.title = `${w('title')} | ${site.config.name}`;
    document.querySelectorAll('[data-a]').forEach(e => { e.textContent = w(e.dataset.a); });
    $('login').hidden = !!data;
    $('panel').hidden = !data;
    $('err').textContent = !error ? '' : W.en[error] ? w(error) : site.t('errors.' + error);
    if (!data) return;
    $('range').replaceChildren(...[7, 30, 90].map(n => el('label', {}, el('input', { type: 'radio', name: 'days', value: n, checked: n === days, onchange: () => { days = n; load(); } }), w('days', { n }))));

    const sum = {}, perDay = {};
    data.counts.forEach(c => { sum[c.name] = (sum[c.name] || 0) + c.n; (perDay[c.day] = perDay[c.day] || {})[c.name] = c.n; });
    const g = k => sum[k] || 0;
    const answered = g('yes') + g('no') + g('talk');
    $('lead').textContent = answered ? w('lead', { y: num(g('yes')), a: num(answered), n: days }) : w('none', { n: days });
    $('tiles').replaceChildren(...[['tCreated', num(g('created')), ''], ['tOpened', pct(g('opened'), g('created')), w('share')], ['tAnswered', pct(answered, g('created')), w('share')], ['tYes', pct(g('yes'), answered), w('shareA')], ['nos', answered ? (g('nos') / answered).toLocaleString(site.locale, { maximumFractionDigits: 1 }) : '–', '']]
      .map(([k, v, s]) => el('div', {}, el('span', { textContent: w(k) }), el('b', { textContent: v }), el('small', { textContent: s }))));

    // One column per day, oldest first.
    const list = Array.from({ length: days }, (_, i) => { const d = new Date(data.today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - days + 1 + i); return d.toISOString().slice(0, 10); });
    const name = d => new Date(d + 'T00:00:00Z').toLocaleDateString(site.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const at = (d, k) => (perDay[d] || {})[k] || 0;
    columns($('daily'), list, d => at(d, 'created'), n => n === 1 ? w('letter') : w('nLetters', { n: num(n) }), num, name);
    drawMoney(list, name);
    if (!edit) edit = palettes.complete(data.colors);
    drawColors();
    const full = d => at(d, 'yes') + at(d, 'no') + at(d, 'talk');
    $('dailyTable').replaceChildren(...table(['day', 'visits', 'created', 'opened', 'answered', 'yes'].map(k => w(k)), list.slice().reverse().filter(d => perDay[d]).map(d => [name(d), num(at(d, 'visits')), num(at(d, 'created')), num(at(d, 'opened')), num(full(d)), num(at(d, 'yes'))])));

    const stages = [['visits', g('visits')], ['created', g('created')], ['opened', g('opened')], ['answered', answered], ['yes', g('yes')]];
    const most = Math.max(...stages.map(s => s[1]));
    $('funnel').replaceChildren(...bars(stages.map(([k, n]) => [w(k), n]), most));
    const group = prefix => Object.keys(sum).filter(k => k.startsWith(prefix)).map(k => [k.slice(prefix.length), sum[k]]).sort((a, b) => b[1] - a[1]);
    const asked = group('created.occasion.');
    $('occasions').replaceChildren(...bars(asked.map(([k, n]) => [(OCCASIONS[site.lang][k] || [k])[0], n]), asked.length && asked[0][1]));
    $('styles').replaceChildren(...table(['style', 'created', 'answered', 'yes', 'rate'].map(k => w(k)), group('created.style.').map(([k, n]) => {
      const a = g('answered.style.' + k), y = g('yes.style.' + k);
      return [site.t(`styles.${k}.0`), num(n), num(a), num(y), pct(y, a)];
    })));
    const s = data.setup;
    $('setup').replaceChildren(...[[s.mail, s.mail ? w('mailOn', { s: num(g('mail.sent')), f: num(g('mail.failed')) }) : w('mailOff')], [!!s.pay.length, s.pay.length ? w('payOn', { x: s.pay.join(', ') }) : w('payOff')], [s.ads, w(s.ads ? 'adsOn' : 'adsOff')], [s.url, w(s.url ? 'urlOn' : 'urlOff')], [s.contact, w(s.contact ? 'contactOn' : 'contactOff')], [true, w('store.' + s.storage)], [true, w('langs', { en: num(g('created.lang.en')), es: num(g('created.lang.es')) })]]
      .map(([on, text]) => el('li', { className: on ? 'on' : '', textContent: text })));
  }
  $('login').onsubmit = e => { e.preventDefault(); password = $('pass').value; $('pass').value = ''; load(); };
  $('out').onclick = () => { sessionStorage.removeItem('nopeless-admin'); password = ''; data = null; error = ''; draw(); };
  site.onLang(draw);
  if (password) load();
}
