{
  const { el, t } = site;
  site.onLang(lang => {
    document.title = `${t('ideasTitle')} | ${site.config.name}`;
    document.getElementById('ideas').replaceChildren(...IDEAS[lang].map(([title, tip, list]) => el('section', {}, el('h2', { textContent: title }), el('p', { textContent: tip }),
      el('ul', {}, ...list.map(q => el('li', {}, el('a', { href: `/?q=${encodeURIComponent(q)}`, textContent: q })))))));
  });
}
