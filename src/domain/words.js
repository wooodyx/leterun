import { initial } from "../engine/typing.js";
import { pick } from "../engine/rng.js";
import { SEASON } from "./balance.js";
import { TOPICS } from "./topics.js";
import { EVENTS, MONTHS, themesOf } from "./seasons.js";

const ES = `
sol mar luz pan río gato nube faro café vino pez oro isla dedo hilo jugo kilo lana mapa nido ojo pato rama seda tren uva voz yate
zona ola bota cima duna eje foca gris hoja imán lobo miel raíz oso útil arco alma beso cruz diez flor grúa haz jade león mano
camión árbol bosque dragón espejo fuerza héroe jardín música noche océano piedra química sombra tambor último volcán yegua zapato
corazón águila brújula espada flecha gigante halcón índigo jinete limón mágico nácar ópera pirata quinto rincón sótano tímido umbral
víbora ñandú isleño queso kiosco lechuza
aventura cangrejo diamante elefante fantasma guitarra horizonte invierno jardinero kilómetro mariposa navegante obstáculo paraguas
quebrada relámpago serpiente teléfono universo valentía zanahoria triángulo espíritu brillante catálogo película náufrago hechicero
fortaleza pingüino linterna murmullo armadura luciérnaga
murciélago electricidad constelación astronómico bibliotecario catástrofe desesperación enciclopedia fotosíntesis geográfico
hipopótamo imaginación jurisdicción kilométrico laberíntico metamorfosis navegación observatorio paralelogramo quirúrgico
resurrección supersónico termómetro ultravioleta vertiginoso`;
const EN = `
sun sea joy ant oak map key fox gem hat ice jar kite lamp moon nest owl pond quiz rain star tree urn vine wolf yarn zinc arch bear
coin dusk echo fern gate hill iron jump king leaf mist navy opal path rose sand tide unit veil wind zone
anchor bridge castle dragon ember forest garden hammer island jungle kettle ladder marble needle ocean pirate quiver river shadow
temple unicorn valley window yellow zephyr arrow breeze candle desert engine falcon goblin harbor insect jacket kingdom lantern mirror
nectar orchid pepper quarry ribbon silver thunder uncover violet whisper
backpack campfire daydream elephant firewood gardener headland imagined jeweller keyboard labyrinth midnight navigate obstacle
passenger quicksand rainstorm starlight telescope umbrella volcanoes waterfall yesterday zoologist alligator blueprint chemistry
dangerous evergreen frostbite graveyard hurricane invisible
archaeology breathtaking constellation determination electricity friendship grasshopper hippopotamus imagination jurisdiction
kaleidoscope lighthouse metamorphosis nightingale observatory perseverance questionable resurrection superstition thermometer
underground ventriloquist wilderness xylophones yellowhammer`;

/* s: 2-4 letras · m: 5-7 · l: 8-9 · b: 10 o más (boss) */
export const bucketOf = (w) => {
  if (w.length < 5) return "s";
  if (w.length < 8) return "m";
  return w.length < 10 ? "l" : "b";
};
const parse = (text) => {
  const out = { s: [], m: [], l: [], b: [] };
  for (const w of new Set(text.trim().split(/\s+/))) out[bucketOf(w)].push(w);
  return out;
};
export const WORDS = { es: parse(ES), en: parse(EN) };
/* id del tema (mes o fecha especial) → sus palabras, agrupadas igual que WORDS */
export const THEMED = Object.fromEntries(
  [...MONTHS, ...EVENTS].map((t) => [
    t.id,
    { es: parse(t.es), en: parse(t.en) },
  ]),
);

/* id del tema de una partida (topics.js) → sus palabras */
export const TOPIC_WORDS = Object.fromEntries(
  TOPICS.map((x) => [x.id, { es: parse(x.es), en: parse(x.en) }]),
);

/* saca una palabra cuya inicial no esté ya en pantalla. Prueba primero los temas del día y, si no toca o no hay, las de siempre.
   topic: tema de la partida; sus palabras van antes que todas */
export const draw = (
  lang,
  buckets,
  used = [],
  rng = Math.random,
  date = new Date(),
  topic = "",
) => {
  const taken = new Set(used.map(initial));
  const bucket = pick([...buckets], rng);
  const freeIn = (words) =>
    words[bucket].filter((w) => !taken.has(initial(w)));
  const own = topic ? freeIn(TOPIC_WORDS[topic][lang]) : [];
  if (own.length) return pick(own, rng);
  for (const { id } of themesOf(date)) {
    const themed = freeIn(THEMED[id][lang]);
    if (rng() < SEASON.share && themed.length) return pick(themed, rng);
  }
  const free = freeIn(WORDS[lang]);
  if (free.length) return pick(free, rng);
  return pick(
    Object.values(WORDS[lang])
      .flat()
      .filter((w) => !taken.has(initial(w))),
    rng,
  );
};
export const drawMany = (lang, bucketList, rng = Math.random, date, topic) => {
  const out = [];
  for (const b of bucketList) out.push(draw(lang, b, out, rng, date, topic));
  return out;
};
