// The characters that ask the question. Each is one body shape plus a few extras; every one shares the same faces and arms.
// All are drawn in a 200 x 180 box with the eyes at (70, 76) and (130, 76), so a new one only needs `body`.
(function () {
  const HEART = 'M100 178C20 120 8 84 8 56C8 26 32 8 56 8C78 8 93 20 100 36C107 20 122 8 144 8C168 8 192 26 192 56C192 84 180 120 100 178Z';
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const star = () => {
    const at = (i, r) => { const a = Math.PI * (i / 5 - .5); return [100 + r * Math.cos(a), 98 + r * Math.sin(a)]; };
    const p = Array.from({ length: 10 }, (_, i) => at(i, i % 2 ? 66 : 100));
    const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t].map(n => n.toFixed(1)).join(' ');
    // Each corner is rounded with a curve through the points around it.
    return p.map((c, i) => `${i ? 'L' : 'M'}${mid(p[(i + 9) % 10], c, .68)}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${mid(c, p[(i + 1) % 10], .32)}`).join('') + 'Z';
  };
  const petals = Array.from({ length: 8 }, (_, i) => circle(100 + 62 * Math.cos(i * Math.PI / 4), 92 + 62 * Math.sin(i * Math.PI / 4), 31));

  const SHAPES = {
    heart: { body: HEART, shine: 'M24 52Q28 26 52 23', patch: 1 }, // colored by the mood
    star: { body: star(), color: '#ffd84d', shade: '#f0b429', shine: 'M88 26L80 46' },
    cloud: { body: 'M50 168C14 168 4 140 14 118C0 92 22 66 46 68C50 34 84 16 112 28C140 14 170 36 166 66C194 70 202 104 184 122C194 146 178 168 150 168Z', color: '#ffffff', shade: '#cfdcf0', shine: '' },
    flower: { behind: petals.map(d => `<path d="${d}" fill="#e3d4f5"/>`).join('') + petals.map(d => `<path d="${d}" fill="#fff" transform="translate(-4 -4)"/>`).join(''), body: circle(100, 92, 60), color: '#ffd84d', shade: '#f0b429', shine: '' },
    cat: {
      plus: 1, body: 'M28 96L24 20Q26 8 38 16L70 40Q100 32 130 40L162 16Q174 8 176 20L172 96C186 130 168 176 100 176C32 176 14 130 28 96Z', color: '#ff9d4d', shade: '#e67a26', shine: '',
      over: '<path d="M37 30L60 46L38 62Z" fill="#ffc7b0"/><path d="M163 30L140 46L162 62Z" fill="#ffc7b0"/><path d="M100 40V56M86 42V53M114 42V53" stroke="#c9601a" stroke-width="6" stroke-linecap="round"/><path d="M4 96L34 99M4 114L34 110M196 96L166 99M196 114L166 110" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/><ellipse cx="100" cy="90" rx="6" ry="4" fill="var(--line)"/>',
    },
    bear: {
      plus: 1, behind: `<path d="${circle(46, 36, 27)}${circle(154, 36, 27)}" fill="#8a5430"/><path d="${circle(46, 38, 14)}${circle(154, 38, 14)}" fill="#e2ac7e"/>`,
      body: 'M100 20C160 20 186 60 184 104C182 152 150 176 100 176C50 176 18 152 16 104C14 60 40 20 100 20Z', color: '#b97646', shade: '#965a32', shine: '',
      over: '<ellipse cx="100" cy="108" rx="32" ry="24" fill="#f0c9a0"/><ellipse cx="100" cy="91" rx="9" ry="6" fill="var(--line)"/>',
    },
    ghost: { plus: 1, floats: 1, body: 'M100 8C152 8 178 46 178 96V180Q178 196 163 188L143 176L122 190Q100 202 78 190L57 176L37 188Q22 196 22 180V96C22 46 48 8 100 8Z', color: '#f7f4ff', shade: '#cdc6ea', shine: '' },
    avocado: {
      plus: 1, body: 'M100 4C130 4 144 32 154 60C172 94 188 118 180 144C172 172 138 182 100 182C62 182 28 172 20 144C12 118 28 94 46 60C56 32 70 4 100 4Z', color: '#5d9c3f', shade: '#3f7429', shine: '',
      over: `<path d="M100 18C122 18 134 42 143 66C158 96 172 118 166 138C160 162 132 170 100 170C68 170 40 162 34 138C28 118 42 96 57 66C66 42 78 18 100 18Z" fill="#f2efb0"/><path d="${circle(100, 148, 19)}" fill="#8a5430"/><path d="M90 142Q94 135 102 135" fill="none" stroke="#c98f5f" stroke-width="5" stroke-linecap="round"/>`,
    },
  };

  const eye = (x, r) => `<circle cx="${x}" cy="76" r="${r}" fill="var(--line)"/><circle cx="${x + r * .3}" cy="${76 - r * .35}" r="${r * .36}" fill="#fff"/><circle cx="${x - r * .35}" cy="${76 + r * .4}" r="${r * .18}" fill="#fff"/>`;
  const stroke = d => `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tear = x => `<path d="M${x - 6} 84h12v40a6 6 0 0 1-12 0z" fill="#8fdcff"/><path d="M${x + 2} 84h4v40a6 6 0 0 1-4 5z" fill="#57b9ea"/>`;
  const FACES = {
    hopeful: eye(70, 10) + eye(130, 10) + stroke('M84 98Q100 114 116 98'),
    worried: eye(70, 10) + eye(130, 10) + stroke('M54 60L76 52M146 60L124 52M86 106Q93 98 100 106T114 106'),
    pleading: eye(68, 16) + eye(132, 16) + stroke('M48 54L74 46M152 54L126 46M92 108Q100 101 108 108'),
    crying: tear(66) + tear(134) + stroke('M52 78Q66 90 80 78M120 78Q134 90 148 78M50 60L74 52M150 60L126 52') + '<path d="M82 122Q100 92 118 122Z" fill="var(--line)"/>',
    party: stroke('M56 80Q70 62 84 80M116 80Q130 62 144 80') + '<path d="M78 98H122Q120 126 100 126T78 98Z" fill="var(--line)"/><path d="M88 118Q100 108 112 118Q106 126 100 126T88 118Z" fill="#ff8095"/>',
    calm: stroke('M58 76Q70 84 82 76M118 76Q130 84 142 76M88 102Q100 110 112 102'),
  };
  // Arms start inside the body, so they reach any silhouette.
  const ARMS = {
    hopeful: 'M60 108L22 108Q2 120 4 138M140 108L178 108Q198 120 196 138', worried: 'M60 108L24 110Q30 140 60 128M140 108L176 110Q170 140 140 128',
    pleading: 'M60 118L30 118Q60 150 97 134M140 118L170 118Q140 150 103 134', crying: 'M60 106L20 106Q-12 110 -18 138M140 106L180 106Q212 110 218 138',
    party: 'M60 100L16 92Q-16 70 -14 34M140 100L184 92Q216 70 214 34', calm: 'M60 108L22 108Q2 120 4 138M140 108L178 108Q198 120 196 138',
  };

  let n = 0;
  // Returns the drawing as SVG text. Both arguments come from fixed lists, never from what people type.
  function character(shape, mood) {
    const s = SHAPES[shape] || SHAPES.heart;
    const id = 'c' + (++n);
    const color = s.color || 'var(--heart)', shade = s.shade || 'var(--shade)';
    return `<svg viewBox="-24 0 248 226" aria-hidden="true">
      <ellipse cx="100" cy="216" rx="74" ry="9" fill="var(--line)" opacity=".28"/>
      ${s.floats ? '' : '<path d="M82 150V212H70M118 150V212H130" fill="none" stroke="var(--line)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'}
      <g class="beat"><path d="${ARMS[mood]}" fill="none" stroke="var(--line)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      ${s.behind || ''}<clipPath id="${id}"><path d="${s.body}"/></clipPath><path d="${s.body}" fill="${shade}"/>
      <g clip-path="url(#${id})"><path d="${s.body}" fill="${color}" transform="translate(-13 -9)"/>${s.patch ? `<circle cx="84" cy="30" r="22" fill="${color}"/>` : ''}</g>
      ${s.shine ? `<path d="${s.shine}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>` : ''}${s.over || ''}
      <circle cx="44" cy="98" r="10" fill="#ff5f7d" opacity=".5"/><circle cx="156" cy="98" r="10" fill="#ff5f7d" opacity=".5"/>
      ${FACES[mood]}</g></svg>`;
  }
  window.CHARACTERS = Object.keys(SHAPES).map(key => ({ key, plus: !!SHAPES[key].plus }));
  window.HEART = HEART;
  window.character = character;
})();
