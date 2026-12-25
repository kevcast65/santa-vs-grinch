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
    // --- Banco nuevo (la correcta es la primera; el juego baraja las opciones) ---
    { categoria: 'Navidad en Colombia', texto: '¿Qué muñeco se quema a la medianoche del 31 de diciembre?', opciones: ['El año viejo', 'El Grinch', 'El espantapájaros', 'El rey Momo'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué prenda amarilla se usa para recibir el Año Nuevo con buena suerte?', opciones: ['Ropa interior', 'Un sombrero', 'Unos guantes', 'Una corbata'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Con qué se le da la vuelta a la manzana el 31 para tener muchos viajes?', opciones: ['Una maleta', 'Una escoba', 'Una vela', 'Un paraguas'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Cómo se llama el juego decembrino de «dar y no recibir» o «hablar y no contestar»?', opciones: ['Los aguinaldos', 'El parqués', 'El tingo tingo tango', 'La lleva'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué grano se guarda en el bolsillo en Año Nuevo para tener abundancia?', opciones: ['Lentejas', 'Café', 'Maíz', 'Garbanzos'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué ciudad es famosa por su alumbrado navideño junto al río?', opciones: ['Medellín', 'Tunja', 'Pasto', 'Santa Marta'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué ciudad arranca su feria el 25 de diciembre?', opciones: ['Cali', 'Bogotá', 'Bucaramanga', 'Cartagena'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué ciudad celebra en enero el Carnaval de Negros y Blancos?', opciones: ['Pasto', 'Barranquilla', 'Cali', 'Ibagué'], correcta: 0 },
    { categoria: 'Navidad en Colombia', texto: '¿Qué ingrediente le da el dulce y el color a la natilla tradicional?', opciones: ['Panela', 'Miel', 'Chocolate', 'Bocadillo'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿Qué le llevaron los Reyes Magos al Niño Jesús?', opciones: ['Oro, incienso y mirra', 'Oro, plata y bronce', 'Pan, vino y miel', 'Ropa, leche y frutas'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿Cuál de estos era uno de los Reyes Magos?', opciones: ['Baltasar', 'Herodes', 'Moisés', 'Pilato'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿Qué guio a los Reyes Magos hasta Belén?', opciones: ['Una estrella', 'Un mapa', 'Un pastor', 'Una paloma'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿Qué ángel le anunció a María que iba a ser mamá?', opciones: ['Gabriel', 'Miguel', 'Rafael', 'Uriel'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿A quién se le atribuye el primer pesebre viviente?', opciones: ['San Francisco de Asís', 'San Pedro', 'San Antonio', 'San Valentín'], correcta: 0 },
    { categoria: 'Historia de Navidad', texto: '¿En qué santo se inspira Papá Noel?', opciones: ['San Nicolás', 'San Patricio', 'San Martín', 'San Valentín'], correcta: 0 },
    { categoria: 'Películas', texto: '¿Cómo se llama el perro del Grinch?', opciones: ['Max', 'Toby', 'Rex', 'Bruno'], correcta: 0 },
    { categoria: 'Películas', texto: '¿Qué actor hizo del Grinch en la película del año 2000?', opciones: ['Jim Carrey', 'Adam Sandler', 'Robin Williams', 'Ben Stiller'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «El extraño mundo de Jack», ¿de la ciudad de qué fiesta viene Jack?', opciones: ['Halloween', 'Navidad', 'Pascua', 'San Valentín'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «El Expreso Polar», ¿a dónde lleva el tren a los niños?', opciones: ['Al Polo Norte', 'A Nueva York', 'A Belén', 'A París'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «Frozen», ¿cómo se llama el muñeco de nieve?', opciones: ['Olaf', 'Sven', 'Kristoff', 'Hans'], correcta: 0 },
    { categoria: 'Películas', texto: '¿Quién interpreta a Buddy en «Elf, el duende»?', opciones: ['Will Ferrell', 'Jim Carrey', 'Tom Hanks', 'Tim Allen'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «El Rey León», ¿cómo se llama el papá de Simba?', opciones: ['Mufasa', 'Scar', 'Rafiki', 'Zazú'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «Buscando a Nemo», ¿cómo se llama el papá de Nemo?', opciones: ['Marlin', 'Gill', 'Bruce', 'Crush'], correcta: 0 },
    { categoria: 'Películas', texto: 'En la película «Encanto», ¿de quién «no se habla»?', opciones: ['Bruno', 'Camilo', 'Félix', 'Agustín'], correcta: 0 },
    { categoria: 'Películas', texto: 'En «Titanic», ¿cómo se llama el personaje de Leonardo DiCaprio?', opciones: ['Jack', 'Cal', 'Peter', 'William'], correcta: 0 },
    { categoria: 'Música', texto: '¿Quién canta «Feliz Navidad, próspero año y felicidad»?', opciones: ['José Feliciano', 'Julio Iglesias', 'Roberto Carlos', 'Raphael'], correcta: 0 },
    { categoria: 'Música', texto: '¿Quién canta «Faltan cinco pa’ las doce»?', opciones: ['Néstor Zavarce', 'Julio Iglesias', 'Carlos Vives', 'Joe Arroyo'], correcta: 0 },
    { categoria: 'Música', texto: '¿En qué ciudad nació Shakira?', opciones: ['Barranquilla', 'Cartagena', 'Medellín', 'Santa Marta'], correcta: 0 },
    { categoria: 'Música', texto: '¿Quién canta «La tierra del olvido»?', opciones: ['Carlos Vives', 'Juanes', 'Fonseca', 'Diomedes Díaz'], correcta: 0 },
    { categoria: 'Música', texto: '¿Qué instrumento es el rey del vallenato?', opciones: ['El acordeón', 'El arpa', 'El violín', 'La trompeta'], correcta: 0 },
    { categoria: 'Música', texto: '¿Quién canta «La camisa negra»?', opciones: ['Juanes', 'Carlos Vives', 'Maluma', 'Fonseca'], correcta: 0 },
    { categoria: 'Música', texto: '¿En qué idioma se escribió originalmente «Noche de paz»?', opciones: ['Alemán', 'Inglés', 'Italiano', 'Latín'], correcta: 0 },
    { categoria: 'Música', texto: '¿Qué grupo canta «Dancing Queen»?', opciones: ['ABBA', 'Queen', 'Bee Gees', 'Boney M.'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Qué río desemboca en el mar junto a Barranquilla?', opciones: ['Magdalena', 'Amazonas', 'Atrato', 'Orinoco'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Cuál es la flor nacional de Colombia?', opciones: ['La orquídea', 'La rosa', 'El girasol', 'El clavel'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Cuál es el ave nacional de Colombia?', opciones: ['El cóndor', 'El colibrí', 'El tucán', 'La guacamaya'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Quién escribió «Cien años de soledad»?', opciones: ['Gabriel García Márquez', 'Jorge Isaacs', 'Mario Vargas Llosa', 'Rafael Pombo'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Qué día se celebra la Independencia de Colombia?', opciones: ['20 de julio', '7 de agosto', '11 de noviembre', '12 de octubre'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Qué artista colombiano es famoso por sus figuras voluminosas?', opciones: ['Fernando Botero', 'Alejandro Obregón', 'Enrique Grau', 'Omar Rayo'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿Quién fue el goleador del Mundial de Brasil 2014?', opciones: ['James Rodríguez', 'Lionel Messi', 'Neymar', 'Thomas Müller'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿En qué departamento queda Caño Cristales?', opciones: ['Meta', 'Huila', 'Amazonas', 'Boyacá'], correcta: 0 },
    { categoria: 'Colombia', texto: '¿De qué departamento es típica la lechona?', opciones: ['Tolima', 'Nariño', 'La Guajira', 'Chocó'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuál es el animal terrestre más rápido?', opciones: ['El guepardo', 'El león', 'El caballo', 'El avestruz'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuántos huesos tiene el cuerpo de un adulto?', opciones: ['206', '106', '306', '406'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Quién pintó la Mona Lisa?', opciones: ['Leonardo da Vinci', 'Miguel Ángel', 'Pablo Picasso', 'Vincent van Gogh'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿A qué planeta se le dice «el planeta rojo»?', opciones: ['Marte', 'Venus', 'Mercurio', 'Júpiter'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuál es el idioma con más hablantes nativos del mundo?', opciones: ['Chino mandarín', 'Inglés', 'Español', 'Hindi'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Qué gas absorben las plantas para hacer la fotosíntesis?', opciones: ['Dióxido de carbono', 'Oxígeno', 'Nitrógeno', 'Helio'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuál es la capital de Canadá?', opciones: ['Ottawa', 'Toronto', 'Montreal', 'Vancouver'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuántos corazones tiene un pulpo?', opciones: ['3', '1', '2', '8'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Qué país le regaló la Estatua de la Libertad a Estados Unidos?', opciones: ['Francia', 'Inglaterra', 'Italia', 'España'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuál es el hueso más largo del cuerpo?', opciones: ['El fémur', 'El húmero', 'La tibia', 'El radio'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Cuál es el país más grande del mundo?', opciones: ['Rusia', 'China', 'Canadá', 'Brasil'], correcta: 0 },
    { categoria: 'Cultura general', texto: 'Cuando es Navidad en Australia, ¿en qué estación están?', opciones: ['Verano', 'Invierno', 'Otoño', 'Primavera'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿Qué animal aparece en el escudo de Ferrari?', opciones: ['Un caballo', 'Un toro', 'Un león', 'Un jaguar'], correcta: 0 },
    { categoria: 'Cultura general', texto: '¿En qué continente está Egipto?', opciones: ['África', 'Asia', 'Europa', 'Oceanía'], correcta: 0 },

    // --- Las de las primeras pruebas («vieja»): solo salen si se acaban las nuevas ---
    // --- La familia (reemplaza estos ejemplos por preguntas de ustedes) ---
    // { categoria: 'La familia', texto: '¿En qué año se casaron Kevin y ___?', opciones: ['2018', '2019', '2020', '2021'], correcta: 1 },

    // --- Navidad en Colombia ---
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Qué día empieza la novena de aguinaldos?', opciones: ['7 de diciembre', '16 de diciembre', '20 de diciembre', '24 de diciembre'], correcta: 1 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Qué se celebra el 7 de diciembre en Colombia?', opciones: ['Día de los Inocentes', 'Día de las Velitas', 'Día de Reyes', 'Nochebuena'], correcta: 1 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Qué se celebra el 28 de diciembre?', opciones: ['Día de las Velitas', 'Año Nuevo', 'Día de los Inocentes', 'Día de Reyes'], correcta: 2 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Con qué se hace tradicionalmente la natilla?', opciones: ['Harina de trigo', 'Fécula de maíz', 'Arroz', 'Avena'], correcta: 1 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Qué queso lleva el buñuelo colombiano?', opciones: ['Parmesano', 'Mozarela', 'Queso costeño', 'Queso azul'], correcta: 2 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Qué día se celebra la llegada de los Reyes Magos?', opciones: ['1 de enero', '6 de enero', '24 de diciembre', '2 de febrero'], correcta: 1 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: 'Por tradición, ¿quién trae los regalos a los niños en Colombia?', opciones: ['Los Reyes Magos', 'El Niño Dios', 'La Befana', 'Los duendes'], correcta: 1 },
    { vieja: true, categoria: 'Navidad en Colombia', texto: '¿Cuántos días dura la novena de aguinaldos?', opciones: ['7', '9', '12', '24'], correcta: 1 },

    // --- Películas y canciones ---
    { vieja: true, categoria: 'Películas navideñas', texto: 'En "Mi pobre angelito", ¿cómo se llama el niño que se queda solo?', opciones: ['Tommy', 'Kevin', 'Harry', 'Buzz'], correcta: 1 },
    { vieja: true, categoria: 'Películas navideñas', texto: 'En "Mi pobre angelito", ¿a qué ciudad viaja la familia?', opciones: ['Londres', 'Roma', 'París', 'Nueva York'], correcta: 2 },
    { vieja: true, categoria: 'Música', texto: '¿Quién canta "All I Want for Christmas Is You"?', opciones: ['Céline Dion', 'Mariah Carey', 'Whitney Houston', 'Beyoncé'], correcta: 1 },
    { vieja: true, categoria: 'Música', texto: 'En "Mi burrito sabanero", ¿hacia dónde va el burrito?', opciones: ['Nazaret', 'Jerusalén', 'Belén', 'Roma'], correcta: 2 },
    { vieja: true, categoria: 'Música', texto: '"Campana sobre campana, y sobre campana…"', opciones: ['una', 'dos', 'tres', 'mil'], correcta: 0 },
    { vieja: true, categoria: 'Música', texto: 'En "Los peces en el río", ¿qué hacen los peces?', opciones: ['Nadan y nadan', 'Beben y beben', 'Cantan y cantan', 'Bailan y bailan'], correcta: 1 },

    // --- Cultura general ---
    { vieja: true, categoria: 'Cultura general', texto: '¿En qué país nació la tradición del árbol de Navidad moderno?', opciones: ['Estados Unidos', 'Alemania', 'Inglaterra', 'Italia'], correcta: 1 },
    { vieja: true, categoria: 'Cultura general', texto: '¿De dónde es originaria la flor de Nochebuena (poinsettia)?', opciones: ['Colombia', 'España', 'México', 'Brasil'], correcta: 2 },
    { vieja: true, categoria: 'Cultura general', texto: '¿Cuál es el planeta más grande del sistema solar?', opciones: ['Saturno', 'Júpiter', 'Neptuno', 'La Tierra'], correcta: 1 },
    { vieja: true, categoria: 'Cultura general', texto: '¿Cuál es la capital de Australia?', opciones: ['Sídney', 'Melbourne', 'Canberra', 'Perth'], correcta: 2 },
    { vieja: true, categoria: 'Cultura general', texto: '¿En qué año llegó el ser humano a la Luna?', opciones: ['1959', '1969', '1979', '1989'], correcta: 1 },
    { vieja: true, categoria: 'Cultura general', texto: '¿Cuál es el océano más grande del mundo?', opciones: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], correcta: 2 },
    { vieja: true, categoria: 'Cultura general', texto: '¿Cuántas patas tiene una araña?', opciones: ['6', '8', '10', '12'], correcta: 1 }
  ],

  // Preguntas cortas (10 s) para el trineo exprés y la ronda relámpago.
  relampago: [
    { texto: '6 × 7 =', opciones: ['42', '36', '48', '49'], correcta: 0 },
    { texto: '12 × 12 =', opciones: ['144', '124', '132', '122'], correcta: 0 },
    { texto: '25 + 38 =', opciones: ['63', '53', '73', '65'], correcta: 0 },
    { texto: '8 × 9 =', opciones: ['72', '63', '81', '74'], correcta: 0 },
    { texto: 'La mitad de 150 es…', opciones: ['75', '70', '65', '80'], correcta: 0 },
    { texto: '200 − 75 =', opciones: ['125', '115', '135', '175'], correcta: 0 },
    { texto: '¿Cuántos minutos hay en una hora y media?', opciones: ['90', '60', '75', '120'], correcta: 0 },
    { texto: '¿Cuántos lados tiene un hexágono?', opciones: ['6', '5', '7', '8'], correcta: 0 },
    { texto: '¿De qué color es la nariz de Rodolfo?', opciones: ['Roja', 'Negra', 'Azul', 'Café'], correcta: 0 },
    { texto: '¿Qué le dejan los niños a Santa con la leche?', opciones: ['Galletas', 'Pizza', 'Sopa', 'Queso'], correcta: 0 },
    { texto: '¿Dónde queda el taller de Santa?', opciones: ['En el Polo Norte', 'En París', 'En Belén', 'En Nueva York'], correcta: 0 },
    { texto: '¿Cuántos días tiene un año bisiesto?', opciones: ['366', '365', '364', '360'], correcta: 0 },
    { texto: '¿Capital de Perú?', opciones: ['Lima', 'Quito', 'La Paz', 'Cusco'], correcta: 0 },
    { texto: '¿Capital de Argentina?', opciones: ['Buenos Aires', 'Montevideo', 'Santiago', 'Córdoba'], correcta: 0 },
    { texto: '¿Capital del Valle del Cauca?', opciones: ['Cali', 'Popayán', 'Pereira', 'Palmira'], correcta: 0 },
    { texto: '¿Capital de Santander?', opciones: ['Bucaramanga', 'Cúcuta', 'Tunja', 'Barrancabermeja'], correcta: 0 },
    { texto: '¿Capital de Francia?', opciones: ['París', 'Roma', 'Londres', 'Madrid'], correcta: 0 },
    { texto: '¿Cuántas cuerdas tiene una guitarra clásica?', opciones: ['6', '4', '5', '8'], correcta: 0 },
    { texto: '¿Cuántos colores tiene el arcoíris?', opciones: ['7', '5', '6', '8'], correcta: 0 },
    { texto: '¿Cuántos planetas tiene el sistema solar?', opciones: ['8', '7', '9', '10'], correcta: 0 },
    { texto: '¿Cuántos Reyes Magos llegaron a Belén, según la tradición?', opciones: ['3', '2', '4', '7'], correcta: 0 },
    { texto: '¿De qué color es el Grinch?', opciones: ['Verde', 'Azul', 'Morado', 'Amarillo'], correcta: 0 },
    { texto: '¿Cuántas patas tiene una hormiga?', opciones: ['6', '4', '8', '10'], correcta: 0 },
    { texto: '¿Cuántos gramos tiene un kilo?', opciones: ['1.000', '100', '500', '10.000'], correcta: 0 },
    { texto: '¿Cuántos años tiene un siglo?', opciones: ['100', '10', '50', '1.000'], correcta: 0 },
    { texto: '¿Cuántos jugadores por equipo hay en una cancha de baloncesto?', opciones: ['5', '6', '7', '11'], correcta: 0 },
    { texto: '¿Qué número es la X en romano?', opciones: ['10', '5', '50', '100'], correcta: 0 },
    { texto: '¿Qué mes tiene menos días?', opciones: ['Febrero', 'Abril', 'Junio', 'Noviembre'], correcta: 0 },
    { texto: '¿Cuántos jugadores por equipo hay en una cancha de fútbol?', opciones: ['11', '10', '9', '12'], correcta: 0 },
    { texto: '¿Qué animal es Dumbo?', opciones: ['Un elefante', 'Un ratón', 'Un oso', 'Un ciervo'], correcta: 0 },
    { vieja: true, texto: '¿Cuántos renos tiran del trineo de Santa, sin contar a Rodolfo?', opciones: ['6', '8', '9', '12'], correcta: 1 },
    { vieja: true, texto: '¿Cuántos días tiene diciembre?', opciones: ['30', '31', '28', '29'], correcta: 1 },
    { vieja: true, texto: '7 × 8 =', opciones: ['54', '56', '58', '64'], correcta: 1 },
    { vieja: true, texto: '¿Qué se pone en la punta del árbol?', opciones: ['Una estrella', 'Una media', 'Un reno', 'Una vela'], correcta: 0 },
    { vieja: true, texto: '¿Cuántas uvas se comen a las 12 en Año Nuevo?', opciones: ['7', '10', '12', '24'], correcta: 2 },
    { vieja: true, texto: '9 × 9 =', opciones: ['72', '81', '99', '89'], correcta: 1 },
    { vieja: true, texto: '¿Capital de Colombia?', opciones: ['Medellín', 'Cali', 'Bogotá', 'Cartagena'], correcta: 2 },
    { vieja: true, texto: '15 + 27 =', opciones: ['32', '42', '43', '52'], correcta: 1 },
    { vieja: true, texto: '¿Qué animal llevaba a la Virgen camino a Belén?', opciones: ['Un caballo', 'Un burro', 'Un camello', 'Un buey'], correcta: 1 },
    { vieja: true, texto: '¿Cuántas patas tiene un reno?', opciones: ['2', '4', '6', '8'], correcta: 1 },
    { vieja: true, texto: '¿De qué color es el traje de Santa?', opciones: ['Verde', 'Azul', 'Rojo', 'Dorado'], correcta: 2 },
    { vieja: true, texto: '100 − 37 =', opciones: ['63', '73', '67', '53'], correcta: 0 }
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
