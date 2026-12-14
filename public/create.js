// The sender's form and the follow-up question builder.
{
  const { t, el, api } = site;
  const $ = id => document.getElementById(id);
  const val = name => document.querySelector(`input[name=${name}]:checked`).value;
  const occasions = () => OCCASIONS[site.lang];
  const clean = s => s.split('\n').map(x => x.replace(/\s+/g, ' ').trim());
  const lines = (id, n) => clean($(id).value).filter(Boolean).slice(0, n);

  // ---------- follow-up builder ----------
  // `only` is null or { id, option }: ask this only if step `id` was answered with `option`.
  const MAX = 10;
  let steps = [], edited = false, nextId = 1;
  const choices = s => s.type === 'choice' ? [...new Set(clean(s.options).filter(Boolean).map(x => x.slice(0, 80)))].slice(0, 8) : [];
  const make = ([ask, type, options]) => ({ id: nextId++, ask, type, options: (options || []).join('\n'), other: false, only: null });
  // Earlier steps this one may depend on. A condition that no longer fits is broken until the sender picks again.
  const parents = s => steps.slice(0, steps.indexOf(s)).filter(x => x.type === 'choice');
  const broken = s => !!s.only && !parents(s).some(x => x.id === s.only.id && choices(x).includes(s.only.option));
  const readSteps = () => steps.map(s => ({
    ask: s.ask.trim(), type: s.type, options: choices(s), other: s.type === 'choice' && s.other,
    when: s.only && !broken(s) ? { step: steps.findIndex(x => x.id === s.only.id), option: s.only.option } : null,
  }));
  function setSteps(list) {
    steps = list.map(make);
    list.forEach((l, i) => { if (l[3]) steps[i].only = { id: steps[l[3][0]].id, option: list[l[3][0]][2][l[3][1]] }; });
    drawSteps();
  }

  function fillConditions() {
    steps.forEach(s => {
      const select = $(`only-${s.id}`);
      const groups = parents(s).map(x => el('optgroup', { label: x.ask || t('untitled') },
        ...choices(x).map(o => el('option', { value: `${x.id}|${o}`, textContent: t('onlyIf', { x: o }) }))));
      select.replaceChildren(el('option', { value: '', textContent: t('always') }), ...groups);
      if (broken(s)) select.append(el('option', { value: 'broken', textContent: t('gone'), disabled: true }));
      select.value = !s.only ? '' : broken(s) ? 'broken' : `${s.only.id}|${s.only.option}`;
      select.closest('li').classList.toggle('branch', !!s.only);
      select.closest('label').hidden = !groups.length && !s.only;
    });
  }

  function drawSteps() {
    $('steps').replaceChildren(...steps.map((s, i) => {
      const changed = () => { edited = true; fillConditions(); previewStep(s); };
      const redraw = focus => { edited = true; drawSteps(); preview(); if (focus && $(focus)) $(focus).focus(); };
      const field = (label, input) => el('label', { className: 'f' }, label, input);
      const ask = el('input', { type: 'text', id: `ask-${s.id}`, maxLength: 120, value: s.ask, placeholder: t('stepQHint'), oninput: () => { s.ask = ask.value; changed(); } });
      const type = el('select', { id: `type-${s.id}`, onchange: () => { s.type = type.value; redraw(type.id); previewStep(s); } },
        ...['choice', 'when', 'scale', 'text'].map(value => el('option', { value, textContent: t('types.' + value) })));
      type.value = s.type;
      const only = el('select', { id: `only-${s.id}`, onchange: () => {
        const cut = only.value.indexOf('|');
        s.only = cut < 0 ? null : { id: +only.value.slice(0, cut), option: only.value.slice(cut + 1) };
        changed();
      } });
      const parts = [field(t('stepQ'), ask), el('div', { className: 'row' }, field(t('stepType'), type), field(t('stepWhen'), only))];
      if (s.type === 'choice') {
        const options = el('textarea', { id: `options-${s.id}`, rows: Math.max(3, s.options.split('\n').length), value: s.options, oninput: () => {
          // Renaming an option keeps the questions that depend on it attached.
          const before = clean(s.options), after = clean(options.value);
          if (before.length === after.length) steps.forEach(x => {
            const at = x.only && x.only.id === s.id ? before.indexOf(x.only.option) : -1;
            if (at >= 0) x.only.option = after[at].slice(0, 80);
          });
          s.options = options.value;
          changed();
        } });
        const other = el('input', { type: 'checkbox', id: `other-${s.id}`, checked: s.other, onchange: () => { s.other = other.checked; changed(); } });
        parts.push(field(t('stepOptions'), options), el('label', { className: 'check' }, other, t('stepOther')));
      }
      const tool = (key, onclick, disabled) => {
        const b = el('button', { type: 'button', className: 'quiet', textContent: t(key), onclick, disabled: !!disabled });
        b.setAttribute('aria-label', t('toolFor', { x: t(key), n: i + 1 }));
        return b;
      };
      const move = d => { steps.splice(i, 1); steps.splice(i + d, 0, s); redraw(ask.id); };
      parts.push(el('div', { className: 'tools' },
        tool('preview', () => { previewStep(s); $('preview').scrollIntoView({ block: 'nearest' }); }),
        tool('up', () => move(-1), i === 0), tool('down', () => move(1), i === steps.length - 1),
        tool('remove', () => { steps.splice(i, 1); redraw(); })));
      return el('li', {}, ...parts);
    }));
    $('adds').replaceChildren(...ADDS[site.lang].map(a => el('button', { type: 'button', className: 'add', textContent: `+ ${a ? a[0] : t('blank')}`, disabled: steps.length >= MAX, onclick: () => {
      const s = make(a || ['', 'choice']);
      steps.push(s); edited = true; drawSteps(); previewStep(s); $(`ask-${s.id}`).focus();
    } })));
    $('suggest').hidden = !edited || !occasions()[val('occasion')][3].length;
    fillConditions();
  }

  // ---------- form ----------
  const read = () => ({
    lang: site.lang, occasion: val('occasion'),
    from: $('from').value.trim(), to: $('to').value.trim(), email: $('email').value.trim(),
    question: $('question').value.trim(), message: $('message').value.trim(),
    style: val('style'), theme: val('theme'), shape: val('shape'), secret: $('secret').value.trim(), plus: $('plusAnyway').checked, rounds: +$('rounds').value, offers: lines('offers', 5), steps: readSteps(),
  });
  function preview(startStep) {
    const p = read();
    $('offersBox').hidden = p.style !== 'deal';
    $('roundsBox').hidden = p.style === 'deal';
    drawPrice(p);
    $('roundsOut').textContent = p.rounds === 1 ? t('round1') : t('roundN', { n: p.rounds });
    mountScene($('preview'), Object.assign(p, { plus: isPlus(p), from: p.from || 'Alex', to: p.to || 'Sam', question: p.question || t('samplePlaceholder') }), { preview: true, startStep, onAnswer: async a => a.value === 'yes' && p.secret });
  }
  const isPlus = p => !!site.config.plus && (p.plus || !!p.secret || CHARACTERS.find(c => c.key === p.shape).plus);
  // Says what the letter costs before anyone presses the button.
  function drawPrice(p) {
    const plus = isPlus(p);
    document.querySelectorAll('.tag.plus').forEach(e => { e.hidden = !site.config.plus; });
    $('price').hidden = !site.config.plus;
    $('go').textContent = t(plus ? 'goPay' : 'go');
    if (!site.config.plus) return;
    $('priceLine').textContent = plus ? t('pricePlus', { x: site.price() }) : t('priceFree');
    $('priceMore').textContent = plus ? t('priceNext') : t('priceMore', { x: site.price() });
    $('anyway').hidden = plus && !p.plus;
  }
  const previewStep = s => preview(steps.indexOf(s));

  // Fills in the suggested words. Anything the sender already changed stays.
  const typed = { question: false, message: false, secret: false, offers: false };
  function suggest(force) {
    const o = occasions()[val('occasion')];
    if (force || !typed.question) { $('question').value = o[1]; typed.question = false; }
    if (force || !typed.message) { $('message').value = o[2]; typed.message = false; }
    if (!typed.offers) $('offers').value = t('offersText');
    if (!edited) setSteps(o[3]); else drawSteps();
  }

  const THEMES = { lagoon: ['#1f6f78', '#14505a', '#ff8fa3'], cherry: ['#d9233c', '#b01631', '#ffb3c7'], butter: ['#ffc93c', '#f5a623', '#e8334a'], night: ['#1c2457', '#10163a', '#ff7567'], sky: ['#93d3f7', '#56b06b', '#f2465f'] };
  const radio = (name, value, on, inner, cls) => `<label class="${cls || ''}"><input type="radio" name="${name}" value="${value}" id="${name}-${value}" ${on ? 'checked' : ''}>${inner}</label>`;
  function drawChoices() {
    const keep = (name, first) => { const c = document.querySelector(`input[name=${name}]:checked`); return c ? c.value : first; };
    const occasion = keep('occasion', 'girlfriend'), style = keep('style', 'sure'), theme = keep('theme', 'lagoon'), shape = keep('shape', 'heart');
    $('occasions').innerHTML = Object.keys(occasions()).map(k => radio('occasion', k, k === occasion, occasions()[k][0])).join('');
    $('styles').innerHTML = Object.keys(STRINGS.en.styles).map(k => radio('style', k, k === style, `<b>${t(`styles.${k}.0`)}</b><small>${t(`styles.${k}.1`)}</small>`)).join('');
    $('cast').innerHTML = CHARACTERS.map(c => radio('shape', c.key, c.key === shape, `${character(c.key, 'hopeful')}<span>${t('shapes.' + c.key)}</span>${c.plus && site.config.plus ? `<span class="tag">${t('plus')}</span>` : ''}`)).join('');
    $('themes').innerHTML = Object.keys(THEMES).map(k => radio('theme', k, k === theme, `<i style="--a:${THEMES[k][0]};--b:${THEMES[k][1]}"><svg viewBox="0 0 200 190"><path fill="${THEMES[k][2]}" d="M100 178C20 120 8 84 8 56C8 26 32 8 56 8C78 8 93 20 100 36C107 20 122 8 144 8C168 8 192 26 192 56C192 84 180 120 100 178Z"/></svg></i>${t('themes.' + k)}`, 'theme')).join('');
  }
  function drawMine() {
    const mine = site.mine();
    $('mineBox').hidden = !mine.length;
    $('mine').replaceChildren(...mine.slice(0, 4).map(m => el('li', {}, el('a', { href: `/track/${m.id}#${m.key}`, textContent: `${m.to}: ${m.question}` }))));
  }

  $('steps').addEventListener('input', e => e.stopPropagation()); // the builder previews its own question
  $('suggest').onclick = () => { edited = false; setSteps(occasions()[val('occasion')][3]); preview(); };
  $('form').oninput = e => {
    if (e.target.id in typed) typed[e.target.id] = true;
    if (e.target.name === 'occasion') { suggest(true); if (!$('question').value) $('question').focus(); }
    if (e.target.id !== 'email') preview();
  };

  // A question picked on the ideas page.
  const idea = new URLSearchParams(location.search).get('q');
  let started = false;
  site.onLang(() => {
    drawChoices();
    if (!started && idea) {
      $('occasion-own').checked = true;
      $('question').value = idea.slice(0, 140);
      typed.question = true;
    }
    started = true;
    suggest(false);
    drawMine();
    $('secret').placeholder = t('secretHint');
    $('err').textContent = '';
    preview();
  });

  $('form').onsubmit = async e => {
    e.preventDefault();
    const p = read();
    const bad = steps.find(x => !x.ask.trim() || broken(x) || (x.type === 'choice' && choices(x).length < 2));
    const checks = [['question', p.question, 'question'], ['from', p.from, 'names'], ['to', p.to, 'names'], ['email', $('email').validity.valid && p.email, 'email'], ['offers', p.style !== 'deal' || p.offers.length, 'offers']];
    if (bad) {
      const [part, code] = !bad.ask.trim() ? ['ask', 'step_empty'] : broken(bad) ? ['only', 'step_condition'] : ['options', 'step_options'];
      checks.push([`${part}-${bad.id}`, false, code]);
    }
    const first = checks.find(c => !c[1]);
    $('err').textContent = first ? t('errors.' + first[2], { x: bad ? bad.ask : '' }) : '';
    if (first) return $(first[0]).focus();
    $('go').disabled = true;
    try {
      const d = await api('POST', '/proposals', p);
      site.setMine([{ id: d.id, key: d.key, to: p.to, question: p.question }, ...site.mine()]);
      location.href = `/track/${d.id}#${d.key}`;
    } catch (x) { $('err').textContent = x.message; $('go').disabled = false; }
  };
  window.onpageshow = () => { $('go').disabled = false; };
}
