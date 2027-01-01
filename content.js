'use strict';
// The first five entries keep their original indices for placement and other modules. Nearby grades share reading/science bands.
// Row: Spanish question | English question | Spanish choices (correct first) | English choices | Spanish hint | English hint.
function bank(rows){return rows.trim().split('\n').map(row=>{const [es,en,ac,bc,eh,bh]=row.split('|');return {es,en,esChoices:ac.split('~'),enChoices:bc.split('~'),eh,bh};});}
const readingBanks=[
bank(`Señala la letra A.|Find the letter A.|A~B~C~D|A~B~C~D|Busca la letra con dos líneas inclinadas y una en el medio.|Look for two slanted lines with a line across the middle.
¿Cuál es una letra?|Which is a letter?|M~3~5~8|M~3~5~8|Las letras forman palabras; los números sirven para contar.|Letters make words; numbers help us count.
Encuentra otra B: B.|Find the matching B: B.|B~D~P~R|B~D~P~R|Busca exactamente la misma forma.|Look for exactly the same shape.
¿Qué usamos para escuchar un cuento?|What do we use to hear a story?|Oídos~Pies~Codos~Rodillas|Ears~Feet~Elbows~Knees|Están a los lados de tu cabeza.|They are on the sides of your head.
¿Qué imagen muestra un gato?|Which picture shows a cat?|🐱~🐟~🌳~🚗|🐱~🐟~🌳~🚗|Tiene bigotes y hace miau.|It has whiskers and says meow.
Busca la letra redonda.|Find the round letter.|O~L~T~X|O~L~T~X|Parece un aro.|It looks like a ring.
Busca la M de MESA.|Find the M in MAP.|M~W~N~H|M~W~N~H|Mira la primera letra.|Look at the first letter.
¿Qué signo cierra una pregunta?|Which mark ends a question?|?~!~.~:|?~!~.~:|Piensa en «¿Cómo estás?»|Think of “How are you?”
¿Cuál pareja tiene dos letras iguales?|Which pair has two matching letters?|TT~TL~LT~TF|TT~TL~LT~TF|Compara las dos formas de cada pareja.|Compare the two shapes in each pair.
¿Qué palabra ves dos veces en «SOL LUZ SOL»?|Which word appears twice in “SUN SKY SUN”?|SOL~LUZ~MAR~SAL|SUN~SKY~SEA~SIX|Mira el principio y el final.|Look at the beginning and the end.`),
bank(`¿Con qué letra empieza SOL?|What letter starts SUN?|S~M~P~L|S~M~P~L|Escucha el sonido inicial: sss.|Listen to the first sound: sss.
¿Cuál es una vocal?|Which is a vowel?|A~B~T~R|A~B~T~R|Las vocales son A, E, I, O, U.|The vowels are A, E, I, O, U.
Completa: S _ L.|Complete: C _ T.|O~A~I~E|A~O~U~I|Brilla en el cielo de día.|This animal says meow.
¿Qué palabra nombra un animal?|Which word names an animal?|Gato~Mesa~Luna~Vaso|Cat~Table~Moon~Cup|Tiene bigotes.|It has whiskers.
¿Qué palabra rima con GATO?|Which word rhymes with CAT?|Pato~Mesa~Sol~Pez|Hat~Sun~Dog~Cup|Escucha el final: ato.|Listen to the ending: at.
¿Qué letra termina LUNA?|Which letter ends MOON?|A~L~U~N|N~M~O~A|Mira la última letra a la derecha.|Look at the last letter on the right.
¿Con qué letra empieza MAPA?|Which letter starts MAP?|M~A~P~T|M~A~P~T|Lee de izquierda a derecha.|Read from left to right.
¿Qué palabra termina en S?|Which word ends in S?|DOS~UNO~MIL~SOL|BUS~CAR~VAN~JET|Busca la S al final, no al principio.|Look for S at the end.
¿Cuál empieza como PATO?|Which word starts like PEN?|PALA~LATA~GATO~BOTA|POT~HEN~TEN~NET|Compara el primer sonido.|Compare the first sound.
¿Cuántas letras tiene PAN?|How many letters are in CAT?|3~2~4~1|3~2~4~1|Señala una letra a la vez.|Point to one letter at a time.`),
bank(`¿Cuál es lo contrario de GRANDE?|What is the opposite of BIG?|Pequeño~Enorme~Alto~Largo|Small~Huge~Tall~Long|Compara un elefante con una hormiga.|Compare an elephant with an ant.
¿Cuál es el plural de GATO?|What is the plural of CAT?|Gatos~Gato~Gata~Gatito|Cats~Cat~Catting~Cated|Hablamos de más de uno.|We mean more than one.
Lía tiene un perro. El perro duerme. ¿Quién duerme?|Lia has a dog. The dog sleeps. Who is sleeping?|El perro~Lía~Un gato~Un pez|The dog~Lia~A cat~A fish|Lee la segunda oración.|Read the second sentence.
¿Qué palabra expresa una acción?|Which word describes what Kiko can do?|Saltar~Mesa~Azul~Grande|Jump~Desk~Blue~Big|Es algo que puedes hacer.|It is something you can do.
Completa en presente: Yo ___ en casa ahora.|Complete in the present tense: I ___ at home now.|estoy~estás~están~estamos|am~are~is~were|Busca la forma de «estar» que va con «yo».|Which form of “be” goes with “I” right now?
Kiko saltó al lago y luego nadó. ¿Qué hizo primero?|Kiko jumped into the lake and then swam. What did he do first?|Saltó~Nadó~Comió~Durmió|He jumped~He swam~He ate~He slept|Busca la acción antes de «luego».|Look before “then.”
¿Qué palabra describe el color de una flor roja?|Which word describes the color of a red flower?|Roja~Flor~Una~De|Red~Flower~A~Of|¿Qué lápiz usarías para pintarla?|Which pencil would you use to color it?
Nova puso una llave en la caja. La caja está en la mesa. ¿Dónde está la llave guardada?|Nova put a key in a box. The box is on a table. What holds the key?|La caja~Un bolso~Un vaso~Un libro|The box~A bag~A cup~A book|Busca dónde la puso Nova.|Find where Nova put it.
Kiko enrolló el dibujo y lo ató con una cinta. ¿Qué hizo al final?|Kiko rolled up a drawing and tied it with a ribbon. What did he do last?|Lo ató~Lo enrolló~Lo pintó~Lo rompió|Tied it~Rolled it up~Painted it~Tore it|Lee lo que viene después de «y».|Read what comes after “and.”
«El tren es veloz». ¿Qué significa veloz?|“The train is speedy.” What does speedy mean?|Rápido~Lento~Largo~Rojo|Fast~Slow~Long~Red|Piensa en cómo se mueve un tren que llega muy pronto.|Think of a train that arrives very quickly.`),
bank(`Ana llevó paraguas al ver nubes oscuras. ¿Qué esperaba?|Ana took an umbrella when she saw dark clouds. What did she expect?|Lluvia~Un eclipse~Una fiesta~Nieve segura|Rain~An eclipse~A party~Certain snow|Piensa para qué se usa el paraguas.|Think about what an umbrella is used for.
¿Qué palabra significa lo mismo que FELIZ?|Which word means the same as HAPPY?|Alegre~Triste~Lento~Oscuro|Joyful~Sad~Slow~Dark|Es una emoción agradable.|It is a pleasant feeling.
¿Cuál oración expresa una opinión?|Which sentence expresses an opinion?|Este cuento es el mejor.~El libro tiene 10 páginas.~La portada es azul.~Hay tres personajes.|This is the best story.~The book has 10 pages.~The cover is blue.~There are three characters.|Una opinión depende de quien la diga.|An opinion depends on who says it.
«El viento susurraba». ¿Qué recurso se usa?|“The wind whispered.” What device is used?|Personificación~Una fecha~Una pregunta~Una medida|Personification~A date~A question~A measurement|El viento recibe una acción humana.|The wind is given a human action.
Leo estudió porque tenía examen. ¿Por qué estudió?|Leo studied because he had a test. Why did he study?|Tenía examen.~Era verano.~Ya sabía todo.~Había vacaciones.|He had a test.~It was summer.~He knew everything.~It was a holiday.|Porque introduce la causa.|Because introduces the cause.
Nova buscó su libro. Lo encontró bajo la cama. ¿A qué se refiere «lo»?|Nova looked for her book. She found it under the bed. What does “it” mean?|Al libro~A la cama~A Nova~Al suelo|The book~The bed~Nova~The floor|Sustituye «lo» por lo que Nova buscaba.|Replace “it” with what Nova was looking for.
Lumo plantó semillas, las regó y vio brotes. ¿Qué pasó justo antes de ver los brotes?|Lumo planted seeds, watered them and saw sprouts. What happened right before the sprouts appeared?|Regó las semillas~Plantó las semillas~Cortó flores~Recogió frutos|He watered the seeds~He planted the seeds~He cut flowers~He picked fruit|Busca la segunda acción.|Find the second action.
El letrero decía «Silencio». Lumo guardó el tambor. ¿Por qué?|The sign said “Quiet.” Lumo put the drum away. Why?|Para no hacer ruido~Para correr más~Para comprar otro~Para tocar más fuerte|To avoid making noise~To run faster~To buy another one~To play louder|Conecta el sonido del tambor con el letrero.|Connect the sound of the drum to the sign.
«El sendero era angosto. Caminamos en fila porque no cabíamos lado a lado». ¿Qué significa angosto?|“The trail was narrow. We walked in single file because we could not fit side by side.” What does narrow mean?|Estrecho~Largo~Oscuro~Resbaloso|Not wide~Long~Dark~Slippery|La segunda oración explica cómo podían caminar.|The second sentence explains how they could walk.
Mara dibujó un mapa, marcó el río y trazó el camino. ¿Cuál es el mejor título?|Mara drew a map, marked the river and traced the path. Which title fits best?|El mapa de Mara~Un paseo en barco~Cómo nadar~El misterio del lápiz|Mara’s map~A boat ride~How to swim~The pencil mystery|Busca el tema que une las tres acciones.|Find what ties all three actions together.`),
bank(`Un personaje comparte su comida aunque tiene poca. ¿Qué rasgo sugiere esto?|A character shares food despite having very little. What trait does this suggest?|Generosidad~Egoísmo~Indiferencia~Arrogancia|Generosity~Selfishness~Indifference~Arrogance|Observa la acción, no solo lo que dice.|Look at the action, not just what is said.
¿Cuál es una metáfora?|Which is a metaphor?|Su voz era música.~Su voz sonó fuerte.~Habló ayer.~Su voz era como música.|Her voice was music.~Her voice was loud.~She spoke yesterday.~Her voice was like music.|La metáfora identifica dos cosas sin usar como.|A metaphor identifies two things without like or as.
¿Qué evidencia apoya «el personaje tiene miedo»?|What evidence supports “the character is afraid”?|Le temblaban las manos.~Llevaba camisa azul.~Era martes.~La mesa era redonda.|His hands were shaking.~He wore a blue shirt.~It was Tuesday.~The table was round.|Busca un detalle conectado con la emoción.|Look for a detail linked to the emotion.
Un texto explica cómo reciclar paso a paso. ¿Cuál es su propósito principal?|A text explains how to recycle step by step. What is its main purpose?|Instruir~Vender zapatos~Contar ficción~Describir un sueño|To instruct~To sell shoes~To tell fiction~To describe a dream|Los pasos enseñan a hacer algo.|The steps teach how to do something.
¿Qué conector introduce un contraste?|Which connector introduces a contrast?|Sin embargo~Por eso~Además~Por ejemplo|However~Therefore~Also~For example|Une ideas que se oponen.|It connects opposing ideas.
«Aunque llovía, salimos». ¿Qué era inesperado?|“Although it was raining, we went out.” What was unexpected?|Que saliéramos~Que fuera de noche~Que hiciera calor~Que nevase|Going out~Nightfall~Hot weather~Snow|«Aunque» avisa que algo ocurre a pesar de un obstáculo.|“Although” introduces an obstacle that did not stop someone.
Nova dobló la carta tres veces antes de abrir la puerta del buzón. ¿Qué dato aparece en el texto?|Nova folded the letter three times before opening the mailbox. Which detail is stated directly?|Dobló la carta tres veces~Estaba nerviosa~La carta era secreta~Escribió a su hermano|She folded it three times~She felt nervous~It was a secret~She wrote to her brother|Elige lo que puedes señalar sin tener que adivinar.|Choose what you can point to without guessing.
«Otra vez sin batería», murmuró Kai mientras buscaba el cargador. ¿Qué expresión indica que ya había pasado?|“Out of power again,” Kai muttered while looking for the charger. Which word shows this happened before?|Otra vez~Batería~Buscaba~Cargador|Again~Power~Looking~Charger|Busca una expresión de repetición.|Look for a sign of repetition.
Dos textos describen un parque. Uno cuenta una visita y otro enumera especies. ¿Qué los diferencia?|Two texts describe a park. One tells of a visit and the other lists species. How do they differ?|Su forma de presentar información~El parque que describen~El país del autor~El año de publicación|How they present information~Which park they describe~The author's country~The publication year|Compara una narración con una lista.|Compare a story with a list.
«Mi mochila era una montaña». ¿Qué sugiere la imagen al subir las escaleras?|“My backpack was a mountain.” What does this suggest while climbing stairs?|Parecía muy pesada~Tenía nieve~Era de piedra~Estaba vacía|It felt very heavy~It held snow~It was made of rock~It was empty|Piensa en la sensación de cargar algo enorme.|Imagine carrying something enormous.`),
bank(`Una autora responde a una objeción antes de concluir. ¿Qué fortalece?|An author answers an objection before concluding. What does this strengthen?|Su argumento~La rima~El escenario~La cronología|Her argument~The rhyme~The setting~The chronology|Considera el valor de responder a otra postura.|Consider the value of addressing another viewpoint.
Una muestra incluye solo voluntarios de un club. ¿Qué limitación debe mencionarse?|A sample includes only volunteers from one club. What limitation should be noted?|Sesgo de selección~Certeza universal~Ausencia de participantes~Prueba de causalidad|Selection bias~Universal certainty~No participants~Proof of causation|¿Representan a toda la población?|Do they represent the whole population?
«Todos compran esto; por eso es lo mejor». ¿Qué falacia aparece?|“Everyone buys this, so it is the best.” What fallacy appears?|Apelación a la popularidad~Definición científica~Prueba experimental~Comparación neutral|Appeal to popularity~Scientific definition~Experimental proof~Neutral comparison|La popularidad no demuestra calidad.|Popularity does not prove quality.
¿Qué distingue un resumen de un análisis?|What distinguishes summary from analysis?|El análisis explica cómo o por qué.~Son siempre idénticos.~El resumen inventa datos.~El análisis solo copia.|Analysis explains how or why.~They are always identical.~Summary invents facts.~Analysis only copies.|Resumir cuenta lo principal; analizar lo examina.|Summary states main points; analysis examines them.
¿Qué revisión hace más precisa una afirmación?|Which revision makes a claim more precise?|Nombrar el grupo y el período estudiados.~Usar siempre y nunca.~Quitar la evidencia.~Añadir insultos.|Name the group and time period studied.~Use always and never.~Remove evidence.~Add insults.|Delimita a quién y cuándo aplica.|Specify to whom and when it applies.
Un anuncio promete «el mejor juego». ¿Qué falta para evaluar esa comparación?|An ad promises “the best game.” What is missing to assess that comparison?|Criterios y datos~Un título mayor~Otra exclamación~Una mascota|Criteria and data~A bigger title~Another exclamation mark~A mascot|¿Cómo sabrías qué significa «mejor»?|How would you tell what “best” means?
«Nadie usa la biblioteca», dice Leo. El registro muestra 60 visitas hoy. ¿Qué demuestra ese dato?|“Nobody uses the library,” says Leo. The log shows 60 visits today. What does that show?|La afirmación es falsa~Fueron 60 personas distintas~Todos leen a diario~Solo abren hoy|The claim is false~There were 60 distinct visitors~Everyone reads daily~It only opens today|Una sola visita basta para evaluar «nadie».|Even one visit helps you evaluate “nobody.”
Un anuncio dice «¡La mochila que cambiará tu vida!». ¿Qué intenta hacer?|An ad says “The backpack that will change your life!” What is it trying to do?|Persuadir~Dar medidas~Explicar una reparación~Contar un hecho histórico|Persuade~Give measurements~Explain a repair~Report a historical fact|Observa la promesa exagerada.|Notice the exaggerated promise.
Una reseña llama «lento» al inicio de un libro. ¿Qué detalle apoya mejor esa opinión?|A review calls a book’s opening slow. Which detail best supports that view?|El conflicto empieza en el capítulo 8~La portada es azul~Tiene un mapa~La autora ganó un premio|The conflict starts in chapter 8~The cover is blue~It has a map~The author won an award|Busca un dato sobre el ritmo del relato.|Look for evidence about the pace of the story.
«La pista cuesta más. Sin embargo, durará más años». ¿Qué relación introduce «sin embargo»?|“The track costs more. However, it will last longer.” What relationship does “however” introduce?|Contraste~Causa~Orden temporal~Definición|Contrast~Cause~Time order~Definition|Compara una desventaja con una ventaja.|Compare a drawback with a benefit.`),
bank(`Dos estudios discrepan. ¿Qué conviene comparar primero?|Two studies disagree. What should you compare first?|Métodos y muestras~Colores de las portadas~Popularidad del título~Número de seguidores|Methods and samples~Cover colors~Title popularity~Follower counts|Los resultados dependen de cómo se investigó.|Results depend on how the research was done.
Un narrador dice estar tranquilo, pero describe manos temblorosas. ¿Qué lectura es razonable?|A narrator claims to be calm but describes shaking hands. What reading is reasonable?|Sus palabras y señales físicas se contradicen.~Es seguro que miente sobre todo.~No siente nada.~La escena no tiene tensión.|Words and physical signs conflict.~He certainly lies about everything.~He feels nothing.~The scene has no tension.|No afirmes más de lo que muestra el texto.|Do not claim more than the text supports.
¿Qué es sintetizar varias fuentes?|What does synthesizing sources mean?|Integrar sus ideas y relaciones.~Copiar una sola.~Listar títulos solamente.~Eliminar desacuerdos.|Integrate their ideas and relationships.~Copy only one.~List titles only.~Remove disagreements.|Relaciona coincidencias y diferencias.|Connect agreements and differences.
¿Qué conclusión respeta una correlación sin experimento causal?|Which conclusion respects a correlation without a causal experiment?|Las variables se relacionan; no se prueba causa.~Una causa a la otra con certeza.~No existe relación.~Ambas son idénticas.|The variables are related; causation is not proved.~One certainly causes the other.~There is no relationship.~They are identical.|Asociación no equivale a causa.|Association is not the same as causation.
¿Cuál es una tesis defendible y específica?|Which thesis is specific and arguable?|El simbolismo del río muestra el cambio del personaje.~El libro existe.~Hay palabras.~Todo es bueno.|River symbolism reveals the character’s change.~The book exists.~There are words.~Everything is good.|Una tesis propone una interpretación que requiere evidencia.|A thesis proposes an interpretation requiring evidence.
Dos artículos citan la misma encuesta. ¿Cuántas encuestas independientes respaldan la afirmación?|Two articles cite the same survey. How many independent surveys support the claim?|Una~Dos~Tres~Cuatro|One~Two~Three~Four|Cuenta los estudios originales, no los artículos.|Count original studies rather than articles.
Un titular dice «La mayoría prefiere el tren». ¿Qué dato falta para interpretar «la mayoría»?|A headline says “Most prefer the train.” What is missing to interpret “most”?|A quiénes encuestaron~El color del tren~La tipografía~El nombre de la estación más antigua|Who was surveyed~The train’s color~The font~The oldest station’s name|Piensa en el grupo al que se refiere el titular.|Consider which group the headline refers to.
En un diario de viaje, la autora describe un puerto en 1900. ¿Para qué serviría mejor como fuente primaria?|In a travel diary, the author describes a port in 1900. What is it best used for as a primary source?|Su experiencia del puerto~Las opiniones de toda la ciudad~El tráfico de hoy~La fecha de cada viaje futuro|Her experience of the port~The whole city’s opinions~Today’s traffic~Dates of all future trips|Distingue una observación personal de una generalización.|Separate personal observation from generalization.
Un informe registra menos basura después de instalar botes de basura. ¿Qué pregunta pondría a prueba la explicación propuesta?|A report records less litter after bins were installed. Which question would test the proposed explanation?|¿También aumentó la limpieza?~¿Qué fuente usa el título?~¿Cuántas páginas tiene?~¿Quién diseñó el logo?|Did cleaning also increase?~What font is the title in?~How long is the report?~Who designed the logo?|Busca una segunda causa posible.|Look for a second possible cause.
Un artículo cita «fue útil» y omite «solo durante el primer día». ¿Qué cambia?|An article quotes “it was useful” but omits “only on the first day.” What changes?|Se pierde el límite de tiempo~Cambia la fecha del artículo~Se identifica al autor~Se añade una causa|The time limit is lost~The article date changes~The author is identified~A cause is added|Compara cuánto dura el beneficio en cada versión.|Compare how long the benefit lasts in each version.`)
];
const scienceBanks=[
bank(`¿Qué parte del cuerpo usamos para ver?|Which body part do we use to see?|Ojos~Pies~Orejas~Rodillas|Eyes~Feet~Ears~Knees|Busca los órganos de la vista.|Think about sight.
¿Cuál es un ser vivo?|Which is a living thing?|Árbol~Piedra~Mesa~Pelota|Tree~Rock~Table~Ball|Los seres vivos crecen.|Living things grow.
¿Qué animal tiene plumas?|Which animal has feathers?|Pájaro~Gato~Perro~Pez|Bird~Cat~Dog~Fish|Las plumas cubren las alas.|Feathers cover its wings.
¿Qué vemos en el cielo durante un día despejado?|What do we see in the sky on a clear day?|El Sol~Una mesa~Un zapato~Una cuchara|The Sun~A table~A shoe~A spoon|Nos da luz natural durante el día. No lo mires directamente.|It gives us daylight. Never look directly at it.
¿Qué necesita una planta para vivir?|What does a plant need to live?|Agua~Juguetes~Zapatos~Televisión|Water~Toys~Shoes~Television|Las raíces la absorben.|Roots absorb it.
¿Qué animal tiene aletas para nadar?|Which animal has fins for swimming?|Pez~Gato~Caballo~Gallina|Fish~Cat~Horse~Hen|Busca el que vive en el agua.|Think of the one that lives in water.
¿Qué animal tiene ocho patas?|Which animal has eight legs?|Araña~Gato~Pato~Hormiga|Spider~Cat~Duck~Ant|Imagina cuatro pares de patas.|Picture four pairs of legs.
¿Qué objeto rueda mejor por una rampa lisa?|Which object rolls most easily down a smooth ramp?|Pelota~Libro~Caja cuadrada~Ladrillo|Ball~Book~Square box~Brick|Busca una forma redonda sin esquinas.|Look for a round shape with no corners.
¿Qué parte de un árbol suele estar bajo tierra?|Which part of a tree usually grows underground?|Raíces~Hojas~Flores~Frutos|Roots~Leaves~Flowers~Fruit|Piensa en lo que sostiene el árbol en el suelo.|Think about what anchors the tree in the soil.
¿Qué ves en el suelo cuando tu cuerpo bloquea la luz del sol?|What do you see on the ground when your body blocks sunlight?|Una sombra~Una nube~Una estrella~Un arcoíris|A shadow~A cloud~A star~A rainbow|Mira la forma oscura junto a tus pies.|Look for the dark shape by your feet.`),
bank(`¿Qué sentido usamos para oler una flor?|Which sense helps us smell a flower?|Olfato~Vista~Oído~Tacto|Smell~Sight~Hearing~Touch|Usamos la nariz.|We use our nose.
¿Qué ocurre con el hielo al calentarse?|What happens when ice warms up enough?|Se derrite.~Se vuelve piedra.~Crece pelo.~Se convierte en madera.|It melts.~It becomes rock.~It grows hair.~It becomes wood.|El agua puede pasar de sólido a líquido.|Water can change from solid to liquid.
¿Qué animal nace de un huevo?|Which animal hatches from an egg?|Gallina~Gato~Perro~Caballo|Chicken~Cat~Dog~Horse|Piensa en un pollito.|Think about a chick.
¿Qué objeto es atraído por un imán común?|Which object is attracted by an ordinary magnet?|Clip de hierro~Hoja de papel~Vaso de plástico~Bloque de madera|Iron paper clip~Paper sheet~Plastic cup~Wooden block|El hierro es magnético.|Iron is magnetic.
¿Qué ropa ayuda cuando hace frío?|What clothing helps in cold weather?|Abrigo~Traje de baño~Sandalias~Pantalón muy corto|Coat~Swimsuit~Sandals~Very short shorts|Ayuda a conservar el calor del cuerpo.|It helps keep body heat in.
¿Qué parte de tu cuerpo detecta el sonido?|Which body part detects sound?|Oído~Nariz~Lengua~Rodilla|Ear~Nose~Tongue~Knee|Piensa en dónde van los audífonos.|Think about where headphones go.
¿Qué animal suele llevar un caparazón duro en la espalda?|Which animal usually has a hard shell on its back?|Tortuga~Caballo~Rana~Conejo|Turtle~Horse~Frog~Rabbit|Piensa en una cubierta que protege el cuerpo.|Think of a covering that protects the body.
¿Qué material absorbe mejor un derrame de agua?|Which material best soaks up spilled water?|Esponja seca~Vidrio~Papel de aluminio~Plato de plástico|Dry sponge~Glass~Aluminum foil~Plastic plate|Busca un material con pequeños espacios que retienen agua.|Look for tiny spaces that hold water.
¿Qué parte del cuerpo usas para saborear una manzana?|Which body part helps you taste an apple?|Lengua~Codo~Rodilla~Oreja|Tongue~Elbow~Knee~Ear|Piensa dónde notas lo dulce.|Think about where you sense sweetness.
¿Cuál de estos objetos produce luz propia al encenderlo?|Which object produces its own light when turned on?|Linterna~Espejo~Cuaderno~Cuchara|Flashlight~Mirror~Notebook~Spoon|Busca algo que funcione en una habitación oscura sin otra luz.|Look for something that works in a dark room without another light.`),
bank(`¿Qué parte de una planta absorbe agua del suelo?|Which plant part absorbs water from soil?|Raíces~Flores~Frutos~Semillas secas|Roots~Flowers~Fruit~Dry seeds|Crece bajo el suelo.|It grows underground.
¿Qué causa el día y la noche?|What causes day and night?|La rotación de la Tierra~La Luna apaga el Sol~El Sol desaparece~Las nubes siempre tapan el Sol|Earth’s rotation~The Moon turns off the Sun~The Sun disappears~Clouds always block the Sun|La Tierra gira sobre su eje.|Earth spins on its axis.
¿Cuál es un líquido a temperatura ambiente?|Which is a liquid at room temperature?|Agua~Piedra~Hielo~Aire|Water~Rock~Ice~Air|Toma la forma del recipiente, pero conserva su volumen.|It takes its container’s shape while keeping its volume.
¿Qué fuerza tira de los objetos hacia la Tierra?|What force pulls objects toward Earth?|Gravedad~Luz~Sonido~Color|Gravity~Light~Sound~Color|Actúa cuando sueltas una pelota.|It acts when you let go of a ball.
¿Qué necesita un animal para respirar?|What do animals need for respiration?|Oxígeno~Arena~Plástico~Luz de lámpara|Oxygen~Sand~Plastic~Lamp light|Es un gas del aire y también está disuelto en el agua.|It is a gas in air and is also dissolved in water.
Una nube deja caer gotas de agua. ¿Qué observas?|Water drops fall from a cloud. What do you see?|Lluvia~Nieve~Granizo~Humo|Rain~Snow~Hail~Smoke|Las gotas son líquidas.|The drops are liquid.
¿Qué objeto deja pasar más luz?|Which object lets the most light through?|Vidrio transparente~Tabla de madera~Ladrillo~Libro cerrado|Clear glass~Wooden board~Brick~Closed book|Piensa en una ventana.|Think of a window.
Kiko suelta dos pelotas. Una rebota más alto. ¿Qué puede comparar directamente con una regla?|Kiko drops two balls. One bounces higher. What can he compare directly with a ruler?|Altura del rebote~Peso~Temperatura~Tiempo|Bounce height~Weight~Temperature~Time|Una regla mide distancias.|A ruler measures distances.
Una semilla brota. ¿Qué cambio indica que está creciendo?|A seed sprouts. Which change shows growth?|Aparece una raíz~Cambia de maceta~Le da sombra~Se moja la tierra|A root appears~It moves to another pot~It gets shade~The soil gets wet|Busca una parte nueva de la planta.|Look for a new plant part.
¿Qué ocurre con una cuerda de guitarra al producir un sonido?|What does a guitar string do when it makes a sound?|Vibra~Se derrite~Desaparece~Cambia de color|Vibrates~Melts~Disappears~Changes color|Observa el movimiento rápido de un lado a otro.|Notice the rapid back-and-forth motion.`),
bank(`¿Cómo se llama el paso de líquido a gas?|What is the change from liquid to gas called?|Vaporización~Congelación~Fusión~Condensación|Vaporization~Freezing~Melting~Condensation|Incluye la evaporación.|It includes evaporation.
En una cadena alimentaria, ¿qué es una planta verde?|In a food chain, what is a green plant?|Productor~Consumidor primario~Depredador~Descomponedor|Producer~Primary consumer~Predator~Decomposer|Produce alimento usando luz.|It makes food using light.
¿Cuál es una fuente de energía renovable?|Which energy source is renewable?|Luz solar~Carbón~Petróleo~Gas natural|Sunlight~Coal~Oil~Natural gas|Se repone de forma natural en escalas humanas.|It is naturally replenished on human timescales.
¿Qué órgano bombea sangre?|Which organ pumps blood?|Corazón~Pulmón~Estómago~Riñón|Heart~Lung~Stomach~Kidney|Late repetidamente.|It beats repeatedly.
En una prueba de crecimiento, solo cambias la cantidad de luz. ¿Qué comparas?|In a growth test, you change only the amount of light. What are you testing?|El efecto de la luz~El efecto de todas las variables~El color de la mesa~La edad del investigador|The effect of light~The effect of every variable~The table color~The researcher’s age|Cambiar una variable ayuda a estudiar su efecto.|Changing one variable helps study its effect.
Una planta mide 4 cm el lunes y 7 cm el viernes. ¿Cuánto creció?|A plant measures 4 cm on Monday and 7 cm on Friday. How much did it grow?|3 cm~4 cm~7 cm~11 cm|3 cm~4 cm~7 cm~11 cm|Resta la altura inicial de la final.|Subtract the starting height from the final height.
¿Qué instrumento usarías para comparar la temperatura de dos vasos de agua?|Which tool would you use to compare the temperatures of two cups of water?|Termómetro~Regla~Balanza~Reloj|Thermometer~Ruler~Scale~Clock|Busca el que mide grados.|Look for a tool that measures degrees.
La sombra de un palo medía 8 cm y luego 3 cm. ¿Cuánto se acortó?|A stick’s shadow measured 8 cm and later 3 cm. How much shorter did it get?|5 cm~11 cm~3 cm~8 cm|5 cm~11 cm~3 cm~8 cm|Resta la segunda medida de la primera.|Subtract the second measurement from the first.
En la cadena hierba → conejo → zorro, ¿quién se alimenta directamente de la hierba?|In the chain grass → rabbit → fox, which animal eats the grass directly?|Conejo~Zorro~Ambos~Ninguno|Rabbit~Fox~Both~Neither|Sigue la primera flecha.|Follow the first arrow.
Aparecen gotas por fuera de un vaso frío y cerrado. ¿De dónde viene esa agua?|Drops appear outside a cold sealed glass container. Where does this water come from?|Del vapor de agua del aire~Del vidrio sólido~De una fuga en la tapa~Del interior a través del vidrio|Water vapor in the air~Solid glass~A leak in the lid~Inside through the glass|El aire húmedo se enfría al tocar el vaso.|Moist air cools as it touches the glass.`),
bank(`¿Cuál es la unidad básica de los seres vivos?|What is the basic unit of living things?|Célula~Órgano~Sistema~Planeta|Cell~Organ~System~Planet|Los organismos tienen una o muchas.|Organisms have one or many.
¿Qué partícula tiene carga negativa?|Which particle has a negative charge?|Electrón~Protón~Neutrón~Núcleo completo|Electron~Proton~Neutron~Whole nucleus|Se encuentra fuera del núcleo atómico.|It is found outside the atomic nucleus.
¿Por qué ocurren las estaciones?|Why do seasons occur?|Por la inclinación del eje y la órbita terrestre~Solo por distancia al Sol~Porque el Sol se enfría~Por las fases lunares|Earth’s axial tilt and orbit~Only distance from the Sun~The Sun cools down~Moon phases|La inclinación cambia el ángulo y la duración de la luz.|Tilt changes sunlight angle and duration.
¿Qué sucede con los átomos en una reacción química común?|What happens to atoms in an ordinary chemical reaction?|Se reorganizan.~Desaparecen todos.~Se vuelven células.~Pierden siempre su núcleo.|They rearrange.~They all disappear.~They become cells.~They always lose their nuclei.|Se conservan los átomos y cambian los enlaces.|Atoms are conserved and bonds change.
Si la fuerza neta es cero, ¿qué puede hacer un objeto?|If net force is zero, what can an object do?|Mantener velocidad constante~Acelerar necesariamente~Detenerse siempre~Cambiar dirección sin fuerza|Maintain constant velocity~Necessarily accelerate~Always stop~Change direction without force|La velocidad constante incluye estar en reposo.|Constant velocity includes being at rest.
Dos carritos recorren la misma distancia. Uno tarda 4 segundos y el otro 8. ¿Cuál tuvo mayor rapidez media?|Two carts travel the same distance. One takes 4 seconds and the other takes 8. Which had greater average speed?|El de 4 segundos~El de 8 segundos~Ambos por igual~Falta la masa|The 4-second cart~The 8-second cart~They tied~We need their mass|Compara el tiempo para una distancia igual.|Compare the times for the same distance.
Una caja cerrada contiene hielo. Si se derrite y nada entra ni sale, ¿qué pasa con la masa total?|Ice melts inside a sealed box. If nothing enters or leaves, what happens to total mass?|Se mantiene~Se duplica~Se reduce a la mitad~Desaparece|It stays the same~It doubles~It halves~It disappears|¿Salió alguna parte del agua?|Did any water leave the box?
Un carrito recorre 12 m en 3 s. ¿Cuál es su rapidez media?|A cart travels 12 m in 3 s. What is its average speed?|4 m/s~9 m/s~15 m/s~36 m/s|4 m/s~9 m/s~15 m/s~36 m/s|Divide la distancia entre el tiempo.|Divide distance by time.
Se estudia cómo afecta la luz al crecimiento. ¿Qué debe ser igual en ambos grupos de plantas?|A study tests how light affects growth. What should be the same for both groups of plants?|Cantidad de agua~Cantidad de luz~Altura final obligatoria~Número final de hojas obligatorio|Amount of water~Amount of light~Required final height~Required final leaf count|Cambia una condición y observa el resultado sin imponerlo.|Change one condition and observe the outcome without forcing it.
Una roca tiene una masa de 30 g y un volumen de 10 cm³. ¿Cuál es su densidad?|A rock has a mass of 30 g and a volume of 10 cm³. What is its density?|3 g/cm³~20 g/cm³~40 g/cm³~300 g/cm³|3 g/cm³~20 g/cm³~40 g/cm³~300 g/cm³|Divide la masa entre el volumen.|Divide mass by volume.`),
bank(`¿Qué molécula almacena información hereditaria en las células?|Which molecule stores hereditary information in cells?|ADN~Agua~Glucosa~Cloruro de sodio|DNA~Water~Glucose~Sodium chloride|Contiene secuencias de nucleótidos.|It contains nucleotide sequences.
Una solución acuosa tiene pH 3 a 25 °C. ¿Cómo se clasifica?|An aqueous solution has pH 3 at 25 °C. How is it classified?|Ácida~Neutra~Básica~Sin iones|Acidic~Neutral~Basic~Ion-free|Un pH menor de 7 es ácido a esta temperatura.|A pH below 7 is acidic at this temperature.
¿Qué explica la selección natural?|What does natural selection explain?|Rasgos heredables ventajosos pueden aumentar en frecuencia.~Los individuos cambian por deseo.~Todos sobreviven igual.~La evolución tiene una meta fija.|Advantageous heritable traits may become more common.~Individuals change by wishing.~All survive equally.~Evolution has a fixed goal.|Relaciona variación heredable con reproducción diferencial.|Connect heritable variation with differential reproduction.
¿Cuál expresa la segunda ley de Newton para masa constante?|Which expresses Newton’s second law for constant mass?|F neta = m × a~F neta = m + a~F neta = m / a~F neta = a / m|Net F = m × a~Net F = m + a~Net F = m / a~Net F = a / m|Fuerza neta es masa por aceleración.|Net force equals mass times acceleration.
¿Qué se conserva en un sistema aislado?|What is conserved in an isolated system?|Energía total~Temperatura siempre~Rapidez de cada partícula~Volumen siempre|Total energy~Temperature always~Every particle’s speed~Volume always|La energía puede cambiar de forma.|Energy can change form.
Un circuito sencillo tiene una sola trayectoria. ¿Qué ocurre al abrir el interruptor?|A simple circuit has one path. What happens when the switch opens?|La corriente se interrumpe~La corriente se duplica~La pila se recarga~Aparece otra trayectoria|Current stops~Current doubles~The battery recharges~Another path appears|La corriente necesita una trayectoria cerrada.|Current needs a closed path.
Una fuerza neta de 12 N actúa sobre 3 kg. ¿Qué aceleración produce?|A net force of 12 N acts on 3 kg. What acceleration does it produce?|4 m/s²~9 m/s²~15 m/s²~36 m/s²|4 m/s²~9 m/s²~15 m/s²~36 m/s²|Despeja la aceleración en F = ma.|Solve for acceleration in F = ma.
¿Cuál es la función principal de los ribosomas?|What is the main function of ribosomes?|Fabricar proteínas~Almacenar grasa~Copiar todo el ADN~Captar luz|Make proteins~Store fat~Copy all DNA~Capture light|Piensa dónde se unen los aminoácidos.|Think about where amino acids are joined.
En una gráfica de distancia recorrida frente a tiempo, ¿qué indica un tramo horizontal?|On a graph of distance traveled versus time, what does a horizontal segment indicate?|El objeto está en reposo~La rapidez aumenta~La distancia se duplica~El tiempo se detiene|The object is at rest~Speed increases~Distance doubles~Time stops|El tiempo avanza mientras la distancia recorrida se mantiene igual.|Time passes while the distance traveled stays the same.
Un átomo neutro tiene 8 protones. ¿Cuántos electrones tiene?|A neutral atom has 8 protons. How many electrons does it have?|8~4~16~0|8~4~16~0|Las cargas positivas y negativas se equilibran.|The positive and negative charges balance.`),
bank(`En equilibrio químico dinámico, ¿qué es igual?|At dynamic chemical equilibrium, what is equal?|Las velocidades directa e inversa~Todas las concentraciones~Todas las masas~La cantidad de cada átomo por molécula|Forward and reverse reaction rates~All concentrations~All masses~Each atom count per molecule|Las reacciones continúan en ambas direcciones.|Reactions continue in both directions.
¿Qué hace una enzima con la energía de activación?|What does an enzyme do to activation energy?|La reduce.~La vuelve infinita.~La aumenta siempre.~La convierte en masa.|Lowers it.~Makes it infinite.~Always raises it.~Converts it into mass.|Facilita una ruta de reacción alternativa.|It provides an alternative reaction pathway.
Si aumenta la frecuencia de un fotón, ¿qué pasa con su energía?|If a photon’s frequency increases, what happens to its energy?|Aumenta.~Disminuye.~No cambia.~Se vuelve negativa.|It increases.~It decreases.~It stays the same.~It becomes negative.|Usa E = h × f.|Use E = h × f.
¿Por qué un estudio usa asignación aleatoria?|Why does a study use random assignment?|Para reducir diferencias sistemáticas entre grupos~Para garantizar la hipótesis~Para evitar mediciones~Para eliminar toda incertidumbre|To reduce systematic group differences~To guarantee the hypothesis~To avoid measurements~To remove all uncertainty|Ayuda a distribuir factores de confusión.|It helps distribute confounding factors.
Si dos genes se heredan juntos con frecuencia, ¿qué explicación es posible?|If two genes are often inherited together, what is one possible explanation?|Están próximos en el mismo cromosoma.~Son siempre idénticos.~No pueden mutar.~No existe recombinación nunca.|They are close on the same chromosome.~They are always identical.~They cannot mutate.~Recombination never exists.|La proximidad puede reducir la recombinación entre ellos.|Proximity can reduce recombination between them.
Se cambian luz y agua al mismo tiempo en un experimento. ¿Qué impide aislar el efecto de la luz?|An experiment changes light and water at the same time. What prevents isolating the effect of light?|El agua también varía~Los datos tienen unidades~Se registra la fecha~Se usa una tabla|Water varies too~Data have units~The date is recorded~A table is used|Busca otra variable que pueda afectar el resultado.|Look for another variable that could affect the result.
Una onda mantiene su rapidez y duplica su frecuencia. ¿Qué pasa con su longitud de onda?|A wave keeps its speed and doubles its frequency. What happens to its wavelength?|Se reduce a la mitad~Se duplica~Se cuadruplica~No cambia|It halves~It doubles~It quadruples~It stays the same|La rapidez es frecuencia por longitud de onda.|Speed equals frequency times wavelength.
Se mide una longitud tres veces y se obtienen 10, 11 y 12 cm. ¿Cuál es la media?|Three length measurements are 10, 11 and 12 cm. What is the mean?|11 cm~10 cm~12 cm~33 cm|11 cm~10 cm~12 cm~33 cm|Suma las medidas y divide entre el número de mediciones.|Add the measurements and divide by the number of readings.
En una muestra de 80 g quedan 40 g del isótopo original tras una semivida. ¿Cuánto quedará tras otra semivida?|After one half-life, 40 g of the original isotope remain from an 80 g sample. How much remains after one more half-life?|20 g~40 g~10 g~0 g|20 g~40 g~10 g~0 g|Aplica la misma fracción a la cantidad restante.|Apply the same fraction to the amount remaining.
Una balanza vacía marca siempre 2 g de más. ¿Qué tipo de error sugiere?|An empty scale consistently reads 2 g too high. What type of error does this suggest?|Sistemático~Aleatorio~De redondeo al azar~De muestreo|Systematic~Random~Random rounding~Sampling|Observa si la diferencia se repite en la misma dirección.|Check whether the difference repeats in the same direction.`)
];
function bandForGrade(g){return g<1?g+1:g<=2?2:g<=5?3:g<=8?4:g<=10?5:6;}
// Two distinct prompts per step. Stop at the first miss or skip.
// null means continue. Expert is never assigned by this short sample.
function placementTier(results) {
  const miss=results.indexOf(false);
  if (miss!==-1) return miss<2 ? 0 : 1;
  return results.length>=4 ? 2 : null;
}
const difficultyNames = [
  ['Principiante','Beginner'], ['Intermedio','Intermediate'],
  ['Avanzado','Advanced'], ['Experto','Expert']
];
const difficultyIndex = g => g<=2 ? 0 : g<=5 ? 1 : g<=8 ? 2 : 3;
const gradeName = g => L(...difficultyNames[difficultyIndex(g)]);
// grade remains the original math bank key, preserving all existing mathPath keys.
function trackFor(data, subject) {
  if(subject==='math') return data.grade;
  const id=data.tracks?.[subject];
  return Number.isInteger(id) && id>=-1 && id<=12 ? id : data.grade;
}
function setTrack(data, subject, id) {
  if (!Number.isInteger(id) || id < -1 || id > 12) return;
  if(subject==='math') data.grade=id;
  else data.tracks={...data.tracks,[subject]:id};
}
const mathTopics=[['Conteo hasta 5','Counting to 5'],['Sumas con imágenes','Picture addition'],['Sumas hasta 20','Addition within 20'],['Sumas de dos cifras','Two-digit addition'],['Multiplicación','Multiplication'],['División exacta','Whole-number division'],['Fracciones','Fractions'],['Razones y tasas','Ratios and rates'],['Porcentajes','Percentages'],['Ecuaciones lineales','Linear equations'],['Funciones lineales','Linear functions'],['Ecuaciones cuadráticas','Quadratic equations'],['Exponentes','Exponents'],['Derivadas básicas','Introductory derivatives']];
function makeQuestion(game,g,index){
 if(game==='words'||game==='science'){const rows=(game==='words'?readingBanks:scienceBanks)[bandForGrade(g)];const row=rows[index%rows.length];const choices=language==='en'?row.enChoices:row.esChoices;return q(L(row.es,row.en),choices[0],choices.slice(1),L(row.eh,row.bh));}
 const n=(game==="logic"?index:index%5)+2;
 if(game==='logic'){
  if(g<=0){const shapes=['●','▲','★','■'],a=shapes[index%4],b=shapes[(index+1+Math.floor(index/4)%3)%4];return q(`${a} ${b} ${a} ${b} ?`,a,[b,...['●','▲','★','■'].filter(x=>x!==a&&x!==b)],L('Se repiten dos figuras. Mira la primera y la tercera.','Two shapes repeat. Look at the first and third.'));}
  if(g<=5){const step=g,first=n;const ans=first+4*step;return numeric(`${[0,1,2,3].map(i=>first+i*step).join(' · ')} · ?`,ans,L(`Suma ${step} cada vez.`,`Add ${step} each time.`));}
  if(g<=8){const factor=g-4,ans=n*factor**3;return numeric(`${n} · ${n*factor} · ${n*factor**2} · ?`,ans,L(`Multiplica por ${factor} cada vez.`,`Multiply by ${factor} each time.`));}
  if(g<=10){const ans=(n+3)**2;return numeric(`${n*n} · ${(n+1)**2} · ${(n+2)**2} · ?`,ans,L('Son cuadrados de enteros consecutivos.','These are squares of consecutive integers.'));}
  const ans=n+3*(n+1);return numeric(L(`Sucesión: a₁ = ${n}; aₖ₊₁ = aₖ + ${n+1}. ¿Cuánto es a₄?`,`Sequence: a₁ = ${n}; aₖ₊₁ = aₖ + ${n+1}. What is a₄?`),ans,L('Aplica la regla tres veces desde el primer término.','Apply the rule three times from the first term.'));
 }
 return mathProblem(g,index);
}

