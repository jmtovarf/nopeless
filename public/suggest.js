{
  const { t, el, api } = site;
  const $ = id => document.getElementById(id);
  let kind = 'question';
  site.onLang(() => {
    document.title = `${t('suggest')} | ${site.config.name}`;
    $('text').placeholder = t('suggestHint');
    $('kinds').replaceChildren(...Object.keys(STRINGS.en.kinds).map(k => el('label', {}, el('input', { type: 'radio', name: 'kind', value: k, checked: k === kind, onchange: () => { kind = k; } }), t('kinds.' + k))));
  });
  const show = sent => { $('form').hidden = sent; $('thanks').hidden = !sent; };
  $('more').onclick = () => { show(false); $('text').focus(); };
  $('form').onsubmit = async e => {
    e.preventDefault();
    $('send').disabled = true;
    $('err').textContent = '';
    try {
      await api('POST', '/suggestions', { kind, lang: site.lang, text: $('text').value, website: $('website').value });
      $('text').value = '';
      show(true);
      $('thanks').querySelector('h2').focus();
    } catch (x) { $('err').textContent = x.message; }
    $('send').disabled = false;
  };
}
