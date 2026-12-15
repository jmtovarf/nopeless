// Storage on Cloudflare D1 (SQLite). Same methods as store-file.js. Tables are in migrations/.
module.exports = function d1Store(db) {
  const run = (sql, ...args) => db.prepare(sql).bind(...args).run();
  const payment = r => r && { ref: r.ref, proposal: r.proposal_id, provider: r.provider, currency: r.currency, amount: r.amount, fee: r.fee, status: r.status, external: r.external, createdAt: r.created_at, paidAt: r.paid_at };
  const report = r => r && { id: r.id, proposal: r.proposal_id, reason: r.reason, note: r.note, createdAt: r.created_at, status: r.status };
  return {
    kind: 'd1',
    get: async id => {
      const r = await db.prepare('SELECT * FROM proposals WHERE id = ?').bind(id).first();
      return r && Object.assign(JSON.parse(r.data), { paidAt: r.paid_at, openedAt: r.opened_at, answer: r.answer && JSON.parse(r.answer), mail: r.mail, invites: JSON.parse(r.invites) });
    },
    insert: p => run('INSERT INTO proposals (id, created_at, data) VALUES (?, ?, ?)', p.id, p.createdAt, JSON.stringify(p)),
    open: async (id, at) => (await run('UPDATE proposals SET opened_at = ? WHERE id = ? AND opened_at IS NULL', at, id)).meta.changes > 0,
    answer: async (id, a) => (await run('UPDATE proposals SET answer = ? WHERE id = ? AND answer IS NULL', JSON.stringify(a), id)).meta.changes > 0,
    setPaid: (id, at) => run('UPDATE proposals SET paid_at = ? WHERE id = ?', at, id),
    setMail: (id, status) => run('UPDATE proposals SET mail = ? WHERE id = ?', status, id),
    setInvites: (id, invites) => run('UPDATE proposals SET invites = ? WHERE id = ?', JSON.stringify(invites), id),
    remove: id => run('DELETE FROM proposals WHERE id = ?', id),
    bump: (day, names) => db.batch(Object.keys(names).filter(k => names[k]).map(k =>
      db.prepare('INSERT INTO counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT (day, name) DO UPDATE SET n = n + excluded.n').bind(day, k, names[k]))),
    counts: async since => (await db.prepare('SELECT day, name, n FROM counts WHERE day >= ?').bind(since).all()).results,
    hit: async key => (await db.prepare('INSERT INTO hits (key, n) VALUES (?, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1 RETURNING n').bind(key).first()).n,
    addPayment: p => run('INSERT INTO payments (ref, proposal_id, provider, currency, amount, status, external, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      p.ref, p.proposal, p.provider, p.currency, p.amount, p.status, p.external || null, p.createdAt),
    payment: async ref => payment(await db.prepare('SELECT * FROM payments WHERE ref = ?').bind(ref).first()),
    paymentsFor: async id => (await db.prepare('SELECT * FROM payments WHERE proposal_id = ? ORDER BY created_at DESC').bind(id).all()).results.map(payment),
    // Changes a payment only if it is still in one of the `from` states, so a repeated notice does nothing.
    movePayment: async (ref, from, to, f) => (await run(`UPDATE payments SET status = ?, external = COALESCE(?, external), fee = COALESCE(?, fee), fee_estimated = COALESCE(?, fee_estimated), paid_at = COALESCE(?, paid_at) WHERE ref = ? AND status IN (${from.map(() => '?').join(',')})`,
      to, f.external || null, f.fee === undefined ? null : f.fee, f.feeEstimated === undefined ? null : f.feeEstimated ? 1 : 0, f.paidAt || null, ref, ...from)).meta.changes > 0,
    paymentsSince: async since => (await db.prepare("SELECT substr(paid_at, 1, 10) AS day, provider, currency, status, COUNT(*) AS n, SUM(amount) AS amount, SUM(fee) AS fee, MAX(fee_estimated) AS estimated FROM payments WHERE paid_at >= ? GROUP BY 1, 2, 3, 4").bind(since).all()).results,
    paymentsToReview: async () => (await db.prepare("SELECT * FROM payments WHERE status = 'review' ORDER BY created_at LIMIT 100").all()).results.map(payment),
    addSuggestion: s => run('INSERT INTO suggestions (id, created_at, lang, kind, text) VALUES (?, ?, ?, ?, ?)', s.id, s.createdAt, s.lang, s.kind, s.text),
    suggestions: async status => (await (status
      ? db.prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY created_at DESC LIMIT 200').bind(status)
      : db.prepare('SELECT * FROM suggestions ORDER BY created_at DESC LIMIT 200')).all()).results
      .map(r => ({ id: r.id, createdAt: r.created_at, lang: r.lang, kind: r.kind, text: r.text, status: r.status })),
    setSuggestion: async (id, status) => (await run('UPDATE suggestions SET status = ? WHERE id = ?', status, id)).meta.changes > 0,
    addReport: r => run('INSERT INTO reports (id, proposal_id, reason, note, created_at) VALUES (?, ?, ?, ?, ?)', r.id, r.proposal, r.reason, r.note, r.createdAt),
    report: async id => report(await db.prepare('SELECT * FROM reports WHERE id = ?').bind(id).first()),
    reports: async () => (await db.prepare("SELECT * FROM reports WHERE status = 'new' ORDER BY created_at LIMIT 100").all()).results.map(report),
    closeReports: (proposal, status) => run("UPDATE reports SET status = ? WHERE proposal_id = ? AND status = 'new'", status, proposal),
    setting: async key => { const r = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first(); return r && JSON.parse(r.value); },
    saveSetting: (key, value) => (value ? run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value)) : run('DELETE FROM settings WHERE key = ?', key)),
    purge: (before, today) => db.batch([
      db.prepare('DELETE FROM proposals WHERE created_at < ?').bind(before),
      db.prepare('DELETE FROM hits WHERE key < ?').bind(today),
      db.prepare('DELETE FROM reports WHERE created_at < ?').bind(before),
    ]),
  };
};