// Only the practice game requests a variant. Other callers retain the fixed questions.
function makeMathRound(grade, visit) {
  return Array.from({length: 5}, (_, i) => mathProblem(grade, i, visit % 4));
}

function mathProblem(g, i, variant = null) {
  const practice = variant !== null;
  const v = variant ?? 0;
  const a = practice ? (g===10 ? 2 + 2*i + [0,1,4,5][v] : 2 + i + v) : i % 5 + 2;
  const b = practice ? 2 + i : i % 3 + 2;
  const solved = (item, why) => ({...item, explanation: L('¡Bien! ', 'Great! ') + why});
  const number = (text, value, hint, why) => solved(numeric(text, value, hint), why);
  switch (g) {
    case -1: {
      const shape = ['★','●','▲','■'][v];
      const count = i % 5 + 1;
      return number((shape+' ').repeat(count)+'\n'+L('¿Cuántas figuras ves?', 'How many shapes do you see?'),
        count, L('Señala cada figura una sola vez.', 'Point to each shape once.'),
        Array.from({length:count}, (_,k)=>k+1).join(' · '));
    }
    case 0: {
      const left = practice ? i + 1 : b;
      const right = practice ? 1 + (v + Math.floor(i/2)) % 4 : 1;
      return number('★'.repeat(left)+' + '+'★'.repeat(right)+'\n'+L('¿Cuántas hay en total?', 'How many altogether?'),
        left+right, L('Cuenta los dos grupos juntos.', 'Count both groups together.'),
        `${left} + ${right} = ${left+right}`);
    }
    case 1:
    case 2: {
      const x = g===1 ? a+4 : 10*a+b;
      const y = g===1 ? b : 10*b+a;
      const units = x%10 + y%10;
      return number(`${x} + ${y} = ?`, x+y,
        g===1 ? L(`Cuenta ${y} pasos desde ${x}.`,`Count up ${y} from ${x}.`) :
          L('Suma las unidades y después las decenas.', 'Add the ones and then the tens.'),
        g===1 ? Array.from({length:y+1}, (_,k)=>x+k).join(' → ') :
          `${x%10} + ${y%10} = ${units}. ${x+y-units} + ${units} = ${x+y}.`);
    }
    case 3:
      return number(`${a} × ${b} = ?`, a*b, L(`Suma ${a}, ${b} veces.`,`Add ${a}, ${b} times.`),
        Array(b).fill(a).join(' + ')+ ' = '+a*b);
    case 4:
      return number(`${a*b} ÷ ${b} = ?`, a, L(`¿Qué número multiplicado por ${b} da ${a*b}?`,`What number times ${b} equals ${a*b}?`),
        `${a} × ${b} = ${a*b}`);
    case 5: {
      const d = a+2, top = practice ? i+1 : 1;
      return solved(q(`${top}/${d} + 2/${d} = ?`,`${top+2}/${d}`,
        [`${top+1}/${d}`,`${top}/${d}`,`${top+3}/${d}`],
        L('Suma los numeradores. Conserva el denominador.', 'Add the numerators. Keep the denominator.')),
        `(${top} + 2)/${d} = ${top+2}/${d}`);
    }
    case 6:
      return number(L(`${b} cuadernos cuestan $${a*b}. ¿Cuánto cuesta uno?`,`${b} notebooks cost $${a*b}. How many dollars does one cost?`),
        a, L('Divide el costo entre la cantidad.', 'Divide the cost by the quantity.'), `$${a*b} ÷ ${b} = $${a}`);
    case 7: {
      const pct = practice ? [50,25,10,20,75][i] : 25;
      const total = a*20;
      return number(L(`¿Cuánto es el ${pct}% de ${total}?`,`What is ${pct}% of ${total}?`),
        pct*total/100, L(`Multiplica por ${pct} y divide entre 100.`,`Multiply by ${pct} and divide by 100.`),
        `${total} × ${pct} ÷ 100 = ${pct*total/100}`);
    }
    case 8:
      return number(`${b}x + ${a} = ${b*a+a}. x = ?`, a,
        L(`Resta ${a} a ambos lados. Luego divide entre ${b}.`,`Subtract ${a} from both sides. Then divide by ${b}.`),
        `x = (${b*a+a} − ${a}) ÷ ${b} = ${a}`);
    case 9:
      return number(`f(x) = ${b}x − ${a}. f(${a}) = ?`, b*a-a,
        L(`Sustituye x por ${a}.`,`Replace x with ${a}.`), `${b} × ${a} − ${a} = ${b*a-a}`);
    case 10:
      return solved(q(L(`x² = ${a*a}. ¿Cuáles son las soluciones reales?`,`x² = ${a*a}. What are the real solutions?`),
        `x = ±${a}`, [`x = ${a}`,`x = ±${a*a}`,'x = 0'],
        L('Busca las dos raíces, positiva y negativa.', 'Find both roots, positive and negative.')),
        `(−${a})² = ${a}² = ${a*a}`);
    case 11:
      return number(`2^${b} × 2^${a} = 2^k. k = ?`, a+b,
        L('Al multiplicar potencias de igual base, suma exponentes.', 'When multiplying powers with the same base, add exponents.'),
        `k = ${b} + ${a} = ${a+b}`);
    case 12: {
      const c = practice ? i+1 : 1;
      return number(`f(x) = ${c===1?'':c}x². f′(${a}) = ?`,2*c*a,
        L('Usa la regla de la potencia. La derivada de cx² es 2cx.', 'Use the power rule. The derivative of cx² is 2cx.'),
        `f′(x) = ${2*c}x. f′(${a}) = ${2*c} × ${a} = ${2*c*a}`);
    }
    default: throw new Error('Invalid grade');
  }
}

