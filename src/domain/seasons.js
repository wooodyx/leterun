/* Palabras por temporada: 12 meses y fechas especiales. draw() (words.js) las mezcla con las de siempre.
   Los temas no dependen del clima, porque las estaciones van al revés en cada hemisferio.
   Cada lista necesita palabras de los cuatro largos (s, m, l, b) y con iniciales variadas: lo comprueba la prueba. */

export const MONTHS = [
  { id: 'viajes', // enero
    es: `ruta tren mapa guía avión bus visa hora meta paso taxi lejos maleta puente camino boleto equipaje destino hotel puerto mochila
      aduana frontera pasaporte itinerario aeropuerto excursión kilómetro brújula calendario propósito comienzo llegada
      vehículo estación turista extranjero bienvenida navegación trayectoria descubrimiento`,
    en: `trip road map bus visa gate taxi plan goal walk inn jet ticket luggage bridge airport hotel station journey customs pilot
      compass village suitcase passport calendar frontier vacation explorer departure itinerary adventurer wanderlust
      destination backpacker navigation expedition overnight motorway resolution` },
  { id: 'carnaval', // febrero
    es: `baile capa tul gala risa coro eco lazo rey pito disfraz máscara comparsa desfile pluma carroza tambor fiesta música alegría
      brillo payaso serpentina confeti lentejuela maquillaje acordeón marioneta zancos trompeta bailarina orquesta vestuario
      espectáculo purpurina percusión improvisar tradiciones extravagante coreografía`,
    en: `mask drum band gown joke king ruby hat vest feather parade dance costume glitter jester trumpet music laughter ribbon
      cheerful acrobat float puppet confetti accordion sequined orchestra festival musician streamers spectacle
      masquerade performance tambourine choreography extravagant improvised percussion` },
  { id: 'naturaleza', // marzo
    es: `río lago agua musgo ave rana nido tigre valle selva arena bosque semilla cascada helecho orquídea jaguar iguana colibrí
      manantial humedad cueva tortuga libélula mamífero ecosistema naturaleza biodiversidad vegetación orangután pradera
      oruga laguna tucán kiwi frailejón hormiga salamandra exploradores fauna zorro`,
    en: `lake pond frog moss bird reed wolf deer cave tree jaguar valley river meadow iguana otter beaver tortoise canyon lizard
      forest hedgehog dragonfly woodland squirrel kingfisher ecosystem biodiversity vegetation orangutan rainforest
      butterfly salamander chameleon marshland` },
  { id: 'libros', // abril
    es: `hoja tomo tema rima lema papel verso libro tinta autor prosa cuento fábula novela lectura página poesía escritor editorial
      capítulo prólogo leyenda título imprenta narrador personaje ortografía biblioteca literatura manuscrito diccionario
      ilustración argumento enciclopedia vocabulario ensayo epílogo ficción misterio borrador`,
    en: `book page poem ink tale word rhyme verse novel author fable legend title reader library chapter prologue epilogue
      writer editor margin grammar sentence vocabulary manuscript dictionary literature illustrator encyclopedia narrator
      character paperback bookshelf notebook zine quote essay hero plot storyteller` },
  { id: 'jardin', // mayo
    es: `flor rosa raíz polen miel lila hoja abeja tulipán jazmín dalia clavel girasol violeta maceta regadera jardín pétalo
      margarita lavanda orquídea hortensia amapola césped semilla invernadero mariposa narciso cosecha enredadera abono
      tallo azucena fertilizante ornamental florecimiento bugambilia polinización uva parra`,
    en: `rose bud stem root seed lily vine bee pot soil tulip daisy violet orchid garden petal jasmine pollen honey lavender
      sunflower marigold hydrangea greenhouse butterfly daffodil watering harvest compost wheelbarrow pollination
      fertilizer honeysuckle blossoming gardening iris nectar ivy flourishing` },
  { id: 'musica', // junio
    es: `voz nota arpa solo coro dúo bajo lira tono ritmo piano violín flauta canción melodía concierto guitarra batería saxofón
      armonía trompeta orquesta partitura clarinete micrófono escenario tambor ópera estribillo instrumento compositor
      intérprete violonchelo xilófono jazz balada himno kazoo altavoz metrónomo`,
    en: `song note harp bass drum lyre duet tune alto jazz piano violin flute guitar melody rhythm concert trumpet chorus
      harmony singer organ keyboard saxophone clarinet orchestra composer microphone instrument xylophone performance
      loudspeaker percussion symphony metronome encore ukulele ballad accordionist headphones` },
  { id: 'playa', // julio
    es: `mar sol ola pez isla coco remo agua red ancla playa arena buceo surf marea delfín sombrilla castillo gaviota caracol
      ballena océano palmera velero toalla helado coral medusa salvavidas chapuzón nadador cangrejo bronceador archipiélago
      submarinismo embarcación vacaciones tiburón estrella horizonte faro zambullida`,
    en: `sea sun wave fish crab surf reef boat sail tide kelp beach ocean shell dolphin coral island palm towel lagoon anchor
      whale seagull swimmer umbrella sandcastle snorkel lifeguard jellyfish starfish coastline sunglasses archipelago
      underwater catamaran hammock icecream vacation paddling lighthouse` },
  { id: 'cielo', // agosto
    es: `luz luna sol aire nube astro cometa viento globo planeta estrella eclipse órbita galaxia satélite cohete meteoro
      universo telescopio astronauta constelación gravedad zodíaco asteroide atmósfera horizonte nebulosa brisa huracán
      lucero cosmos vuelo águila trasbordador observatorio firmamento interestelar júpiter marte saturno`,
    en: `sky moon star wind kite mars dawn orb glow comet planet rocket galaxy orbit eclipse cloud gravity nebula balloon
      universe asteroid telescope satellite astronaut meteorite horizon starlight atmosphere constellation observatory
      interstellar spacecraft zenith jupiter hurricane venus lunar thermosphere supernova` },
  { id: 'escuela', // septiembre
    es: `aula tiza lupa dato idea regla lápiz examen cuaderno escuela maestro alumno pizarra recreo ciencia número fórmula
      historia geografía química biología física laboratorio experimento matemáticas calculadora microscopio estudiante
      universidad aprendizaje tarea mochila borrador pregunta respuesta goma teoría ábaco uniforme inteligencia`,
    en: `desk exam idea quiz chalk ruler pencil eraser school teacher notebook science history number formula biology physics
      chemistry geography laboratory experiment calculator microscope university mathematics education backpack question
      homework student lesson theory abacus knowledge classroom intelligence data glue unit lens` },
  { id: 'misterio', // octubre
    es: `pista clave robo lupa reto bruma enigma secreto sombra misterio detective testigo huella código candado pasadizo
      laberinto sospecha coartada medianoche acertijo mensaje sótano niebla archivo farol jeroglífico investigación
      desaparición sospechoso criptograma interrogatorio evidencia oscuridad ruido eco gris velo urna hilo`,
    en: `clue fog lock code dark key echo veil riddle secret shadow mystery detective witness enigma puzzle suspect evidence
      midnight labyrinth footprint passage cellar archive lantern message cipher hieroglyph investigate disappearance
      cryptogram fingerprint interrogation unexplained whisper alibi trapdoor jewel obscure` },
  { id: 'cocina', // noviembre
    es: `pan sal ajo olla maíz café arroz té uva kiwi queso horno receta cuchara cebolla canela tomate pimienta chocolate mermelada
      sartén azúcar harina galleta almuerzo ensalada jengibre vainilla mantequilla cocinero aguacate orégano ingrediente
      gastronomía refrigerador restaurante desayuno licuadora limón zanahoria empanada yogur berenjena`,
    en: `salt rice corn oven fork soup lime jam kiwi bread recipe spoon onion garlic cinnamon tomato pepper chocolate marmalade
      vanilla sugar flour cookie lunch salad ginger butter avocado oregano ingredient restaurant breakfast blender lemon
      yogurt eggplant gastronomy refrigerator blueberries dumpling kitchen nutmeg pancakes strawberry` },
  { id: 'reencuentro', // diciembre
    es: `casa cena foto vela mesa año risa unión abrazo familia abuela hermano regalo recuerdo brindis invitado chimenea cobija
      luces nostalgia gratitud sorpresa juguete música velada tarjeta hogar encuentro tradición generosidad celebración
      aniversario reconciliación compartir fotografía esperanza nieto primo bufanda deseo`,
    en: `home hug gift toast card meal wish year kin aunt family dinner candle cousin sister brother memory guest blanket
      fireplace nostalgia gratitude surprise photograph tradition generosity celebration anniversary togetherness
      reunion keepsake grandma laughter invitation welcome joyful postcard evening storytelling` },
]

