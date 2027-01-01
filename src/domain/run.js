import {
  ADVENTURE as A,
  HELPERS,
  HEROES,
  PROGRESS,
  RELICS,
} from "./balance.js";
import { drawBlock } from "./blocks.js";
import { PHRASES } from "./phrases.js";
import { makeMap, shapeOf } from "./map.js";
import { topicOf } from "./topics.js";
import { draw, drawMany } from "./words.js";
import { createRng, pick, shuffle } from "../engine/rng.js";

/* Reglas de una partida de Aventura, sin interfaz. `run` es un objeto plano que se guarda en localStorage. */
const mapFor = (seed, biomes, zone) =>
  makeMap(seed, zone, shapeOf(biomes.at(-1)), zone < biomes.length - 1);
export const newRun = ({
  seed,
  lang,
  level,
  hero = "lete",
  biome,
  open = A.biomes,
  topic = "",
}) => {
  const end =
    topicOf(topic)?.biome ??
    biome ??
    Math.floor(createRng(`${seed}-biomes`)() * open);
  const biomes = Array(A.rounds[end]).fill(end); // uno por ronda. Las partidas guardadas de antes pueden mezclar varios
  return {
    seed,
    lang,
    level,
    hero,
    biomes,
    topic,
    zone: 0,
    map: mapFor(seed, biomes, 0),
    row: -1,
    col: 0,
    path: [],
    lives: HEROES[hero].lives,
    maxLives: HEROES[hero].lives,
    coins: 0,
    helpers: [],
    relics: [],
    words: 0,
    errors: 0,
  };
};
/* partidas guardadas antes de que hubiera héroes, biomas al azar y temas */
export const upgrade = (run) =>
  run && { hero: "lete", biomes: [0, 1, 2], topic: "", ...run };
export const biomeOf = (run) => run.biomes[run.zone];
/* paisaje (biomas/), boss y minijefe (luchadores/) de la ronda: los del tema, si la partida tiene uno */
export const landOf = (run) => topicOf(run.topic)?.land ?? biomeOf(run) + 1;
export const bossOf = (run) => run.topic || String(biomeOf(run) + 1);
export const miniOf = (run) => {
  const minis = topicOf(run.topic)?.minis;
  return minis?.length ? pick(minis, createRng(`${run.seed}-mini`)) : "";
};
/* palabra para la partida: con tema, salen de él */
export const drawFor = (run, buckets, used) =>
  draw(run.lang, buckets, used, Math.random, new Date(), run.topic);
/* partida de una sola ronda: su dificultad y su experiencia dependen del bioma, no de la zona */
export const isSolo = (run) => run.biomes.length === 1;
const tierOf = (run) => (isSolo(run) ? biomeOf(run) : run.zone);
const speedOf = (run) => (isSolo(run) ? A.soloSpeed : A.zoneSpeed)[tierOf(run)];
export const xpOf = (run) =>
  (isSolo(run) ? PROGRESS.soloXp : PROGRESS.zoneXp)[tierOf(run)];
export const slotsOf = (run) => HEROES[run.hero].slots;
export const has = (run, relic) => run.relics.includes(relic);
export const rngFor = (run, tag) =>
  createRng(`${run.seed}-${run.zone}-${run.row}-${run.col}-${tag}`);

export const reachable = (run) => {
  const next = run.row + 1;
  const cols =
    run.row < 0
      ? run.map.rows[0].map((_, i) => i)
      : run.map.edges[run.row]
          .filter(([from]) => from === run.col)
          .map(([, to]) => to);
  return cols.map((col) => ({ row: next, col, kind: run.map.rows[next][col] }));
};
/* mapa intermedio de una ruta: sin boss. atExit: ya se está en su último nodo */
export const hasExit = (run) => run.map.rows.at(-1)[0] !== "boss";
export const atExit = (run) =>
  hasExit(run) && run.row === run.map.rows.length - 1;
export const enter = (run, { row, col }) => {
  run.row = row;
  run.col = col;
  run.path.push(col);
};
export const nextZone = (run) => {
  if (run.zone + 1 >= run.biomes.length) return false;
  run.zone++;
  Object.assign(run, {
    map: mapFor(run.seed, run.biomes, run.zone),
    row: -1,
    col: 0,
    path: [],
  });
  return true;
};