function numeric(text,answer,hint){return q(text,answer,[answer+1,answer+2,Math.max(0,answer-1)],hint);}

// Practice uses the original bank. Application adds a setting and mastery
// asks for a missing quantity. The final check samples all three formats.
function levelQuestions(g, level, visit) {
  const v = visit % 4;
  const items = makeMathRound(g, v);
  if (level <= 2) return items;
  return items.map((base,i) => {
    const kind = level === 5 ? [2,3,4,3,4][i] : level;
    if (kind === 2) return base;
    const a = i + 2 + v, b = i + 2;
    const problem = (es,en,n,hs,he,why) => ({
      ...numeric(L(es,en), n, L(hs,he)),
      explanation: L('¡Bien! ','Great! ') + why
    });
    if (g === -1) {
      const star = ['★','●','▲','■'][v];
      const other = v===0?'●':'★';
      const count = (i+v)%5+1;
      const row = star.repeat(count);
      const objects = kind===3 ? row+other : other+row.slice(0,1)+other+row.slice(1);
      return problem(`${objects}\n¿Cuántas figuras son ${star}?`,`${objects}\nHow many shapes are ${star}?`,count,
        `Cuenta solo ${star}.`,`Count only ${star}.`,row+' = '+count);
    }
    if (kind === 3) {
      const x = g===2 ? 10*a+b : g===0 ? i+1 : a+4;
      const y = g===2 ? 10*b+a : g===0 ? 1+(v+Math.floor(i/2))%4 : b;
      const p = [50,25,10,20,75][i];
      const root = 2 + 2*i + [0,1,4,5][v];
      const stories = [
        [`Hay ${'★'.repeat(x)} en una caja y ${'★'.repeat(y)} en otra. ¿Cuántas estrellas hay?`,`One box holds ${'★'.repeat(x)} and another holds ${'★'.repeat(y)}. How many stars in all?`],
        ...[1,2].map(()=>[`Tienes ${x} tarjetas y recibes ${y} más. ¿Cuántas tienes ahora?`,`You have ${x} cards and get ${y} more. How many do you have now?`]),
        [`Hay ${b} equipos de ${a} personas. ¿Cuántas personas juegan?`,`There are ${b} teams of ${a} players. How many players in all?`],
        [`Reparte ${a*b} fichas por igual entre ${b} personas. ¿Cuántas recibe cada una?`,`Share ${a*b} tokens equally among ${b} people. How many each?`],
        [`Caminas ${i+1}/${a+2} km y luego 2/${a+2} km. ¿Cuántos km recorres?`,`You walk ${i+1}/${a+2} km and then 2/${a+2} km. How many km in all?`],
        [`Una bici recorre ${a*b} km en ${b} horas. ¿Cuál es su velocidad media en km/h?`,`A bike covers ${a*b} km in ${b} hours. What is its average speed in km/h?`],
        [`Una bici de $${a*20} tiene ${p}% de descuento. ¿Cuánto ahorras?`,`A $${a*20} bike is ${p}% off. How many dollars do you save?`],
        [`Pagas $${a*b+a} por ${b} entradas del mismo precio. El total incluye un cargo de $${a}. ¿Cuánto cuesta cada entrada sin el cargo?`,`You pay $${a*b+a} for ${b} equal tickets including one $${a} fee. How much is each ticket before fees?`],
        [`Ganas ${b} puntos por vuelta y pierdes ${a} en total. ¿Cuántos puntos quedan tras ${a} vueltas?`,`Earn ${b} points per lap and lose ${a} in total. How many points remain after ${a} laps?`],
        [`La posición x de un robot cumple x² = ${root*root}. ¿Cuáles son sus dos posiciones posibles?`,`A robot’s position x satisfies x² = ${root*root}. What are its two possible positions?`],
        [`Hay 2^${b} cajas con 2^${a} piezas cada una. Si hay 2^k piezas, ¿cuánto vale k?`,`Each of 2^${b} boxes holds 2^${a} parts. If there are 2^k parts in all, what is k?`],
        [`Posición en metros: s(t) = ${i+1}t². ¿Velocidad en m/s cuando t = ${a} s?`,`Position in meters: s(t) = ${i+1}t². Find velocity in m/s at t = ${a} s.`]
      ];
      const item = {...base, text:L(...stories[g])};
      if (g===6) {
        item.hint=L('Divide la distancia entre las horas.','Divide distance by time.');
        item.explanation = `${a*b} ÷ ${b} = ${a} km/h`;
      }
      if (g===10) item.hint=L('Mira a ambos lados del cero.','Look on both sides of zero.');
      return item;
    }
    const missing = (text,n,es,en,why) => problem(text,text,n,es,en,why);
    if (g<=2) {
      const x = g===0 ? i+1 : g===1 ? a+4 : 10*a+b;
      const y = g===0 ? 1+(v+i)%4 : g===1 ? b+v : 10*b+a;
      return missing(`${g===0?'★'.repeat(x):x} + ? = ${x+y}`,y,'Cuenta hasta el total.','Count up to the total.',`${x+y} − ${x} = ${y}`);
    }
    switch(g) {
      case 3: return missing(`${b} × ? = ${a*b}`,a,'Divide el producto.','Divide the product.',`${a*b} ÷ ${b} = ${a}`);
      case 4: return missing(`? ÷ ${b} = ${a}`,a*b,'Invierte la división.','Undo the division.',`${a} × ${b} = ${a*b}`);
      case 5: return missing(`?/${a+3} + 2/${a+3} = ${a+2}/${a+3}`,a,'Resta los numeradores.','Subtract the numerators.',`${a+2} − 2 = ${a}`);
      case 6: return missing(`${b} km → ${a*b} min. ${b+1} km → ? min`,a*(b+1),'Calcula los minutos por km.','Find minutes per km.',`${a*b} ÷ ${b} × ${b+1} = ${a*(b+1)}`);
      case 7: return problem(`¿25% de qué número es ${a}?`,`25% of what number is ${a}?`,4*a,'Un cuarto por cuatro.','Multiply one quarter by four.',`4 × ${a} = ${4*a}`);
      case 8: return missing(`${b+1}x − ${a} = ${b*a}. x = ?`,a,'Suma antes de dividir.','Add before dividing.',`(${b*a} + ${a}) ÷ ${b+1} = ${a}`);
      case 9: return missing(`f(x) = ${b}x + 1. f(?) = ${b*a+1}`,a,'Resta uno y divide.','Subtract one and divide.',`(${b*a+1} − 1) ÷ ${b} = ${a}`);
      case 10: return missing(`x² + ${b} = ${a*a+b}. x > 0. x = ?`,a,'Aísla el cuadrado.','Isolate the square.',`√(${a*a+b} − ${b}) = ${a}`);
      case 11: return missing(`2^? × 2^${b} = 2^${a+b}`,a,'Resta los exponentes.','Subtract the exponents.',`${a+b} − ${b} = ${a}`);
      case 12: return missing(`f(x) = ${b}x². f′(?) = ${2*b*a}`,a,'Deriva y despeja x.','Differentiate and solve for x.',`${2*b}x = ${2*b*a}. x = ${a}`);
    }
  });
}

