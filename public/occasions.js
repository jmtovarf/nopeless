// Ready-made questions. Keys stay the same in every language because the statistics use them.
// Follow-up: [question, type, options, only if [earlier question number, its option number]]
(function () {
  const en = {}, es = {};
  const CELEBRATE = [
    ['How should we celebrate?', 'choice', ['Dinner somewhere nice', 'Movie night', 'Surprise me']],
    ['What are we eating?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['Who picks the movie?', 'choice', ['Me, obviously', 'You, just this once', 'We argue for 40 minutes'], [0, 1]],
    ['When are you free?', 'when'],
  ];
  const CELEBRAR = [
    ['¿Cómo lo celebramos?', 'choice', ['Una cena rica', 'Noche de películas', 'Sorpréndeme']],
    ['¿Qué comemos?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['¿Quién elige la película?', 'choice', ['Yo, obviamente', 'Tú, solo por esta vez', 'Lo discutimos 40 minutos'], [0, 1]],
    ['¿Cuándo puedes?', 'when'],
  ];
  en.girlfriend = ['Girlfriend', 'Do you want to be my girlfriend?', 'I’ve been practicing this in the mirror all week.', CELEBRATE];
  es.girlfriend = ['Novia', '¿Quieres ser mi novia?', 'Llevo toda la semana ensayando esto frente al espejo.', CELEBRAR];
  en.boyfriend = ['Boyfriend', 'Do you want to be my boyfriend?', 'I’ve been practicing this in the mirror all week.', CELEBRATE];
  es.boyfriend = ['Novio', '¿Quieres ser mi novio?', 'Llevo toda la semana ensayando esto frente al espejo.', CELEBRAR];
  en.partner = ['Partner', 'Will you be my person?', 'You already are, I just want it in writing.', CELEBRATE];
  es.partner = ['Mi persona', '¿Quieres ser mi persona favorita, oficialmente?', 'Ya lo eres, solo lo quiero por escrito.', CELEBRAR];
  en.date = ['A date', 'Do you want to have a date with me?', 'I know a place. It has really good fries.', [
    ['What sounds good?', 'choice', ['Dinner', 'Coffee and a walk', 'Something active']],
    ['Where should we eat?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['What are we playing?', 'choice', ['Mini golf, loser pays', 'Bowling', 'Climbing'], [0, 2]],
    ['When are you free?', 'when'],
    ['How excited are you?', 'scale'],
  ]];
  es.date = ['Una cita', '¿Quieres tener una cita conmigo?', 'Conozco un lugar con unas papas fritas increíbles.', [
    ['¿Qué se te antoja?', 'choice', ['Cenar', 'Café y una caminata', 'Algo con movimiento']],
    ['¿Dónde comemos?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['¿A qué jugamos?', 'choice', ['Minigolf, quien pierda paga', 'Bolos', 'Escalada'], [0, 2]],
    ['¿Cuándo puedes?', 'when'],
    ['¿Cuánta emoción sientes?', 'scale'],
  ]];
  en.valentine = ['Valentine', 'Will you be my Valentine?', 'I was going to send flowers, but flowers can’t do this.', [
    ['Pick your February 14', 'choice', ['Candles and pasta', 'Pajamas and a series', 'Skip the crowds, go on the 15th']],
    ['Flowers or chocolate?', 'choice', ['Flowers', 'Chocolate', 'Both, I said yes after all']],
    ['How much do you like me today?', 'scale'],
  ]];
  es.valentine = ['San Valentín', '¿Quieres pasar San Valentín conmigo?', 'Iba a mandar flores, pero las flores no hacen esto.', [
    ['Elige tu 14 de febrero', 'choice', ['Velas y pasta', 'Pijama y una serie', 'Sin multitudes, mejor el 15']],
    ['¿Flores o chocolates?', 'choice', ['Flores', 'Chocolates', 'Las dos cosas, ya dije que sí']],
    ['¿Cuánto te gusto hoy?', 'scale'],
  ]];
  en.marry = ['Marry me', 'Will you marry me?', 'Look up from the screen when you’re done.', []];
  es.marry = ['Matrimonio', '¿Te casas conmigo?', 'Cuando termines, levanta la mirada de la pantalla.', []];
  en.anniversary = ['Anniversary', 'Would you pick me all over again?', 'Same me, slightly better at doing the dishes.', [
    ['What should we repeat?', 'choice', ['Our first date', 'That one trip', 'That meal we still talk about']],
    ['Which trip was the best one?', 'text', [], [0, 1]],
    ['When do we do it?', 'when'],
  ]];
  es.anniversary = ['Aniversario', '¿Me elegirías otra vez?', 'La misma persona de siempre, pero ya lavo mejor los platos.', [
    ['¿Qué repetimos?', 'choice', ['Nuestra primera cita', 'Aquel viaje', 'Esa comida que aún recordamos']],
    ['¿Cuál viaje fue el mejor?', 'text', [], [0, 1]],
    ['¿Cuándo lo hacemos?', 'when'],
  ]];
  en.movein = ['Move in', 'Want to move in together?', 'You can have the good side of the closet.', [
    ['Where should we live?', 'choice', ['My place', 'Your place', 'A new place']],
    ['What does the new place need?', 'text', [], [0, 2]],
    ['When?', 'choice', ['This month', 'In a few months', 'No rush']],
  ]];
  es.movein = ['Mudarnos', '¿Nos vamos a vivir juntos?', 'Te dejo el lado bueno del clóset.', [
    ['¿Dónde vivimos?', 'choice', ['En mi casa', 'En la tuya', 'En un lugar nuevo']],
    ['¿Qué necesita el lugar nuevo?', 'text', [], [0, 2]],
    ['¿Cuándo?', 'choice', ['Este mes', 'En unos meses', 'Sin prisa']],
  ]];
  en.visit = ['Long distance', 'Will you come visit me?', 'My fridge is full and my couch misses you.', [
    ['What do we do first?', 'choice', ['Hug for an hour', 'Eat everything', 'Show me your city']],
    ['When could you come?', 'when'],
    ['Anything I should get ready?', 'text'],
  ]];
  es.visit = ['A distancia', '¿Vienes a visitarme?', 'Tengo la nevera llena y el sofá te extraña.', [
    ['¿Qué hacemos primero?', 'choice', ['Abrazarnos una hora', 'Comernos todo', 'Conocer tu ciudad']],
    ['¿Cuándo podrías venir?', 'when'],
    ['¿Qué te voy preparando?', 'text'],
  ]];
  en.dance = ['Dance', 'Will you go to the dance with me?', 'I have two left feet and one great suit.', [
    ['Do we match outfits?', 'choice', ['Yes, fully', 'Just one color', 'Absolutely not']],
    ['Which color?', 'text', [], [0, 1]],
    ['Pick our first song', 'text'],
  ]];
  es.dance = ['Un baile', '¿Vas al baile conmigo?', 'Tengo dos pies izquierdos y muchas ganas.', [
    ['¿Combinamos la ropa?', 'choice', ['Sí, toda', 'Solo un color', 'Ni de broma']],
    ['¿Qué color?', 'text', [], [0, 1]],
    ['Elige nuestra primera canción', 'text'],
  ]];
  en.wedding = ['Wedding party', 'Will you stand next to me at my wedding?', 'Duties: hold my drink, hold my hand, hold it together.', [
    ['What’s your main talent?', 'choice', ['Emotional speeches', 'First one dancing', 'Solving disasters']],
    ['First toast together: when?', 'when'],
  ]];
  es.wedding = ['Cortejo de boda', '¿Me acompañas en el altar el día de mi boda?', 'Funciones: sostener mi copa, mi mano y mi cordura.', [
    ['¿Cuál es tu mayor talento?', 'choice', ['Discursos que hacen llorar', 'Abrir la pista de baile', 'Resolver desastres']],
    ['¿Cuándo hacemos el primer brindis?', 'when'],
  ]];
  en.sorry = ['Say sorry', 'Do you forgive me for eating your leftovers?', 'They were delicious. I have no defense.', [
    ['How do I make it up to you?', 'choice', ['Replace it, double portion', 'Cook me dinner', 'A formal apology']],
    ['What am I cooking?', 'text', [], [0, 1]],
    ['When is dinner?', 'when', [], [0, 1]],
  ]];
  es.sorry = ['Pedir perdón', '¿Me perdonas por comerme tus sobras?', 'Estaban deliciosas. No tengo defensa.', [
    ['¿Cómo te lo compenso?', 'choice', ['Doble porción de lo mismo', 'Cocíname una cena', 'Una disculpa formal']],
    ['¿Qué cocino?', 'text', [], [0, 1]],
    ['¿Cuándo es la cena?', 'when', [], [0, 1]],
  ]];
  en.own = ['Write my own', '', '', []];
  es.own = ['Escribir la mía', '', '', []];

  window.OCCASIONS = { en, es };
  window.ADDS = {
    en: [['Where?', 'choice', ['A restaurant', 'The park', 'My place']], ['When?', 'when'], ['What should we eat?', 'choice', ['Tacos', 'Sushi', 'Pizza']],
      ['How much do you like me?', 'scale'], ['This or that?', 'choice', ['Beach', 'Mountains']], ['What’s our song?', 'text'], ['Anything I should know?', 'text'], null],
    es: [['¿Dónde?', 'choice', ['Un restaurante', 'El parque', 'Mi casa']], ['¿Cuándo?', 'when'], ['¿Qué comemos?', 'choice', ['Tacos', 'Sushi', 'Pizza']],
      ['¿Cuánto te gusto?', 'scale'], ['¿Esto o aquello?', 'choice', ['Playa', 'Montaña']], ['¿Cuál es nuestra canción?', 'text'], ['¿Algo que deba saber?', 'text'], null],
  };
  // The ideas page: each question opens the form with it filled in.
  window.IDEAS = {
    en: [
      ['First dates', 'Keep it small and specific. “Coffee on Saturday” is easier to say yes to than “hang out sometime”.', ['Coffee on Saturday, my treat?', 'Will you let me lose to you at mini golf?', 'Can I take you to the best tacos in town?', 'Walk, ice cream and bad jokes: are you in?']],
      ['Making it official', 'Mention something only the two of you know. One shared joke beats a paragraph of poetry.', ['Can I start calling you my girlfriend?', 'Can I start calling you my boyfriend?', 'Should we delete the apps?', 'Will you be my plus one for everything?']],
      ['Already together', 'Couples say yes to time, not to things. Offer an evening and let the follow-up questions fill it in.', ['Phone-free evening with me tonight?', 'Want to learn to dance with me?', 'Shall we adopt a plant together?', 'Will you be my date at home this Friday?']],
      ['Big moments', 'For a proposal, be in the same room. Let the letter ask, and have the ring ready.', ['Will you marry me?', 'Should we adopt that dog?', 'Want to build a home with me?', 'Would you marry me all over again?']],
      ['Friends and family', 'Not every big question is romantic. These work for anyone you want to keep close.', ['Will you be my maid of honor?', 'Will you be my best man?', 'Will you be our baby’s godparent?', 'Road trip this summer, no excuses?']],
      ['Making peace', 'Use the jokes only for small things. If it really hurt, call instead and leave the runaway button out of it.', ['Do you forgive me for spoiling the ending?', 'Can we agree you were right?', 'Truce, with dessert?', 'Can I redo your birthday?']],
    ],
    es: [
      ['Primeras citas', 'Que sea algo pequeño y concreto. Es más fácil decirle sí a “un café el sábado” que a “salgamos algún día”.', ['¿Un café el sábado? Yo invito', '¿Me dejas perder contra ti en el minigolf?', '¿Te llevo a los mejores tacos de la ciudad?', 'Caminata, helado y chistes malos: ¿vienes?']],
      ['Hacerlo oficial', 'Menciona algo que solo ustedes dos sepan. Un chiste compartido vale más que un párrafo de poesía.', ['¿Ya puedo decir que eres mi novia?', '¿Ya puedo decir que eres mi novio?', '¿Borramos las aplicaciones de citas?', '¿Vienes conmigo a todas partes, siempre?']],
      ['Ya en pareja', 'Las parejas dicen sí al tiempo, no a las cosas. Ofrece una noche y deja que las preguntas la completen.', ['¿Una noche sin celulares conmigo?', '¿Aprendemos a bailar?', '¿Adoptamos una planta?', '¿Tenemos una cita en casa este viernes?']],
      ['Grandes momentos', 'Para pedir matrimonio, estén en el mismo lugar. Deja que la carta pregunte y ten listo el anillo.', ['¿Te casas conmigo?', '¿Adoptamos a ese perro?', '¿Construimos un hogar?', '¿Te casarías conmigo otra vez?']],
      ['Amigos y familia', 'No toda gran pregunta es romántica. Estas sirven para cualquier persona que quieras tener cerca.', ['¿Quieres ser mi dama de honor?', '¿Quieres ser mi padrino de boda?', '¿Quieres apadrinar a nuestro bebé?', '¿Viaje por carretera este verano, sin excusas?']],
      ['Hacer las paces', 'Usa los chistes solo para cosas pequeñas. Si de verdad dolió, mejor llama y deja el botón que huye para otro día.', ['¿Me perdonas por contarte el final?', '¿Aceptamos que tenías razón?', '¿Tregua con postre?', '¿Repetimos tu cumpleaños como se debe?']],
    ],
  };
})();
