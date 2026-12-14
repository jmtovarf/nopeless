// Words that keep a letter from being created, in English and Spanish. Only whole words count, so "Scunthorpe" is fine.
// Words with an everyday meaning, such as "perra" or the friendly Colombian "marica", are left out on purpose.
const WORDS = `fuck\\w* motherfuck\\w* shit\\w* bullshit bitch\\w* cunt\\w* cock cocks cocksuck\\w* dickhead\\w* pussy pussies asshole\\w* whore\\w* slut\\w* bastard\\w* nigg\\w* fag fags faggot\\w* retard\\w*
  sex sexo sexual\\w* sexting porn\\w* nude nudes naked blowjob\\w* handjob\\w* boobs tits titties penis vagina horny anal orgasm\\w* cumshot\\w* rape raped rapist kys
  put[ao]s? puton\\w* hijueput\\w* hijoeput\\w* hp gonorrea\\w* malparid\\w* carechimba maricon\\w* culo culos culiar\\w* culead\\w* verga\\w* pene penes tetas teta foll[ao]r\\w* follamos follemos coito mamada mamadas mamamel\\w* chupamel\\w* zorra zorras
  desnud\\w* orgasmo\\w* masturb\\w* violarte violacion pendej\\w* mierda\\w* cabron\\w* ching[ao]\\w* cojer cojamos`.split(/\s+/).filter(Boolean);
const PHRASES = ['tirar conmigo', 'tiramos esta noche', 'send nudes', 'kill you', 'kill yourself', 'te voy a matar', 'voy a matarte', 'matate', 'hijo de puta', 'hijo de perra', 'sleep with me tonight'];
const single = new RegExp(`^(${WORDS.join('|')})$`);

// "P.U.T@" and "fuuuck" are read the way people read them.
const plain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const swap = s => s.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/7/g, 't');
const squeeze = s => s.replace(/(.)\1{2,}/g, '$1');

// Returns the first word that isn't allowed, as it was written, or undefined.
module.exports = function rude(text) {
  const spaced = text.replace(/(^|[^\p{L}])((?:\p{L}[.\-_*\s]){2,}\p{L})(?![\p{L}])/gu, (m, a, b) => a + b.replace(/[.\-_*\s]/g, ''));
  for (const source of [text, spaced]) {
    for (const raw of source.split(/[\s,;:?¿¡"“”()/]+/)) {
      const word = plain(raw);
      const forms = [word, swap(word)].map(w => squeeze(w).replace(/[^a-zñ]/g, ''));
      if (forms.some(w => single.test(w))) return raw;
    }
  }
  const line = ` ${plain(text).replace(/[^a-z]+/g, ' ')} `;
  return PHRASES.find(p => line.includes(` ${p} `));
};