// Stable skill IDs keep progress independent of order and translation.
const mathMap = [
  ['more','next'], ['more','take'], ['take','tens'], ['take','tens'],
  ['share','area'], ['product','border'], ['volume','area'],
  ['triangle','temperature'], ['temperature','sale'], ['slope','square'],
  ['slope','linear'], ['square','linear'], ['growth','log'], ['growth','integral']
];
const skillLabels = {
  more:['Comparar grupos','Compare groups'], next:['Uno más','One more'],
  take:['Restar','Subtraction'], tens:['Decenas y unidades','Tens and ones'],
  share:['Repartir por igual','Equal sharing'], area:['Área de rectángulos','Rectangle area'],
  product:['Multiplicar por una cifra','Multiply by one digit'], border:['Perímetro','Perimeter'],
  volume:['Volumen','Volume'], triangle:['Área de triángulos','Triangle area'],
  temperature:['Enteros y temperatura','Integers and temperature'], sale:['Precio con descuento','Sale price'],
  slope:['Pendiente','Slope'], square:['Raíces cuadradas','Square roots'],
  linear:['Sucesiones aritméticas','Arithmetic sequences'], growth:['Crecimiento exponencial','Exponential growth'],
  log:['Logaritmos','Logarithms'], integral:['Integrales definidas','Definite integrals']
};

