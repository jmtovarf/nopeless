// The emails the app sends, in English and Spanish, and the provider that delivers them.
const flow = require('../public/flow.js');

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// People's own words are quoted in emails, so strip links: nobody can use us to send spam.
const safe = s => String(s).replace(/(https?:\/\/|www\.)\S+/gi, '[link]').replace(/\b[\w-]+\.(com|net|org|io|co|app|xyz|ru|link|info)\b\S*/gi, '[link]');

const T = {
  en: {
    asked: (to, q) => `You asked ${to}: "${q}"`,
    yesTitle: to => `${to} said YES!`,
    yes: (to, n) => (n ? `${to} said yes, after trying No ${n} ${n === 1 ? 'time' : 'times'}.` : `${to} said yes without even trying the No button.`),
    owe: 'You now owe:',
    talkTitle: to => `${to} would like to talk first`,
    talk: to => `${to} didn't pick yes or no, and would rather talk about it with you.`,
    noTitle: to => `${to} answered your question`,
    no: to => `The answer is no this time. It took courage to ask. Please take ${to} at their word.`,
    note: n => `Their note: "${n}"`,
    decide: 'You decide.',
    see: 'See the answer',
    inviteTitle: p => `${p.to}, ${p.from} has a question for you`,
    invite: p => [`Hi ${p.to},`, `${p.from} wrote you a letter with one question inside. It takes a minute to answer.`],
    open: 'Open the letter',
    readyTitle: to => `Your letter for ${to} is ready`, ready: to => ['Your payment is confirmed. Thank you!', `Open your private page to copy the link, or send it to ${to} by WhatsApp or email.`], share: 'Share the letter',
    openedTitle: to => `${to} just opened your letter`, opened: to => [`${to} opened your letter a moment ago. Fingers crossed!`, 'We\'ll email you again as soon as the answer arrives.'], watch: 'Watch for the answer',
    certificateLine: 'Your Plus letter comes with a certificate of this yes. Print it or save it as a PDF:',
    why: (p, app) => `${p.from} asked ${app} to send you this. If you don't know them, ignore it and nothing else will arrive.`,
    whySender: app => `You get this because your address was given to receive the answer on ${app}.`,
  },
  es: {
    asked: (to, q) => `Le preguntaste a ${to}: "${q}"`,
    yesTitle: to => `¡${to} dijo que SÍ!`,
    yes: (to, n) => (n ? `${to} dijo que sí, después de darle al No ${n} ${n === 1 ? 'vez' : 'veces'}.` : `${to} dijo que sí sin siquiera tocar el botón de No.`),
    owe: 'Ahora le quedas debiendo:',
    talkTitle: to => `${to} prefiere hablar primero`,
    talk: to => `${to} no escogió ni sí ni no, y prefiere hablarlo contigo.`,
    noTitle: to => `${to} respondió tu pregunta`,
    no: to => `Esta vez la respuesta es no. Preguntar fue de valientes. Por favor respeta la respuesta de ${to}.`,
    note: n => `Te dejó una nota: "${n}"`,
    decide: 'Tú decides.',
    see: 'Ver la respuesta',
    inviteTitle: p => `${p.to}, ${p.from} te tiene una pregunta`,
    invite: p => [`Hola, ${p.to}:`, `${p.from} te escribió una carta con una sola pregunta adentro. Responderla toma un minuto.`],
    open: 'Abrir la carta',
    readyTitle: to => `Tu carta para ${to} está lista`, ready: to => ['Tu pago quedó confirmado. ¡Gracias!', `Abre tu página privada para copiar el enlace, o mándaselo a ${to} por WhatsApp o correo.`], share: 'Compartir la carta',
    openedTitle: to => `${to} acaba de abrir tu carta`, opened: to => [`${to} abrió tu carta hace un momento. ¡Dedos cruzados!`, 'Te escribimos otra vez apenas llegue la respuesta.'], watch: 'Ver la respuesta en vivo',
    certificateLine: 'Tu carta Plus trae un certificado de este sí. Imprímelo o guárdalo como PDF:',
    why: (p, app) => `${p.from} le pidió a ${app} que te mandara esto. Si no conoces a esta persona, ignóralo y no te va a llegar nada más.`,
    whySender: app => `Te llegó este mensaje porque pusieron tu correo para recibir la respuesta en ${app}.`,
  },
};
const words = p => T[p.lang] || T.en;

