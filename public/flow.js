// Follow-up rules shared by the server and the browser.
// step:   { ask, type: 'choice' | 'when' | 'text' | 'scale', options, other, when: null | { step, option } }
// answer: { v: 'text, option or 80%' } | { date: 'YYYY-MM-DD', time: 'HH:MM' or '' } | { skip: true }
(function (flow) {
  if (typeof module === 'object') module.exports = flow; else window.flow = flow;
})({
  // A step shows when it has no condition, or when the earlier answer it depends on was given and matches.
  visible(steps, answers, i) {
    const c = steps[i].when;
    if (!c) return true;
    const a = answers[c.step];
    return !!a && a.v === c.option && this.visible(steps, answers, c.step);
  },
  next(steps, answers, from) {
    for (let i = from; i < steps.length; i++) if (this.visible(steps, answers, i)) return i;
    return -1;
  },
  previous(steps, answers, from) {
    for (let i = from; i >= 0; i--) if (this.visible(steps, answers, i)) return i;
    return -1;
  },
  // Dates are written by hand because older Node versions only know English.
  describe(a, skipped, lang) {
    if (a.skip) return skipped;
    if (!a.date) return a.v;
    const [y, m, d] = a.date.split('-').map(Number);
    const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const [h, min] = (a.time || '').split(':');
    const clock = `${h % 12 || 12}:${min}`;
    if (lang === 'es') {
      const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
      const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      return `${days[w]} ${d} de ${months[m - 1]} de ${y}` + (a.time ? `, ${clock} ${h < 12 ? 'a. m.' : 'p. m.'}` : '');
    }
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${days[w]}, ${months[m - 1]} ${d}, ${y}` + (a.time ? ` at ${clock} ${h < 12 ? 'AM' : 'PM'}` : '');
  },
});