/* from y to son [mes, día], ambos incluidos; una fecha puede cruzar el fin de año. Si dos coinciden, vale la primera */
export const EVENTS = [
  { id: 'anoNuevo', from: [12, 31], to: [1, 2],
    es: `año uvas reloj meta doce cena brindis abrazo enero propósito medianoche campanada fiesta deseo comienzo champán calendario
      pirotecnia celebración oportunidad renovación futuro víspera sueños luces invitados optimismo`,
    en: `year goal wish hug noon toast clock january midnight countdown fireworks party sparkler calendar resolution celebration
      beginning opportunity confetti future eve dream cheers renewal optimistic noisemaker serpentine balloons` },
  { id: 'sanValentin', from: [2, 12], to: [2, 14],
    es: `amor beso cita rosa novio pareja cariño abrazo corazón cupido carta bombón ternura romance serenata chocolate enamorado
      flechazo poema dulzura apasionado sentimiento declaración inolvidable mirada juntos`,
    en: `love kiss rose date hug poem heart cupid couple letter darling romance tender arrow valentine chocolate affection
      serenade sweetheart admiration passionate unforgettable bouquet embrace` },
  { id: 'mujer', from: [3, 7], to: [3, 9],
    es: `voz ley paz lucha mujer fuerza igualdad derecho respeto libertad valiente científica líder ingeniera pionera equidad justicia
      historia inspiración hermandad sufragio independencia participación oportunidad marcha voto hija arte alma valentía autonomía solidaridad`,
    en: `vote law hope voice woman leader rights equal respect freedom justice courage pioneer scientist engineer equality
      sisterhood inspiration suffrage independence determination opportunity march unity history womanhood advocate solidarity heroine` },
  { id: 'tierra', from: [4, 21], to: [4, 23],
    es: `agua aire flor mar tierra árbol planeta océano bosque clima reciclar energía semilla especies glaciar naturaleza
      reforestar ecológico renovable biodiversidad contaminación sostenible cuidado oxígeno río sol cascada humedales atmósfera`,
    en: `tree air soil rain earth ocean planet forest climate recycle energy glacier species wildlife renewable ecological
      biodiversity sustainable conservation environment oxygen nature compost wetlands mountain ecosystem` },
  { id: 'trabajo', from: [5, 1], to: [5, 1],
    es: `obra pala taza rol oficio equipo trabajo jornada obrero salario descanso sindicato taller enfermera carpintero derechos
      solidaridad herramienta electricista agricultor martillo unión esfuerzo casco`,
    en: `work tool job nail union labor worker wages helmet hammer builder nurse carpenter teamwork workshop electrician
      solidarity craftsmanship firefighter farmer rest overtime engineer effort` },
  { id: 'amistad', from: [7, 29], to: [7, 31],
    es: `amigo risa café hola trato juego charla lealtad confianza abrazo cómplice compañero aventura secreto apoyo amistad
      compañerismo sinceridad complicidad inseparable carcajada mensaje visita unión reír dúo par generosidad solidaridad bienvenida simpatía hermanos diversión`,
    en: `pal chat joke hug team game buddy loyal trust friend secret laughter support kindness companion adventure
      friendship inseparable understanding camaraderie message visit honesty teamwork closeness playmates togetherness generosity` },
  { id: 'paz', from: [9, 20], to: [9, 22],
    es: `paz luz calma olivo mano paloma diálogo acuerdo armonía respeto perdón bandera tolerancia esperanza hermandad naciones
      silencio reconciliación convivencia entendimiento solidaridad puente justicia voz`,
    en: `calm dove hand olive peace unity truce bridge harmony dialogue respect justice tolerance agreement listening nations
      reconciliation understanding coexistence solidarity forgive kindness hope` },
  { id: 'halloween', from: [10, 24], to: [10, 31],
    es: `bruja gato luna capa miedo grito tumba dulce araña susto momia vampiro zombi fantasma calabaza esqueleto calavera
      telaraña pesadilla murciélago escalofrío embrujado hechizo caramelo disfraz cementerio escalofriante oscuridad lobo
      monstruo hombrelobo inframundo`,
    en: `bat owl fear moon tomb witch ghost candy spider mummy zombie vampire pumpkin skeleton costume haunted monster
      cauldron nightmare graveyard broomstick spooky eerie werewolf frightening jackolantern scarecrow trick
      underworld creepy howl bone` },
  { id: 'muertos', from: [11, 1], to: [11, 2],
    es: `vela alma pan foto flor altar ofrenda calavera catrina recuerdo incienso familia papel tradición memoria ancestros
      cempasúchil esqueleto maquillaje celebración homenaje eternidad antepasados mariachi luna cena mariposas tradiciones veladora`,
    en: `soul bone photo altar candle skull marigold memory incense family tradition ancestors offering skeleton celebration
      remembrance generations eternity papercut music bread homage underworld lantern butterfly procession cake moon veil` },
  { id: 'navidad', from: [12, 16], to: [12, 26],
    es: `reno pino nieve vela luz cena noel regalo trineo estrella pesebre villancico navidad campana árbol duende guirnalda
      galleta turrón muñeco bastón juguete chimenea aguinaldo nochebuena decoración iluminación bufanda ángel jengibre
      generosidad esfera mágico`,
    en: `elf snow pine bell star sled gift santa candle sleigh reindeer ornament carol stocking mistletoe wreath cookie
      snowman angel chimney garland decoration gingerbread nutcracker snowflake eggnog toy tinsel illuminated jingle
      wrapping holiday` },
]

const inRange = (day, { from, to }) => {
  const a = from[0] * 100 + from[1], b = to[0] * 100 + to[1]
  return a <= b ? day >= a && day <= b : day >= a || day <= b
}

/* temas de un día, del más al menos específico: la fecha especial, si la hay, y el mes. Usa la fecha del equipo */
export const themesOf = (date = new Date()) => {
  const month = date.getMonth(), day = (month + 1) * 100 + date.getDate()
  const event = EVENTS.find(e => inRange(day, e))
  return event ? [event, MONTHS[month]] : [MONTHS[month]]
}
