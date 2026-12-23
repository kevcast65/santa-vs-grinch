/* =====================================================================
   CONTENIDO DEL JUEGO — edítalo libremente.
   - preguntas: 4 opciones; "correcta" es el número de la opción (0 = A, 1 = B, 2 = C, 3 = D).
   - Agrega aquí las preguntas de "La familia" (categoria: 'La familia').
   - penitencias: "segundos" es el tiempo para cumplirla (corre desde que tocan
     «Empezar»); "equipo: true" si la hace todo el equipo.
   ===================================================================== */
window.CONTENIDO = {
  // El camino: 32 casillas + la salida. Lo leen el juego (tv.js) y la escena 3D.
  tablero: ['salida', 'pregunta', 'santa', 'trineo', 'penitencia', 'gorros', 'aguinaldo', 'grinch', 'pregunta',
    'reto', 'santa', 'duelo', 'penitencia', 'tobogan', 'pregunta', 'gorros', 'aguinaldo',
    'grinch', 'santa', 'reto', 'trineo', 'penitencia', 'pregunta', 'duelo', 'grinch',
    'gorros', 'santa', 'tobogan', 'pregunta', 'penitencia', 'aguinaldo', 'reto', 'meta'],
  // trineo exprés (sube) y tobogán (baja): casilla → destino
  saltos: { 3: 9, 20: 25, 13: 7, 27: 21 },
  rondas: 10,

  preguntas: [
    // --- La familia (reemplaza estos ejemplos por preguntas de ustedes) ---
    // { categoria: 'La familia', texto: '¿En qué año se casaron Kevin y ___?', opciones: ['2018', '2019', '2020', '2021'], correcta: 1 },

    // --- Navidad en Colombia ---
    { categoria: 'Navidad en Colombia', texto: '¿Qué día empieza la novena de aguinaldos?', opciones: ['7 de diciembre', '16 de diciembre', '20 de diciembre', '24 de diciembre'], correcta: 1 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué se celebra el 7 de diciembre en Colombia?', opciones: ['Día de los Inocentes', 'Día de las Velitas', 'Día de Reyes', 'Nochebuena'], correcta: 1 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué se celebra el 28 de diciembre?', opciones: ['Día de las Velitas', 'Año Nuevo', 'Día de los Inocentes', 'Día de Reyes'], correcta: 2 },
    { categoria: 'Navidad en Colombia', texto: '¿Con qué se hace tradicionalmente la natilla?', opciones: ['Harina de trigo', 'Fécula de maíz', 'Arroz', 'Avena'], correcta: 1 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué queso lleva el buñuelo colombiano?', opciones: ['Parmesano', 'Mozarela', 'Queso costeño', 'Queso azul'], correcta: 2 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué día se celebra la llegada de los Reyes Magos?', opciones: ['1 de enero', '6 de enero', '24 de diciembre', '2 de febrero'], correcta: 1 },
    { categoria: 'Navidad en Colombia', texto: 'Por tradición, ¿quién trae los regalos a los niños en Colombia?', opciones: ['Los Reyes Magos', 'El Niño Dios', 'La Befana', 'Los duendes'], correcta: 1 },
    { categoria: 'Navidad en Colombia', texto: '¿Cuántos días dura la novena de aguinaldos?', opciones: ['7', '9', '12', '24'], correcta: 1 },

    // --- Películas y canciones ---
    { categoria: 'Películas navideñas', texto: 'En "Mi pobre angelito", ¿cómo se llama el niño que se queda solo?', opciones: ['Tommy', 'Kevin', 'Harry', 'Buzz'], correcta: 1 },
    { categoria: 'Películas navideñas', texto: 'En "Mi pobre angelito", ¿a qué ciudad viaja la familia?', opciones: ['Londres', 'Roma', 'París', 'Nueva York'], correcta: 2 },
    { categoria: 'Música', texto: '¿Quién canta "All I Want for Christmas Is You"?', opciones: ['Céline Dion', 'Mariah Carey', 'Whitney Houston', 'Beyoncé'], correcta: 1 },
    { categoria: 'Música', texto: 'En "Mi burrito sabanero", ¿hacia dónde va el burrito?', opciones: ['Nazaret', 'Jerusalén', 'Belén', 'Roma'], correcta: 2 },
    { categoria: 'Música', texto: '"Campana sobre campana, y sobre campana…"', opciones: ['una', 'dos', 'tres', 'mil'], correcta: 0 },
    { categoria: 'Música', texto: 'En "Los peces en el río", ¿qué hacen los peces?', opciones: ['Nadan y nadan', 'Beben y beben', 'Cantan y cantan', 'Bailan y bailan'], correcta: 1 },

    // --- Cultura general ---
    { categoria: 'Cultura general', texto: '¿En qué país nació la tradición del árbol de Navidad moderno?', opciones: ['Estados Unidos', 'Alemania', 'Inglaterra', 'Italia'], correcta: 1 },
    { categoria: 'Cultura general', texto: '¿De dónde es originaria la flor de Nochebuena (poinsettia)?', opciones: ['Colombia', 'España', 'México', 'Brasil'], correcta: 2 },
    { categoria: 'Cultura general', texto: '¿Cuál es el planeta más grande del sistema solar?', opciones: ['Saturno', 'Júpiter', 'Neptuno', 'La Tierra'], correcta: 1 },
    { categoria: 'Cultura general', texto: '¿Cuál es la capital de Australia?', opciones: ['Sídney', 'Melbourne', 'Canberra', 'Perth'], correcta: 2 },
    { categoria: 'Cultura general', texto: '¿En qué año llegó el ser humano a la Luna?', opciones: ['1959', '1969', '1979', '1989'], correcta: 1 },
    { categoria: 'Cultura general', texto: '¿Cuál es el océano más grande del mundo?', opciones: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], correcta: 2 },
    { categoria: 'Cultura general', texto: '¿Cuántas patas tiene una araña?', opciones: ['6', '8', '10', '12'], correcta: 1 }
  ],

  // Preguntas cortas (10 s) para el trineo exprés y la ronda relámpago.
  relampago: [
    { texto: '¿Cuántos renos tiran del trineo de Santa, sin contar a Rodolfo?', opciones: ['6', '8', '9', '12'], correcta: 1 },
    { texto: '¿Cuántos días tiene diciembre?', opciones: ['30', '31', '28', '29'], correcta: 1 },
    { texto: '7 × 8 =', opciones: ['54', '56', '58', '64'], correcta: 1 },
    { texto: '¿Qué se pone en la punta del árbol?', opciones: ['Una estrella', 'Una media', 'Un reno', 'Una vela'], correcta: 0 },
    { texto: '¿Cuántas uvas se comen a las 12 en Año Nuevo?', opciones: ['7', '10', '12', '24'], correcta: 2 },
    { texto: '9 × 9 =', opciones: ['72', '81', '99', '89'], correcta: 1 },
    { texto: '¿Capital de Colombia?', opciones: ['Medellín', 'Cali', 'Bogotá', 'Cartagena'], correcta: 2 },
    { texto: '15 + 27 =', opciones: ['32', '42', '43', '52'], correcta: 1 },
    { texto: '¿Qué animal llevaba a la Virgen camino a Belén?', opciones: ['Un caballo', 'Un burro', 'Un camello', 'Un buey'], correcta: 1 },
    { texto: '¿Cuántas patas tiene un reno?', opciones: ['2', '4', '6', '8'], correcta: 1 },
    { texto: '¿De qué color es el traje de Santa?', opciones: ['Verde', 'Azul', 'Rojo', 'Dorado'], correcta: 2 },
    { texto: '100 − 37 =', opciones: ['63', '73', '67', '53'], correcta: 0 }
  ],

  penitencias: [
    { texto: 'Canta un villancico imitando a un cantante famoso.', segundos: 60 },
    { texto: 'Imita a un reno hasta que alguien de otro equipo se ría.', segundos: 30 },
    { texto: 'Bailen "Mi burrito sabanero" entre todo el equipo.', segundos: 45, equipo: true },
    { texto: 'Haz la mímica de una película navideña hasta que tu equipo la adivine.', segundos: 60 },
    { texto: 'Dile un piropo navideño a alguien de otro equipo.', segundos: 30 },
    { texto: 'Cuenta un chiste: alguien de otro equipo se tiene que reír.', segundos: 60 },
    { texto: 'Camina como pingüino alrededor de la mesa.', segundos: 30 },
    { texto: 'Haz tres "¡jo, jo, jo!" distintos, como tres Santas diferentes.', segundos: 30 },
    { texto: 'Di 5 cosas navideñas en 10 segundos, sin decir árbol, Santa ni regalo.', segundos: 10 },
    { texto: 'Quédate como estatua 20 segundos sin reírte, mientras otro equipo intenta hacerte reír.', segundos: 30 },
    { texto: 'Canta el coro de una canción de diciembre que todos conozcan.', segundos: 45 },
    { texto: 'Di el abecedario al revés, de la H a la A, sin equivocarte.', segundos: 30 },
    { texto: 'Imita a alguien de la familia hasta que adivinen quién es.', segundos: 60 },
    { texto: 'Haz un brindis de Navidad que rime.', segundos: 45 },
    { texto: 'Haz de presentador de noticias anunciando que el Grinch se robó la Navidad.', segundos: 45 },
    { texto: 'Reza un gozo de la novena como si fuera reguetón.', segundos: 45 },
    { texto: 'Actúa cómo abres un regalo que no te gustó, pero la tía te está mirando.', segundos: 30 },
    { texto: 'Narra como un partido de fútbol a alguien comiendo natilla.', segundos: 45 },
    { texto: 'Armen un pesebre humano entre todo el equipo y quédense quietos 10 segundos.', segundos: 45, equipo: true },
    { texto: 'Tararea un villancico, sin decir la letra, hasta que tu equipo lo adivine.', segundos: 45 }
  ],

  // Cartas de aguinaldo. efecto: mover (casillas, + o −), regalos (+ o −), decidir.
  aguinaldo: [
    { titulo: '¡Viento a favor!', texto: 'Avanza 2 casillas', efecto: 'mover', valor: 2, cantidad: 3 },
    { titulo: 'Se soltó un reno', texto: 'Retrocede 2 casillas', efecto: 'mover', valor: -2, cantidad: 3 },
    { titulo: 'Atajo por los tejados', texto: 'Avanza 3 casillas', efecto: 'mover', valor: 3, cantidad: 1 },
    { titulo: 'Olvidaron la lista', texto: 'Retrocede 1 casilla', efecto: 'mover', valor: -1, cantidad: 1 },
    { titulo: 'Aguinaldo de la abuela', texto: '+2 regalos', efecto: 'regalos', valor: 2, cantidad: 2 },
    { titulo: 'El Grinch estaba escondido', texto: 'El Grinch roba 1 regalo', efecto: 'regalos', valor: -1, cantidad: 1 },
    { titulo: 'Tú decides', texto: 'Avanzar 2 casillas o ganar 1 regalo', efecto: 'decidir', valor: 0, cantidad: 1 }
  ],

  personajes: [
    { id: 'reno', nombre: 'Rodolfo' },
    { id: 'senora-claus', nombre: 'Señora Claus' },
    { id: 'duende', nombre: 'Duende' },
    { id: 'gnomo', nombre: 'Gnomo' },
    { id: 'esfera', nombre: 'Esfera' },
    { id: 'muneco', nombre: 'Muñeco de nieve' },
    { id: 'jengibre', nombre: 'Jengibre' },
    { id: 'pinguino', nombre: 'Pingüino' }
  ]
};
