{
  const { el, t, api } = site;
  const box = document.getElementById('mails');
  let mails = null;
  function draw() {
    if (!mails) return;
    box.replaceChildren(...mails.map(m => el('article', {}, el('h2', { textContent: m.subject }), el('small', { textContent: t('mailTo', { x: m.to, at: site.when(m.at) }) }),
      el('pre', { textContent: m.text }), el('a', { href: m.link, textContent: m.button }))));
    if (!mails.length) box.append(el('p', { textContent: t('inboxEmpty') }));
  }
  async function load() {
    try {
      const items = site.mine().map(m => ({ id: m.id, key: m.key }));
      const next = items.length ? await api('POST', '/inbox', { items }) : [];
      if (JSON.stringify(next) !== JSON.stringify(mails)) { mails = next; draw(); }
    } catch (e) { /* try again on the next round */ }
    setTimeout(load, 4000);
  }
  site.onLang(() => { document.title = `${t('inbox')} | ${site.config.name}`; draw(); });
  load();
}
