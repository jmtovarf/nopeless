// The only questions a letter can ask. People choose one; the server never accepts a question of their own.
// occasion: [name, line underneath, follow-ups, questions]. Both languages list the same questions in the same order,
// because a letter is sent as "occasion and number". Keys stay the same in every language for the statistics.
// Follow-up: [question, type, options, only if [earlier question number, its option number]]
(function (data) {
  if (typeof module === 'object') module.exports = data; else Object.assign(window, data);
})((function () {
  const en = {}, es = {};
  const CELEBRATE = [
    ['How should we celebrate?', 'choice', ['Dinner somewhere nice', 'Movie night', 'Surprise me']],
    ['What are we eating?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['Who picks the movie?', 'choice', ['Me, obviously', 'You, just this once', 'We argue for 40 minutes'], [0, 1]],
    ['When are you free?', 'when'],
  ];
  const CELEBRAR = [
    ['¿Cómo lo celebramos?', 'choice', ['Una comida bien rica', 'Plan película y cobija', 'Sorpréndeme']],
    ['¿Qué comemos?', 'choice', ['Hamburguesa', 'Sushi', 'Pizza'], [0, 0]],
    ['¿Quién escoge la película?', 'choice', ['Yo, obvio', 'Tú, pero solo esta vez', 'Lo discutimos 40 minutos'], [0, 1]],
    ['¿Qué día te queda bien?', 'when'],
  ];
  en.girlfriend = ['Girlfriend', 'I’ve been practicing this in the mirror all week.', CELEBRATE, ['Do you want to be my girlfriend?', 'Can I start calling you my girlfriend?', 'Should we delete the apps?']];
  es.girlfriend = ['Novia', 'Llevo toda la semana ensayando esto frente al espejo.', CELEBRAR, ['¿Quieres ser mi novia?', '¿Ya puedo decir que eres mi novia?', '¿Nos cuadramos y borramos las aplicaciones de citas?']];
  en.boyfriend = ['Boyfriend', 'I’ve been practicing this in the mirror all week.', CELEBRATE, ['Do you want to be my boyfriend?', 'Can I start calling you my boyfriend?', 'Should we delete the apps?']];
  es.boyfriend = ['Novio', 'Llevo toda la semana ensayando esto frente al espejo.', CELEBRAR, ['¿Quieres ser mi novio?', '¿Ya puedo decir que eres mi novio?', '¿Nos cuadramos y borramos las aplicaciones de citas?']];
  en.partner = ['Partner', 'You already are, I just want it in writing.', CELEBRATE, ['Will you be my person?', 'Will you be my plus one for everything?']];
  es.partner = ['Mi persona', 'Ya lo eres, pero lo quiero por escrito.', CELEBRAR, ['¿Quieres ser mi persona favorita, oficialmente?', '¿Quieres ser mi plan de todos los fines de semana?']];
  en.date = ['A date', 'I know a place. It has really good fries.', [
    ['What sounds good?', 'choice', ['Dinner', 'Coffee and a walk', 'Something active']],
    ['Where should we eat?', 'choice', ['Tacos', 'Sushi', 'Pizza'], [0, 0]],
    ['What are we playing?', 'choice', ['Mini golf, loser pays', 'Bowling', 'Climbing'], [0, 2]],
    ['When are you free?', 'when'],
    ['How excited are you?', 'scale'],
  ], ['Do you want to have a date with me?', 'Coffee on Saturday, my treat?', 'Will you let me lose to you at mini golf?', 'Can I take you to the best tacos in town?', 'Walk, ice cream and bad jokes: are you in?']];
  es.date = ['Una cita', 'Conozco un lugar con unas papitas increíbles.', [
    ['¿Qué plan te suena?', 'choice', ['Salir a comer', 'Un tinto y una caminata', 'Algo más movido']],
    ['¿Qué comemos?', 'choice', ['Hamburguesa', 'Sushi', 'Pizza'], [0, 0]],
    ['¿A qué jugamos?', 'choice', ['Tejo, y quien pierda paga', 'Bolos', 'Minigolf'], [0, 2]],
    ['¿Qué día te queda bien?', 'when'],
    ['¿Qué tanta emoción te da?', 'scale'],
  ], ['¿Quieres salir conmigo?', '¿Un tintico el sábado? Yo invito', '¿Me dejas perder contra ti jugando tejo?', '¿Te llevo a comer las mejores empanadas de la ciudad?', 'Caminata, helado y chistes malos: ¿te apuntas?']];
  en.valentine = ['Valentine', 'I was going to send flowers, but flowers can’t do this.', [
    ['Pick your February 14', 'choice', ['Candles and pasta', 'Pajamas and a series', 'Skip the crowds, go on the 15th']],
    ['Flowers or chocolate?', 'choice', ['Flowers', 'Chocolate', 'Both, I said yes after all']],
    ['How much do you like me today?', 'scale'],
  ], ['Will you be my Valentine?', 'Will you spend Valentine’s Day with me?']];
  es.valentine = ['Amor y Amistad', 'Iba a mandar flores, pero las flores no hacen esto.', [
    ['¿Cuál es el plan?', 'choice', ['Velitas y pasta', 'Pijama y una serie', 'Sin trancones, mejor otro día']],
    ['¿Flores o chocolates?', 'choice', ['Flores', 'Chocolates', 'Las dos, que ya dije que sí']],
    ['¿Cuánto te gusto hoy?', 'scale'],
  ], ['¿Celebramos Amor y Amistad?', '¿Quieres pasar San Valentín conmigo?']];
  en.marry = ['Marry me', 'Look up from the screen when you’re done.', [], ['Will you marry me?', 'Would you marry me all over again?']];
  es.marry = ['Matrimonio', 'Cuando termines, levanta la mirada del celular.', [], ['¿Te casas conmigo?', '¿Te casarías conmigo otra vez?']];
  en.anniversary = ['Anniversary', 'Same me, slightly better at doing the dishes.', [
    ['What should we repeat?', 'choice', ['Our first date', 'That one trip', 'That meal we still talk about']],
    ['Which trip was the best one?', 'text', [], [0, 1]],
    ['When do we do it?', 'when'],
  ], ['Would you pick me all over again?', 'Will you celebrate our anniversary with me?']];
  es.anniversary = ['Aniversario', 'La misma persona de siempre, pero ahora lavo mejor la loza.', [
    ['¿Qué repetimos?', 'choice', ['Nuestra primera salida', 'Ese paseo', 'Esa comida de la que todavía hablamos']],
    ['¿Cuál paseo fue el mejor?', 'text', [], [0, 1]],
    ['¿Qué día lo hacemos?', 'when'],
  ], ['¿Me volverías a escoger?', '¿Celebramos juntos nuestro aniversario?']];
  en.together = ['Plan together', 'No reason needed. I just like your company.', [
    ['What should tonight feel like?', 'choice', ['Calm', 'Fun', 'A little fancy']],
    ['When are you free?', 'when'],
  ], ['Will you be my date at home this Friday?', 'Phone-free evening with me tonight?', 'Want to learn to dance with me?', 'Shall we adopt a plant together?', 'Should we adopt that dog?']];
  es.together = ['Plan en pareja', 'Sin motivo especial. Me gusta tu compañía y ya.', [
    ['¿Cómo quieres que sea?', 'choice', ['Tranqui', 'Con mucha risa', 'Elegante, pero en la casa']],
    ['¿Qué día te queda bien?', 'when'],
  ], ['¿Hacemos plan en la casa este viernes?', '¿Una noche sin celulares conmigo?', '¿Aprendemos a bailar salsa?', '¿Adoptamos una matica?', '¿Adoptamos ese perrito?']];
  en.movein = ['Move in', 'You can have the good side of the closet.', [
    ['Where should we live?', 'choice', ['My place', 'Your place', 'A new place']],
    ['What does the new place need?', 'text', [], [0, 2]],
    ['When?', 'choice', ['This month', 'In a few months', 'No rush']],
  ], ['Want to move in together?', 'Want to build a home with me?']];
  es.movein = ['Vivir juntos', 'Te dejo el lado bueno del clóset.', [
    ['¿Dónde vivimos?', 'choice', ['En mi casa', 'En la tuya', 'En un apartamento nuevo']],
    ['¿Qué no le puede faltar?', 'text', [], [0, 2]],
    ['¿Cuándo?', 'choice', ['Este mes', 'En unos meses', 'Sin afán']],
  ], ['¿Nos vamos a vivir juntos?', '¿Armamos un hogar?']];
  en.visit = ['Long distance', 'My fridge is full and my couch misses you.', [
    ['What do we do first?', 'choice', ['Hug for an hour', 'Eat everything', 'Show me your city']],
    ['When could you come?', 'when'],
    ['Anything I should get ready?', 'text'],
  ], ['Will you come visit me?', 'Can I come visit you?']];
  es.visit = ['A distancia', 'La nevera está llena y el sofá te extraña.', [
    ['¿Qué hacemos primero?', 'choice', ['Abrazarnos una hora', 'Comer de todo', 'Salir a conocer']],
    ['¿Cuándo sería?', 'when'],
    ['¿Qué voy alistando?', 'text'],
  ], ['¿Vienes a visitarme?', '¿Puedo ir a visitarte?']];
  en.dance = ['Dance', 'I have two left feet and one great suit.', [
    ['Do we match outfits?', 'choice', ['Yes, fully', 'Just one color', 'Absolutely not']],
    ['Which color?', 'text', [], [0, 1]],
    ['Pick our first song', 'text'],
  ], ['Will you go to the dance with me?', 'Will you go to prom with me?']];
  es.dance = ['Salir a bailar', 'Tengo dos pies izquierdos y muchas ganas.', [
    ['¿Salimos combinados?', 'choice', ['Sí, en todo', 'Solo en un color', 'Ni de fundas']],
    ['¿Qué color?', 'text', [], [0, 1]],
    ['Escoge la primera canción', 'text'],
  ], ['¿Sales a bailar conmigo?', '¿Vas conmigo a la fiesta de grado?']];
  en.wedding = ['Wedding party', 'Duties: hold my drink, hold my hand, hold it together.', [
    ['What’s your main talent?', 'choice', ['Emotional speeches', 'First one dancing', 'Solving disasters']],
    ['First toast together: when?', 'when'],
  ], ['Will you stand next to me at my wedding?', 'Will you be my maid of honor?', 'Will you be my best man?']];
  es.wedding = ['Cortejo de boda', 'Funciones: sostenerme la copa, la mano y la cordura.', [
    ['¿Cuál es tu mayor talento?', 'choice', ['Discursos que hacen llorar', 'Prender la pista de baile', 'Resolver chicharrones']],
    ['¿Qué día hacemos el primer brindis?', 'when'],
  ], ['¿Me acompañas en el altar el día de mi boda?', '¿Quieres ser mi dama de honor?', '¿Quieres ser mi padrino de boda?']];
  en.friends = ['Friends and family', 'It has to be you. I already told everyone.', [
    ['How official is this yes?', 'choice', ['Very', 'Sealed with ice cream', 'I need a contract']],
    ['When do we celebrate?', 'when'],
  ], ['Will you be our baby’s godparent?', 'Road trip, no excuses?', 'Will you be my best friend, officially?']];
  es.friends = ['Amigos y familia', 'Tienes que ser tú. Ya le conté a todo el mundo.', [
    ['¿Qué tan oficial es este sí?', 'choice', ['Muchísimo', 'Sellado con helado', 'Necesito contrato']],
    ['¿Qué día celebramos?', 'when'],
  ], ['¿Quieres apadrinar a nuestro bebé?', '¿Nos vamos de paseo, sin excusas?', '¿Quieres ser mi mejor amistad, oficialmente?']];
  en.sorry = ['Say sorry', 'I have no defense, only dessert.', [
    ['How do I make it up to you?', 'choice', ['Dessert, double portion', 'Cook me dinner', 'A formal apology']],
    ['What am I cooking?', 'text', [], [0, 1]],
    ['When is dinner?', 'when', [], [0, 1]],
  ], ['Do you forgive me for eating your leftovers?', 'Do you forgive me for spoiling the ending?', 'Can we agree you were right?', 'Truce, with dessert?', 'Can I redo your birthday?']];
  es.sorry = ['Pedir perdón', 'No tengo defensa, pero sí postre.', [
    ['¿Cómo te lo compenso?', 'choice', ['Postre, y con ñapa', 'Cocíname algo', 'Una disculpa formal']],
    ['¿Qué te cocino?', 'text', [], [0, 1]],
    ['¿Qué día es la comida?', 'when', [], [0, 1]],
  ], ['¿Me perdonas por comerme tu almuerzo?', '¿Me perdonas por contarte el final?', '¿Aceptamos que tenías la razón?', '¿Tregua, con postre?', '¿Repetimos tu cumpleaños como Dios manda?']];

  return {
    OCCASIONS: { en, es },
    ADDS: {
      en: [['Where?', 'choice', ['A restaurant', 'The park', 'My place']], ['When?', 'when'], ['What should we eat?', 'choice', ['Tacos', 'Sushi', 'Pizza']],
        ['How much do you like me?', 'scale'], ['This or that?', 'choice', ['Beach', 'Mountains']], ['What’s our song?', 'text'], ['Anything I should know?', 'text'], null],
      es: [['¿Dónde?', 'choice', ['Un restaurante', 'El parque', 'Mi casa']], ['¿Cuándo?', 'when'], ['¿Qué comemos?', 'choice', ['Hamburguesa', 'Sushi', 'Pizza']],
        ['¿Cuánto te gusto?', 'scale'], ['¿Esto o aquello?', 'choice', ['Mar', 'Montaña']], ['¿Cuál es nuestra canción?', 'text'], ['¿Algo que deba saber?', 'text'], null],
    },
  };
})());