function build(to, subject, lines, button, link, footer) {
  const paragraphs = lines.filter(Boolean);
  return {
    to, subject, button, link,
    text: paragraphs.join('\n\n'),
    full: `${paragraphs.join('\n\n')}\n\n${button}: ${link}\n\n${footer}`,
    // The colors are the site's own, so they are filled in when the email goes out.
    html: c => `<div style="background:${c.bg};padding:32px 16px;font-family:Arial,sans-serif;color:${c.deep}"><div style="max-width:480px;margin:auto;background:${c.paper};border-radius:18px;padding:28px">
<h1 style="font-size:26px;line-height:1.2;margin:0 0 18px">${esc(subject)}</h1>${paragraphs.map(l => `<p style="font-size:16px;line-height:1.5;margin:0 0 14px">${esc(l).replace(/\n/g, '<br>')}</p>`).join('')}
<p style="margin:24px 0 0"><a href="${esc(link)}" style="display:inline-block;background:${c.accent};color:${c.on};font-weight:bold;font-size:17px;text-decoration:none;padding:14px 26px;border-radius:99px">${esc(button)}</a></p></div>
<p style="max-width:480px;margin:16px auto 0;font-size:13px;line-height:1.5;text-align:center;color:${c.ink}">${esc(footer)}</p></div>`,
  };
}

function answer(p, origin, app) {
  const t = words(p), a = p.answer, to = p.to;
  const lines = [t.asked(to, safe(p.question))];
  if (a.value === 'yes') {
    lines.push(t.yes(to, a.nos));
    if (a.deals.length) lines.push([t.owe, ...a.deals.map(d => `- ${safe(d)}`)].join('\n'));
    if (a.details.length) lines.push(a.details.map(d => `${safe(d.ask)} ${safe(flow.describe(d, t.decide, p.lang))}`).join('\n'));
  } else lines.push(a.value === 'talk' ? t.talk(to) : t.no(to));
  if (a.note) lines.push(t.note(safe(a.note)));
  if (a.value === 'yes' && p.plus) lines.push(`${t.certificateLine}\n${origin}/p/${p.id}/certificate`);
  const title = { yes: t.yesTitle, talk: t.talkTitle, no: t.noTitle }[a.value](to);
  return build(p.email, title, lines, t.see, `${origin}/track/${p.id}#${p.key}`, t.whySender(app));
}

function invite(p, to, origin, app) {
  const t = words(p);
  return build(to, t.inviteTitle(p), t.invite(p), t.open, `${origin}/p/${p.id}`, t.why(p, app));
}

// Sent once a Plus letter is paid for, so the sender has the link even after closing the page.
function ready(p, origin, app) {
  const t = words(p);
  return build(p.email, t.readyTitle(p.to), t.ready(p.to), t.share, `${origin}/track/${p.id}#${p.key}`, t.whySender(app));
}

// Plus only: sent the first time the letter is opened.
function opened(p, origin, app) {
  const t = words(p);
  return build(p.email, t.openedTitle(p.to), t.opened(p.to), t.watch, `${origin}/track/${p.id}#${p.key}`, t.whySender(app));
}

// Resend (https://resend.com). `http(method, url, headers, body)` resolves to an HTTP status and text.
const resend = (http, apiKey, from) => async mail => {
  const r = await http('POST', 'https://api.resend.com/emails', { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.full, html: mail.html }));
  if (r.status >= 300) throw new Error(`Resend answered ${r.status}: ${r.text.slice(0, 200)}`);
};

module.exports = { answer, invite, ready, opened, resend, inviteTitle: (p, lang) => T[lang].inviteTitle(p) };