export const earn = (run, n) => {
  const got = Math.round(n * (has(run, "purse") ? RELICS.purse.mult : 1));
  run.coins += got;
  return got;
};
export const priceOf = (run, base) =>
  Math.round(base * (has(run, "coupon") ? RELICS.coupon.mult : 1));
export const canAdd = (run, id) =>
  run.helpers.length < slotsOf(run) || run.helpers.some((h) => h.id === id);
export const addHelper = (run, id) => {
  if (!canAdd(run, id)) return false;
  const uses = HELPERS[id].uses + (has(run, "bag") ? 1 : 0);
  const own = run.helpers.find((h) => h.id === id);
  if (own) own.uses += uses;
  else run.helpers.push({ id, uses });
  return true;
};
export const spendHelper = (run, id) => {
  const own = run.helpers.find((h) => h.id === id);
  if (!own) return;
  own.uses--;
  if (own.uses <= 0) run.helpers = run.helpers.filter((h) => h !== own);
};
export const heal = (run) => {
  run.lives = Math.min(run.maxLives, run.lives + 1);
};
export const addRelic = (run, id) => {
  if (has(run, id)) return;
  run.relics.push(id);
  if (id === "heart") {
    run.maxLives++;
    run.lives++;
  }
};
export const offerRelics = (run, n, rng) =>
  shuffle(
    Object.keys(RELICS).filter((id) => !has(run, id)),
    rng,
  ).slice(0, n);

/* textos y enemigo de cada batalla */
export const battleTokens = (run, kind, rng) => {
  const { epic, boss } = PHRASES[run.lang].topics[run.topic] || PHRASES[run.lang];
  switch (kind) {
    case "boss":
      return pick(run.topic ? boss : boss[biomeOf(run)], rng).split(" ");
    case "mini":
      return drawMany(run.lang, Array(6).fill("b"), rng, new Date(), run.topic);
    case "hard":
      return shuffle(epic, rng).slice(0, 2).join(" ").split(" ");
    default:
      return pick(epic, rng).split(" ");
  }
};
/* mete bloques de color entre las palabras de una batalla. blocks: posición → { text, bg, ink } */
export const addBlocks = (run, kind, tokens, rng) => {
  const list = [...tokens],
    blocks = {};
  if (kind !== "battle" && kind !== "hard") return { tokens: list, blocks };
  const n = A.fightBlocks[tierOf(run)].filter((p) => rng() < p).length;
  /* uno por cada trozo de la frase, nunca al principio ni al final */
  for (let i = n - 1; i >= 0; i--) {
    const size = (tokens.length - 1) / n;
    list.splice(
      1 + Math.floor((i + rng()) * size),
      0,
      drawBlock(run.lang, [], rng),
    );
  }
  list.forEach((w, i) => {
    if (w.text) {
      blocks[i] = w;
      list[i] = w.text;
    }
  });
  return { tokens: list, blocks };
};
/* poderes que usará un boss, en orden: ink (tapa letras) · rush (corre) · wall (bloque que no suma recorrido) y, a mitad de la pelea, shots (modo disparos) */
export const bossPowers = (rng) => {
  const [first, ...rest] = shuffle(["ink", "rush", "wall"], rng);
  return [first, "shots", ...rest].slice(0, A.boss.at.length);
};
/* ritmo de lo que cae (wall · shots): baja y sale más rápido según el nivel y la zona */
export const fallFor = (run, kind) => {
  const k = A.levels[run.level] * speedOf(run);
  return { fallMs: A[kind].fallMs / k, gapMs: A[kind].gapMs / k };
};
export const enemyFor = (run, kind) => {
  const wpm =
    A.wpm[kind] *
    A.levels[run.level] *
    speedOf(run) *
    (1 + A.rowSpeed * Math.max(0, run.row));
  return {
    cps: ((wpm * 5) / 60) * (has(run, "anchor") ? RELICS.anchor.mult : 1),
    delay: has(run, "boots") ? RELICS.boots.ms : 0,
  };
};
