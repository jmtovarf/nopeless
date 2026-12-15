// The sender's private page: share the letter, then watch for the answer.
{
  const { t, el, api } = site;
  const $ = id => document.getElementById(id);
  const id = location.pathname.split('/')[2], query = new URLSearchParams(location.search);
  // Coming back from a payment page the key is missing from the address, so use the one this browser remembers.
  const key = location.hash.slice(1) || (site.mine().find(m => m.id === id) || {}).key || '';
  const link = `${location.origin}/p/${id}`;
  let p = null, gone = false, payNote = query.get('canceled') ? 'payCanceled' : query.get('pay') ? 'payWait' : '';

  function draw() {
    if (gone) { $('title').textContent = t('deleted'); return; }
    if (!p) return;
    const a = p.answer, v = a && a.value, to = p.to;
    $('face').innerHTML = character(p.shape, v === 'yes' ? 'party' : v ? 'calm' : p.openedAt ? 'pleading' : 'hopeful');
    $('title').textContent = p.unpaid ? t('payTitle', { to }) : t(v ? { yes: 'saidYes', no: 'saidNo', talk: 'wantsTalk' }[v] : p.openedAt ? 'opened' : 'linkReady', { to });
    $('sub').textContent = p.question;
    $('share').hidden = !!a || p.unpaid;
    $('pay').hidden = !p.unpaid;
    $('ways').hidden = p.review;
    $('payNote').textContent = p.review ? t('payReview') : payNote && t(payNote);
    $('danger').hidden = false;
    const rows = [];
    if (a) {
      if (v === 'yes') rows.push(a.nos > 1 ? t('tried', { n: a.nos }) : t(a.nos ? 'tried1' : 'straight'));
      if (v === 'no') rows.push(t('courage'));
      if (a.deals.length) rows.push(t('owe', { x: a.deals.join(', ') }));
      a.details.forEach(d => rows.push(`${d.ask} ${flow.describe(d, t('decide'), site.lang)}`));
      if (a.note) rows.push(`“${a.note}”`);
    }
    $('result').replaceChildren(...rows.map(x => el('p', { textContent: x })));
    $('result').hidden = !rows.length;
    $('certBox').hidden = !p.certificate;
    $('cert').href = `/p/${id}/certificate`;
    const mailed = a ? { sent: 'sMailed', failed: 'sFailed' }[p.mail] || 'sDemo' : 'sAnswer';
    $('steps').replaceChildren(...[[t('sCreated'), p.createdAt], ...(p.paidAt ? [[t('sPaid'), p.paidAt]] : []), ...p.invites.map(i => [t(i.demo ? 'sInvitedDemo' : 'sInvited', { x: i.to }), i.at]), [t('sOpened'), p.openedAt], [t(mailed, { x: p.email }), a && a.at]]
      .map(([text, at]) => el('li', { className: at ? 'on' : '', textContent: at ? `${text}, ${site.when(at)}` : text })));
    $('phone').placeholder = t('phoneHint');
    $('own').href = `mailto:?subject=${encodeURIComponent(t('mailSubject'))}&body=${encodeURIComponent(message())}`;
  }
  const message = () => t('chatMsg', { to: p.to, link });
  const note = text => { $('note').textContent = text; };

  $('link').value = link;
  $('link').onfocus = e => e.target.select();
  $('native').hidden = !navigator.share;
  $('native').onclick = () => navigator.share({ text: message() }).catch(() => {});
  $('local').hidden = !/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(link); } catch (e) { $('link').select(); document.execCommand('copy'); }
    $('copy').textContent = t('copied');
    setTimeout(() => { $('copy').textContent = t('copy'); }, 1600);
  };
  const panel = (button, box, field) => { $(button).onclick = () => {
    const open = $(box).hidden;
    [['wa', 'waBox'], ['em', 'emBox']].forEach(([b, x]) => { $(x).hidden = x !== box || !open; $(b).setAttribute('aria-expanded', x === box && open); });
    note('');
    if (open) $(field).focus();
  }; };
  panel('wa', 'waBox', 'phone');
  panel('em', 'emBox', 'their');
  // Opens the sender's own WhatsApp with the message written. They press send.
  $('waBox').onsubmit = e => {
    e.preventDefault();
    window.open(`https://wa.me/${$('phone').value.replace(/\D/g, '').replace(/^00/, '')}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
  };
  $('emBox').onsubmit = async e => {
    e.preventDefault();
    const email = $('their').value.trim();
    $('send').disabled = true;
    try {
      const r = await api('POST', `/proposals/${id}/invite`, { email }, key);
      $('their').value = '';
      note(t(r.status === 'sent' ? 'mailSent' : 'mailDemo', { x: email }));
      await load();
    } catch (x) { note(x.message); }
    $('send').disabled = false;
  };

  // ---------- paying ----------
  function drawWays() {
    if (!site.config.plus) return;
    $('ways').replaceChildren(...site.config.plus.ways.map(w => el('button', { type: 'button', className: 'btn', onclick: e => pay(w, e.currentTarget) },
      el('span', {}, el('b', { textContent: t(`payWays.${w.way}.0`) }), ' ', el('small', { textContent: t(`payWays.${w.way}.1`) })), el('span', { textContent: site.money(w.amount, w.currency) }))));
  }
  async function pay(w, button) {
    button.disabled = true;
    payNote = '';
    try {
      const r = await api('POST', `/proposals/${id}/pay`, { provider: w.way }, key);
      if (r.url) { location.href = r.url; return; }
      $('brebData').replaceChildren(...[['brebKey', r.key], ['brebName', r.holder], ['brebAmount', site.money(r.amount, 'COP')], ['brebRef', r.ref]].filter(x => x[1]).flatMap(([k, v]) => [el('dt', { textContent: t(k) }), el('dd', { textContent: v })]));
      $('breb').hidden = false;
      $('brebDone').onclick = async () => {
        try { await api('POST', `/proposals/${id}/paid`, { ref: r.ref }, key); $('breb').hidden = true; await load(); } catch (x) { $('payNote').textContent = x.message; }
      };
    } catch (x) { $('payNote').textContent = x.message; }
    button.disabled = false;
  }
  // Back from PayPal or Wompi: ask our server to check with them. It never takes this page's word for it.
  async function returned() {
    if (query.get('pay')) await api('POST', `/proposals/${id}/paid`, { ref: query.get('ref'), id: query.get('id') }, key).catch(() => {});
    if (location.search || !location.hash) history.replaceState(null, '', `${location.pathname}#${key}`);
  }

  const confirm = on => { $('del').hidden = on; $('sure').hidden = !on; $(on ? 'delNo' : 'del').focus(); };
  $('del').onclick = () => confirm(true);
  $('delNo').onclick = () => confirm(false);
  $('delYes').onclick = async () => {
    try {
      await api('DELETE', `/proposals/${id}`, null, key);
      site.setMine(site.mine().filter(m => m.id !== id));
      gone = true;
      ['share', 'danger', 'result', 'steps', 'keep', 'sub', 'pay'].forEach(x => { $(x).hidden = true; });
      $('face').innerHTML = character(p && p.shape, 'calm');
      draw();
    } catch (x) { note(x.message); }
  };

  async function load() {
    const next = await api('GET', `/proposals/${id}/track`, null, key);
    if (JSON.stringify(next) !== JSON.stringify(p)) { p = next; draw(); }
  }
  async function poll() {
    if (gone) return;
    try { await load(); } catch (x) {
      if (x.status >= 400 && x.status < 500) { $('title').textContent = x.message; return; }
    }
    if (!p || !p.answer || !p.mail) setTimeout(poll, document.hidden ? 15000 : 4000);
  }
  site.onLang(() => { drawWays(); draw(); });
  returned().then(poll);
}
