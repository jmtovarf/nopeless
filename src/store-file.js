// Storage for local use: one JSON file. Same methods as store-d1.js.
const fs = require('fs');
const path = require('path');

module.exports = function fileStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'store.json');
  const db = Object.assign({ proposals: {}, counts: {}, hits: {}, payments: {}, suggestions: {}, settings: {}, reports: {} }, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
  const save = () => {
    fs.writeFileSync(file + '.tmp', JSON.stringify(db, null, 2));
    fs.renameSync(file + '.tmp', file);
  };
  // Applies a change only if the letter exists and the field is still empty.
  const once = (id, field, value) => {
    const p = db.proposals[id];
    if (!p || p[field]) return false;
    p[field] = value;
    save();
    return true;
  };
  const set = (id, field, value) => { if (db.proposals[id]) { db.proposals[id][field] = value; save(); } };
  return {
    kind: 'file',
    get: async id => (db.proposals[id] ? JSON.parse(JSON.stringify(db.proposals[id])) : null),
    insert: async p => { db.proposals[p.id] = p; save(); },
    open: async (id, at) => once(id, 'openedAt', at),
    answer: async (id, a) => once(id, 'answer', a),
    setPaid: async (id, at) => set(id, 'paidAt', at),
    setMail: async (id, status) => set(id, 'mail', status),
    setInvites: async (id, invites) => set(id, 'invites', invites),
    remove: async id => { delete db.proposals[id]; save(); },
    bump: async (day, names) => {
      const row = db.counts[day] = db.counts[day] || {};
      Object.keys(names).forEach(k => { if (names[k]) row[k] = (row[k] || 0) + names[k]; });
      save();
    },
    counts: async since => [].concat(...Object.keys(db.counts).filter(d => d >= since).map(day => Object.keys(db.counts[day]).map(name => ({ day, name, n: db.counts[day][name] })))),
    hit: async key => { db.hits[key] = (db.hits[key] || 0) + 1; save(); return db.hits[key]; },
    addPayment: async p => { db.payments[p.ref] = Object.assign({ fee: 0 }, p); save(); },
    payment: async ref => (Object.prototype.hasOwnProperty.call(db.payments, ref) ? Object.assign({}, db.payments[ref]) : null),
    paymentsFor: async id => Object.values(db.payments).filter(p => p.proposal === id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    // Changes a payment only if it is still in one of the `from` states, so a repeated notice does nothing.
    movePayment: async (ref, from, to, f) => {
      const p = db.payments[ref];
      if (!p || !from.includes(p.status)) return false;
      p.status = to;
      ['external', 'fee', 'feeEstimated', 'paidAt'].forEach(k => { if (f[k] !== undefined) p[k] = f[k]; });
      save();
      return true;
    },
    paymentsSince: async since => {
      const groups = {};
      Object.values(db.payments).filter(p => p.paidAt >= since).forEach(p => {
        const day = p.paidAt.slice(0, 10), k = [day, p.provider, p.currency, p.status].join();
        const g = groups[k] = groups[k] || { day, provider: p.provider, currency: p.currency, status: p.status, n: 0, amount: 0, fee: 0, estimated: 0 };
        g.n++; g.amount += p.amount; g.fee += p.fee; if (p.feeEstimated) g.estimated = 1;
      });
      return Object.values(groups);
    },
    paymentsToReview: async () => Object.values(db.payments).filter(p => p.status === 'review'),
    addSuggestion: async s => { db.suggestions[s.id] = Object.assign({ status: 'new' }, s); save(); },
    suggestions: async status => Object.values(db.suggestions).filter(s => !status || s.status === status).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 200),
    setSuggestion: async (id, status) => {
      if (!Object.prototype.hasOwnProperty.call(db.suggestions, id)) return false;
      db.suggestions[id].status = status;
      save();
      return true;
    },
    addReport: async r => { db.reports[r.id] = Object.assign({ status: 'new' }, r); save(); },
    report: async id => (Object.prototype.hasOwnProperty.call(db.reports, id) ? Object.assign({}, db.reports[id]) : null),
    reports: async () => Object.values(db.reports).filter(r => r.status === 'new').sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)).slice(0, 100).map(r => Object.assign({}, r)),
    closeReports: async (proposal, status) => { Object.values(db.reports).forEach(r => { if (r.proposal === proposal && r.status === 'new') r.status = status; }); save(); },
    setting: async key => db.settings[key] || null,
    saveSetting: async (key, value) => { if (value) db.settings[key] = value; else delete db.settings[key]; save(); },
    purge: async (before, today) => {
      Object.keys(db.proposals).forEach(id => { if (db.proposals[id].createdAt < before) delete db.proposals[id]; });
      Object.keys(db.hits).forEach(k => { if (k.slice(0, 10) < today) delete db.hits[k]; });
      Object.keys(db.reports).forEach(id => { if (db.reports[id].createdAt < before) delete db.reports[id]; });
      save();
    },
  };
};
