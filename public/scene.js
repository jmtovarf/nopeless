// The question itself: the envelope, the five "No" styles, and the two endings.
// mountScene(el, proposal, { preview, onOpen, onAnswer }) is used by the real page and the live preview.
(function () {
  const ENVELOPE = `<svg viewBox="0 0 300 210" aria-hidden="true"><path d="M12 16H288V196H12Z" fill="#fff3e6"/><path d="M12 196L118 100H182L288 196Z" fill="#ffe0cf"/><path d="M12 196L120 98M288 196L180 98" stroke="#e9b9a6" stroke-width="2"/><path d="M12 16H288L162 122Q150 131 138 122Z" fill="#f2c9b6" transform="translate(0 5)"/><path d="M12 16H288L162 118Q150 127 138 118Z" fill="#fffaf3"/><g transform="translate(124 88) scale(.27)"><path d="${HEART}" fill="#a50d27" transform="translate(5 9)"/><path d="${HEART}" fill="#e8334a"/><path d="M28 54Q32 32 52 28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/></g></svg>`;

  // Tiny DOM helper. Text always goes in as text, never as markup.
  function h(tag, props, ...kids) {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids.filter(k => k !== null && k !== undefined && k !== ''));
    return el;
  }

  window.mountScene = function (root, p, opts) {
    const t = LETTER[p.lang] || LETTER.en;
    const fill = s => s.replace('{from}', p.from);
    const rounds = p.style === 'deal' ? p.offers.length : p.rounds;
    let nos = 0;
    let note = '';
    let replies = []; // follow-up answers, by step index
    root.className = 'scene';
    root.dataset.theme = p.theme;

    // Plus: their song stays on screen, and keeps playing, from one step to the next.
    const music = p.song && window.songPlayer ? h('div', { className: 'music' }) : null;
    if (music) {
      const play = h('button', { type: 'button', className: 'play', textContent: '♪ ' + t.play, onclick: () => {
        const player = songPlayer(p.song);
        const frame = h('iframe', { src: player.src, title: t.play, loading: 'lazy' });
        frame.height = player.height;
        frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
        // Closing removes the player, which also stops the song.
        const close = h('button', { type: 'button', className: 'close', textContent: '×', onclick: () => { music.classList.remove('on'); music.replaceChildren(play); play.focus(); } });
        close.setAttribute('aria-label', t.stop);
        music.classList.add('on');
        music.replaceChildren(frame, close);
        close.focus();
      } });
      music.append(play);
    }
    const stage = (horizon, ...kids) => {
      root.style.setProperty('--horizon', horizon);
      const s = h('div', { className: 'stage' }, ...kids);
      root.replaceChildren(s, ...(music ? [music] : []));
      return s;
    };
    const pic = mood => h('div', { className: 'pic', innerHTML: character(p.shape, mood) });
    const mood = () => nos === 0 ? 'hopeful' : ['worried', 'pleading', 'crying'][Math.min(2, Math.floor((nos - 1) / Math.max(1, rounds) * 3))];
    const button = (label, cls, onclick) => h('button', { type: 'button', className: cls, textContent: label, onclick });
    const options = (legend, name, items) => h('fieldset', { className: 'opts' }, h('legend', { textContent: legend }),
      ...items.map(i => h('label', {}, h('input', { type: 'radio', name, value: i }), i)));
    const focusTitle = () => { if (!opts.preview) { const t = root.querySelector('h1'); if (t) { t.tabIndex = -1; t.style.outline = 'none'; t.focus(); } } };

    function envelope() {
      const open = h('button', { type: 'button', className: 'envelope', innerHTML: ENVELOPE, onclick: () => { opts.onOpen(); ask(); } });
      open.setAttribute('aria-label', t.open);
      stage(58, h('div', { className: 'words' }, open, h('h1', { textContent: t.forName(p.to) }),
        h('p', { textContent: t.tap(p.from) })));
    }

    function ask() {
      const played = nos > 0;
      const left = nos < rounds;
      if (nos > rounds) return decline();
      const yes = button(played && p.style === 'deal' ? t.dealYes : t.yes, 'main yes', celebrate);
      const grow = p.style === 'paperwork' ? 0 : Math.min(nos, 5);
      yes.style.fontSize = 20 + grow * 3 + 'px';
      yes.style.padding = `${12 + grow * 2}px ${32 + grow * 5}px`;
      const serious = played ? button(t.serious, 'link', decline) : null;
      const no = button(t.no, 'no', () => { nos++; ask(); focusTitle(); });
      const words = h('div', { className: 'words' });

      if (!played) {
        words.append(h('h1', { textContent: p.question }));
        if (p.message) words.append(h('p', { textContent: p.message }));
        words.append(h('div', { className: 'picks' }, yes, no));
      } else if (p.style === 'sure') {
        const [line, label] = t.sure[nos - 1];
        no.textContent = label;
        words.append(h('h1', { textContent: fill(line) }), h('p', { textContent: p.question }), h('div', { className: 'picks' }, yes, no));
      } else if (p.style === 'deal') {
        no.textContent = left ? t.dealMore : t.dealNo;
        words.append(h('h1', { textContent: t.dealTitle }),
          h('ul', { className: 'terms' }, ...p.offers.slice(0, nos).map(o => h('li', { textContent: o }))),
          h('p', { textContent: p.question }), h('div', { className: 'picks' }, yes, no));
      } else if (p.style === 'paperwork') {
        const [line, items, label] = t.paper[nos - 1];
        const next = button(label, 'main', () => { nos++; ask(); });
        next.disabled = true;
        const sheet = h('div', { className: 'form' }, h('b', { textContent: t.formTitle(nos, p.from) }), options(line, 'why', items), h('div', { className: 'picks' }, next));
        sheet.onchange = () => { next.disabled = false; };
        yes.textContent = t.skipPaper;
        words.append(h('h1', { textContent: p.question }), sheet, yes);
      }
      if (p.style === 'hold') {
        if (played) {
          words.append(h('h1', { textContent: t.hold[nos - 1] }), h('p', { textContent: p.question }), h('div', { className: 'picks' }, yes, no));
        }
        holdToSayNo(no, words);
      }
      if (serious) words.append(serious);
      stage(40, pic(mood()), words);
      if (p.style === 'runaway') runaway(no, yes, words);
    }

    // No only counts after a long press, and each round takes longer. Works with a finger, a mouse or the space bar.
    function holdToSayNo(no, words) {
      const line = h('p', { textContent: t.holdHint });
      line.setAttribute('aria-live', 'polite');
      words.insertBefore(line, words.querySelector('.picks'));
      const ms = 1200 + nos * 700;
      let timer = 0, slips = 0;
      no.textContent = t.holdNo;
      no.classList.add('hold');
      no.style.setProperty('--ms', ms + 'ms');
      const press = e => {
        if (timer || (e.key && e.key !== ' ' && e.key !== 'Enter')) return;
        if (e.key) e.preventDefault();
        no.classList.add('holding');
        timer = setTimeout(() => { nos++; ask(); focusTitle(); }, ms);
      };
      const release = () => {
        if (!timer) return;
        clearTimeout(timer);
        timer = 0;
        no.classList.remove('holding');
        line.textContent = t.holdSlip[slips++ % t.holdSlip.length];
      };
      no.onclick = null;
      no.onpointerdown = press; no.onpointerup = no.onpointerleave = no.onpointercancel = release;
      no.onkeydown = press; no.onkeyup = no.onblur = release;
      no.oncontextmenu = e => e.preventDefault();
    }

    // The button dodges until it is tired, then it can be pressed like any other.
    function runaway(no, yes, words) {
      const line = h('p', { textContent: t.runStart });
      line.setAttribute('aria-live', 'polite');
      words.insertBefore(line, words.querySelector('.picks'));
      let last = 0;
      const dodge = () => {
        if (nos >= rounds) return;
        if (Date.now() - last < 220) return; // one tap fires several events
        last = Date.now();
        if (nos === 0) words.append(button(t.serious, 'link', decline));
        nos++;
        root.querySelector('.pic').replaceWith(pic(mood()));
        if (nos >= rounds) {
          line.textContent = t.runEnd;
          no.textContent = t.tired;
          no.classList.remove('run');
          no.style.left = no.style.top = '';
          yes.after(no);
          return;
        }
        line.textContent = t.run[nos - 1];
        const box = root.getBoundingClientRect();
        const scale = box.width / root.offsetWidth || 1;
        const w = no.offsetWidth, tall = no.offsetHeight;
        const r = el => { const q = el.getBoundingClientRect(); return { x: (q.left - box.left) / scale, y: (q.top - box.top) / scale, w: q.width / scale, h: q.height / scale }; };
        const from = r(no);
        const avoid = [yes, ...root.querySelectorAll('.words h1, .words p, .words .link')].map(r);
        let spot = { x: 16, y: 16 };
        for (let i = 0; i < 80; i++) {
          const x = 16 + Math.random() * (root.offsetWidth - w - 32), y = 16 + Math.random() * (root.offsetHeight - tall - 32);
          if (Math.hypot(x - from.x, y - from.y) < 110) continue;
          if (avoid.some(b => x < b.x + b.w + 14 && x + w + 14 > b.x && y < b.y + b.h + 14 && y + tall + 14 > b.y)) continue;
          spot = { x, y };
          break;
        }
        if (!no.classList.contains('run')) {
          no.style.left = from.x + 'px'; no.style.top = from.y + 'px';
          no.classList.add('run'); root.append(no); no.offsetWidth;
        }
        no.style.left = spot.x + 'px'; no.style.top = spot.y + 'px';
      };
      no.onpointerenter = e => { if (e.pointerType === 'mouse') dodge(); };
      no.onclick = () => { if (nos >= rounds && Date.now() - last > 350) decline(); else dodge(); };
    }

    function ending(face, title, body, kids, answers, back) {
      const field = h('textarea', { rows: 2, maxLength: 400, value: note, placeholder: t.noteFor(p.from), oninput: () => { note = field.value; } });
      field.setAttribute('aria-label', t.noteLabel(p.from));
      const error = h('p', { className: 'error' });
      error.setAttribute('role', 'alert');
      const buttons = answers.map(([label, value, cls]) => button(label, cls, async () => {
        buttons.forEach(b => { b.disabled = true; });
        try {
          const r = await opts.onAnswer({ value, nos, note, answers: replies });
          done(value, r && typeof r === 'object' ? r.secret : r, r && r.certificate);
        } catch (e) {
          error.textContent = e.message;
          buttons.forEach(b => { b.disabled = false; });
        }
      }));
      stage(40, pic(face), h('div', { className: 'words' }, h('h1', { textContent: title }), h('p', { textContent: body }), ...kids, field, error,
        h('div', { className: 'picks' }, ...buttons), button(t.back, 'link', back)));
      focusTitle();
    }
    const backToQuestion = () => { nos = p.style === 'runaway' ? 0 : Math.min(nos, rounds); ask(); focusTitle(); };

    function celebrate() {
      const deals = p.style === 'deal' ? p.offers.slice(0, nos) : [];
      const kids = deals.length ? [h('p', { textContent: t.owes(p.from) }), h('ul', { className: 'terms' }, ...deals.map(d => h('li', { textContent: d })))] : [];
      const first = flow.next(p.steps, replies, 0);
      if (first < 0) {
        ending('party', t.saidYes, t.lastStep(p.from), kids, [[t.sendYes, 'yes', 'main']], backToQuestion);
      } else {
        stage(40, pic('party'), h('div', { className: 'words' }, h('h1', { textContent: t.saidYes }), h('p', { textContent: t.details }), ...kids,
          button(t.plan, 'main', () => step(first)), button(t.back, 'link', backToQuestion)));
        focusTitle();
      }
      rain();
    }

    // One follow-up at a time. Which one comes next depends on the answers so far.
    function step(i) {
      const s = p.steps[i];
      const was = replies[i] || {};
      const reply = a => {
        replies[i] = a;
        const n = flow.next(p.steps, replies, i + 1);
        if (n < 0) review(); else step(n);
      };
      let setup = () => {}; // runs once the question is on screen
      const words = h('div', { className: 'words' }, h('h1', { textContent: s.ask }));
      const labelled = (el, name) => { el.setAttribute('aria-label', name); return el; };
      const form = (...kids) => {
        const f = h('form', { className: 'reply', noValidate: true }, ...kids, h('button', { className: 'main', textContent: t.next }));
        words.append(f);
        return f;
      };
      if (s.type === 'choice') {
        words.append(h('div', { className: 'choices' }, ...s.options.map(o => button(o, was.v === o ? 'main' : '', () => reply({ v: o })))));
      }
      if (s.type === 'text' || s.other) {
        const own = was.v && !s.options.includes(was.v) ? was.v : '';
        const input = labelled(h('input', { type: 'text', maxLength: 200, value: own, placeholder: s.other ? t.ownIdea : t.type }), s.other ? t.ownLabel : s.ask);
        form(input).onsubmit = e => { e.preventDefault(); const v = input.value.replace(/\s+/g, ' ').trim(); if (v) reply({ v }); else input.focus(); };
      }
      if (s.type === 'scale') {
        const range = labelled(h('input', { type: 'range', min: 0, max: 100, value: was.v ? parseInt(was.v, 10) : 50 }), s.ask);
        const out = h('b', { className: 'score' }), line = h('p', {});
        const faces = ['crying', 'worried', 'hopeful', 'party'];
        let at = -1;
        range.oninput = () => {
          const n = Math.min(3, Math.floor(range.value / 26));
          out.textContent = range.value + '%';
          line.textContent = t.meter[n];
          if (n !== at && root.querySelector('.pic')) root.querySelector('.pic').replaceWith(pic(faces[n]));
          at = n;
        };
        form(out, range, line).onsubmit = e => { e.preventDefault(); reply({ v: range.value + '%' }); };
        setup = () => { at = -1; range.oninput(); };
      }
      if (s.type === 'when') {
        const d = new Date(), two = x => String(x).padStart(2, '0');
        const today = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
        const date = h('input', { type: 'date', min: today, value: was.date || '' });
        const time = h('input', { type: 'time', value: was.time || '' });
        const error = h('p', { className: 'error' });
        error.setAttribute('role', 'alert');
        form(h('label', {}, t.day, date), h('label', {}, t.time, time), error).onsubmit = e => {
          e.preventDefault();
          error.textContent = !date.value ? t.pickDay : date.value < today ? t.past : '';
          if (error.textContent) date.focus(); else reply({ date: date.value, time: time.value });
        };
      }
      words.append(h('div', { className: 'picks' },
        button(t.back, 'link', () => { const n = flow.previous(p.steps, replies, i - 1); if (n < 0) celebrate(); else step(n); }),
        button(t.decides(p.from), 'link', () => reply({ skip: true }))));
      stage(26, pic('hopeful'), words).classList.add('small');
      setup();
      focusTitle();
    }

    function review() {
      const rows = p.steps.map((s, i) => flow.visible(p.steps, replies, i) && replies[i] && h('button', { type: 'button', onclick: () => step(i) },
        h('span', { textContent: s.ask }), h('b', { textContent: flow.describe(replies[i], t.decides(p.from), p.lang) }))).filter(Boolean);
      ending('party', t.itsPlan, t.review(p.from), [h('div', { className: 'plan' }, ...rows)], [[t.sendYes, 'yes', 'main']],
        () => step(flow.previous(p.steps, replies, p.steps.length - 1)));
      root.style.setProperty('--horizon', 26);
      root.querySelector('.stage').classList.add('small'); // leaves room for the answers
    }

    function decline() {
      ending('calm', t.okay, t.noGames(p.from), [],
        [[t.isNo, 'no', 'main'], [t.talk, 'talk', '']], backToQuestion);
    }

    function done(value, secret, certificate) {
      const copy = t.done[value](p.from);
      const again = opts.preview ? button(t.again, '', () => { nos = 0; note = ''; replies = []; ask(); }) : p.plus ? null : h('a', { href: `/?lang=${p.lang}`, textContent: t.yourTurn }); // Plus letters end without our link
      stage(40, pic(value === 'yes' ? 'party' : 'calm'), h('div', { className: 'words' }, h('h1', { textContent: copy[0] }), h('p', { textContent: copy[1] }), secret ? h('blockquote', { className: 'secret' }, h('b', { textContent: t.secret(p.from) }), h('p', { textContent: secret })) : null,
        certificate && !opts.preview ? h('a', { className: 'certlink', href: `/p/${p.id}/certificate`, textContent: t.certificate }) : null, again));
      if (value === 'yes') rain();
      focusTitle();
    }

    function rain() {
      const colors = ['#ffd23f', '#ff8fab', '#fff6f1', '#7fd8ff'];
      root.append(h('div', { className: 'rain', innerHTML: Array.from({ length: 22 }, (_, i) =>
        `<svg viewBox="0 0 200 190" width="${16 + i % 4 * 8}" style="left:${(i * 37) % 100}%;animation-duration:${3 + i % 5 * .7}s;animation-delay:-${i * .4}s"><path d="${HEART}" fill="${colors[i % 4]}"/></svg>`).join('') }));
    }

    if (p.answer) done(p.answer, p.secret, p.certificate); else if (opts.startStep >= 0) {
      // Previewing one follow-up: pretend the answers that lead to it were given.
      for (let c = p.steps[opts.startStep].when; c; c = p.steps[c.step].when) replies[c.step] = { v: c.option };
      step(opts.startStep);
    } else if (opts.preview) ask(); else envelope();
  };
})();
