// Default colors, ready-made site palettes and the contrast rules. Shared by the server and the admin panel.
// The owner's own colors are saved in the database and laid over these.
(function (palettes) {
  if (typeof module === 'object') module.exports = palettes; else window.palettes = palettes;
})({
  // bg and ink: page and its text. accent and on: buttons and their text. paper and deep: cards and their text.
  SITE: {
    lagoon: { bg: '#12343b', ink: '#f6f1e4', accent: '#ff8fa3', on: '#12343b', paper: '#f6f1e4', deep: '#12343b' },
    honey: { bg: '#ffcb3d', ink: '#3b1020', accent: '#d4213d', on: '#ffffff', paper: '#fff8e6', deep: '#3b1020' },
    blush: { bg: '#ffbfd0', ink: '#45101c', accent: '#cf1f39', on: '#ffffff', paper: '#fff8f4', deep: '#45101c' },
    dusk: { bg: '#3a1d5c', ink: '#fff1e0', accent: '#ff7a59', on: '#2a1145', paper: '#fff1e0', deep: '#2a1145' },
    coral: { bg: '#ff6b4a', ink: '#2d0f1e', accent: '#2d0f1e', on: '#fff3dc', paper: '#fffaf0', deep: '#2d0f1e' },
  },
  // The moods of a letter. heart and shade color the heart; line draws its face and arms.
  LETTERS: {
    lagoon: { field: '#1f6f78', ground: '#14505a', ink: '#f6f1e4', btn: '#f6f1e4', btnink: '#12343b', heart: '#ff8fa3', shade: '#e66a83', line: '#0a2228' },
    cherry: { field: '#d9233c', ground: '#b01631', ink: '#fff6f1', btn: '#fff6f1', btnink: '#8f1128', heart: '#ffb3c7', shade: '#f58fab', line: '#5a0c1e' },
    butter: { field: '#ffc93c', ground: '#f5a623', ink: '#45101c', btn: '#45101c', btnink: '#fff3d1', heart: '#e8334a', shade: '#c41f38', line: '#45101c' },
    night: { field: '#1c2457', ground: '#10163a', ink: '#fdf0e3', btn: '#fdf0e3', btnink: '#1c2457', heart: '#ff7567', shade: '#e0524c', line: '#2b0d22' },
    sky: { field: '#93d3f7', ground: '#56b06b', ink: '#10263f', btn: '#10263f', btnink: '#f2fbff', heart: '#f2465f', shade: '#cf2a47', line: '#3b0a1a' },
  },
  // [text, behind it, least contrast]
  RULES: {
    site: [['ink', 'bg', 4.5], ['on', 'accent', 4.5], ['deep', 'paper', 4.5], ['accent', 'bg', 2.5]],
    letter: [['ink', 'field', 4.5], ['ink', 'ground', 4.5], ['btnink', 'btn', 4.5]],
  },
  contrast(a, b) {
    const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4))).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
    const [x, y] = [light(a), light(b)];
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  },
  // The first pair that would be hard to read, or undefined.
  weak(kind, colors) { return this.RULES[kind].find(([a, b, least]) => this.contrast(colors[a], colors[b]) < least); },
  // Keeps only known names with proper #rrggbb values; everything else falls back to the default.
  complete(saved) {
    const s = saved || {};
    const lay = (base, over) => Object.keys(base).reduce((o, k) => Object.assign(o, { [k]: /^#[0-9a-f]{6}$/i.test((over || {})[k]) ? over[k].toLowerCase() : base[k] }), {});
    return {
      site: lay(this.SITE.lagoon, s.site),
      letters: Object.keys(this.LETTERS).reduce((o, k) => Object.assign(o, { [k]: lay(this.LETTERS[k], (s.letters || {})[k]) }), {}),
    };
  },
  css(colors) {
    const vars = o => Object.keys(o).map(k => `--${k}:${o[k]}`).join(';');
    return `:root{${vars(colors.site)}}` + Object.keys(colors.letters).map(k => `.scene[data-theme=${k}]{${vars(colors.letters[k])}}`).join('');
  },
});