function skillRound(g,skill,stage,visit) {
  if (!skill) return levelQuestions(g,stage,visit);
  const v=visit%4;
  return Array.from({length:5},(_,i)=>{
    const mode=stage===5?[2,3,4,3,4][i]:stage;
    const inverse=mode===4;
    const a=i+2+v, b=i+2;
    // Choose between a direct question, an application and its inverse.
    function ask(direct,story,reverse,value,unknown,hint,back,proof) {
      const n=inverse?unknown:value;
      const text= inverse?reverse:mode===3?story:direct;
      const prompt=Array.isArray(text)?L(...text):text;
      const item=q(prompt,n,[n+1,n>1?n-1:n+3,n+2],L(...(inverse?back:hint)));
      item.explanation=L('¡Bien! ','Great! ')+proof;
      return item;
    }
    switch(skill) {
      case 'more': {
        const size=g<0?5:8;
        // Rotate through distinct pairs so neither symbol wins a whole round.
        const pairs=[];
        for(let low=1;low<size;low++){
          for(let high=low+1;high<=size;high++)pairs.push([low,high]);
        }
        const [small,big]=pairs[((5*v+i)*3)%pairs.length];
        const starWins=[0,2,3].includes((i+v)%5);
        const [x,y]=starWins!==inverse?[big,small]:[small,big];
        const row='★'.repeat(x)+'\n'+'●'.repeat(y);
        const question=inverse?L('¿Qué grupo tiene menos?','Which group has fewer?'):
          mode===3?L('¿De cuál hay más para repartir?','Which has more to share?'):
          L('¿Qué grupo tiene más?','Which group has more?');
        const answer=(x>y)!==inverse?'★':'●';
        return {...q(row+'\n'+question,answer,[answer==='★'?'●':'★'],L('Forma parejas. Mira qué sobra.','Make pairs. See what is left.')),
          explanation:`★ = ${x} · ● = ${y}`};
      }
      case 'next': {
        const n=(i+v)%5, dots='★'.repeat(n)||'0';
        return ask(`${dots} + ★ = ?`,[ `Tienes ${n} estrellas. Ganas una. ¿Cuántas hay?`,`You have ${n} stars. You earn one. How many now?`],
          `? + ★ = ${n+1}`,n+1,n,['Cuenta una más.','Count one more.'],['Cuenta una menos.','Count one less.'],`${n} + 1 = ${n+1}`);
      }
      case 'take': {
        const x=g===0?i+1:g===1?a+8:10*a+b, y=g===0?1+v%x:g===1?2+(2*i+v)%5:10+i;
        return ask(g===0?'★'.repeat(x)+' − '+'★'.repeat(y)+' = ?':`${x} − ${y} = ?`,
          [`Hay ${x} aves. Se van ${y}. ¿Cuántas quedan?`,`There are ${x} birds. ${y} fly away. How many remain?`],
          `? − ${y} = ${x-y}`,x-y,x,['Cuenta hacia atrás.','Count back.'],['Suma las que se fueron.','Add back those that left.'],`${x} − ${y} = ${x-y}`);
      }
      case 'tens': {
        const x=g===1?a:10+a, n=x*10+b;
        return ask([`${x} decenas y ${b} unidades`,`${x} tens and ${b} ones`],
          [`${x} bolsas de 10 y ${b} fichas sueltas. ¿Cuántas fichas?`,`${x} bags of 10 and ${b} loose tokens. How many tokens?`],
          `? × 10 + ${b} = ${n}`,n,x,['Cada decena vale 10.','Each ten is worth 10.'],['Quita las unidades y divide entre 10.','Remove the ones and divide by 10.'],`${10*x} + ${b} = ${n}`);
      }
      case 'share':
        return ask(`${a*b} ÷ ${b} = ?`,[`Reparte ${a*b} uvas entre ${b} niños por igual. ¿Cuántas por niño?`,`Share ${a*b} grapes equally among ${b} children. How many each?`],
          `? ÷ ${b} = ${a}`,a,a*b,['Forma grupos iguales.','Make equal groups.'],['Multiplica.','Multiply.'],`${a} × ${b} = ${a*b}`);
      case 'product': {
        const x=a*10+3;
        return ask(`${x} × ${b} = ?`,[`${b} cajas de ${x} libros. ¿Cuántos libros?`,`${b} boxes of ${x} books. How many books?`],
          `? × ${b} = ${x*b}`,x*b,x,['Multiplica decenas y unidades.','Multiply tens and ones.'],['Divide el total.','Divide the total.'],`${10*a*b} + ${3*b} = ${x*b}`);
      }
      case 'area': case 'triangle': case 'volume': case 'border': {
        const x=skill==='triangle'?2*a:g===5&&skill==='area'?a+10:a;
        const [shape,unit,formula,n,proof]={
          area:[L('Rectángulo','Rectangle'),'cm²','A = b × h',x*b,`${x} × ${b}`],
          triangle:[L('Triángulo (base × altura)','Triangle (base × height)'),'cm²','A = b × h ÷ 2',x*b/2,`${x} × ${b} ÷ 2`],
          volume:[L('Prisma rectangular','Rectangular prism'),'cm³','V = l × w × h',x*b*3,`${x} × ${b} × 3`],
          border:[L('Rectángulo','Rectangle'),'cm','P = 2(a + b)',2*(x+b),`2 × (${x} + ${b})`]
        }[skill];
        const dims=' × '+b+(skill==='volume'?' × 3':'');
        const goal={area:['área','area'],triangle:['área','area'],border:['perímetro','perimeter'],volume:['volumen','volume']}[skill];
        const obj={area:['alfombra','rug'],triangle:['bandera','flag'],border:['foto','photo'],volume:['caja','box']}[skill];
        const label=L(...goal);
        return ask(`${shape} · ${x}${dims} cm. ${label} = ? ${unit}`,
          [`${shape} · Una ${obj[0]} mide ${x}${dims} cm. ¿Cuál es su ${label} en ${unit}?`,`${shape} · A ${obj[1]} measures ${x}${dims} cm. Find its ${label} in ${unit}.`],
          `${shape} · ?${dims} cm. ${label} = ${n} ${unit}`,n,x,[formula,formula],[formula,formula],`${proof} = ${n} ${unit}`);
      }
      case 'temperature': {
        const x=2*b+v;
        return ask(`−${a} + ${x} = ?`,[`A −${a} °C sube ${x} °C. ¿Temperatura final?`,`It is −${a} °C and warms by ${x} °C. Final temperature?`],
          `−${a} + ? = ${x-a}`,x-a,x,['Avanza a la derecha desde el negativo.','Move right from the negative number.'],['Suma la distancia hasta cero.','Include the distance to zero.'],`−${a} + ${x} = ${x-a}`);
      }
      case 'sale': {
        const pct=[10,20,25,50,75][i], x=a*20,n=x*(100-pct)/100;
        return ask([`$${x} menos ${pct}%. ¿Precio final?`,`$${x} minus ${pct}%. Final price?`],
          [`Una mochila de $${x} tiene ${pct}% de descuento. ¿Cuánto pagas?`,`A $${x} backpack is ${pct}% off. How much do you pay?`],
          `$${x} − ?% × $${x} = $${n}`,n,pct,['Calcula el porcentaje que pagas.','Find the percentage you pay.'],['Divide el ahorro entre el precio inicial.','Divide savings by original price.'],`${x} × ${100-pct}/100 = ${n}`);
      }
      case 'slope': {
        const y=a*b+1;
        return ask([`Pendiente entre (1, 1) y (${b+1}, ${y})`,`Slope through (1, 1) and (${b+1}, ${y})`],
          [`Una rampa sube ${a*b} cm en ${b} cm horizontales. ¿Pendiente?`,`A ramp rises ${a*b} cm over ${b} horizontal cm. Slope?`],
          `(1, 1), (${b+1}, ?) · m = ${a}`,a,y,['Divide el cambio vertical entre el horizontal.','Divide rise by run.'],['Multiplica la pendiente por el avance y suma 1.','Multiply slope by run and add 1.'],`(${y} − 1) ÷ ${b} = ${a}`);
      }
      case 'square': {
        const x=g===10?a+10:a;
        return ask(`√${x*x} = ?`,[`Cuadrado de ${x*x} cm². ¿Lado en cm?`,`Square of area ${x*x} cm². Side in cm?`],
          `√? = ${x}`,x,x*x,['Busca dos factores iguales.','Find equal factors.'],['Eleva al cuadrado.','Square the number.'],`${x} × ${x} = ${x*x}`);
      }
      case 'linear': {
        const x=g===9?1:10, steps=b+1, n=x+a*steps;
        return ask(`${x}, ${x+a}, ${x+2*a}, …  a₁ = ${x}, a(${steps+1}) = ?`,
          [`Ahorras $${a} por semana. Empiezas con $${x}. ¿Total tras ${steps} semanas?`,`Save $${a} each week starting with $${x}. Total after ${steps} weeks?`],
          `${x} + ? × ${a} = ${n}`,n,steps,['Suma la diferencia por cada paso.','Add the difference each step.'],['Resta el inicio y divide.','Subtract the start and divide.'],`${x} + ${steps} × ${a} = ${n}`);
      }
      case 'growth': case 'log': {
        const base=skill==='growth'&&g===12?3:2, n=base**a, logarithm=skill==='log';
        const direct=logarithm?`log₂(${n}) = ?`:`${base}^${a} = ?`;
        const story=logarithm?[`Desde 1, ¿cuántas duplicaciones producen ${n}?`,`Starting at 1, how many doublings reach ${n}?`]:
          [`Un punto se convierte en ${base} por paso. Desde 1, ¿cuántos hay tras ${a} pasos?`,`Each dot becomes ${base} per step. Starting at 1, how many after ${a} steps?`];
        return ask(direct,story,logarithm?`log₂(?) = ${a}`:`${base}^? = ${n}`,logarithm?a:n,logarithm?n:a,
          ['Multiplica la base repetidamente.','Multiply by the base repeatedly.'],['Relaciona potencia y exponente.','Connect the power and exponent.'],`${base}^${a} = ${n}`);
      }
      case 'integral':
        return ask(`∫ [0, ${a}] 2x dx = ?`,[`Velocidad 2t m/s. ¿Metros recorridos de 0 a ${a} s?`,`Speed is 2t m/s. Meters traveled from 0 to ${a} s?`],
          `∫ [0, k] 2x dx = ${a*a}. k > 0. k = ?`,a*a,a,['Una primitiva es x².','An antiderivative is x².'],['Busca la raíz positiva.','Find the positive root.'],`${a}² − 0² = ${a*a}`);
      default: throw new Error('Unknown math skill');
    }
  });
}
