import { RACE } from "../domain/balance.js";
import { POWERS } from "../domain/race.js";

/* Todo mensaje de red puede venir manipulado: aquí se reduce a campos conocidos con tipo y rango.
   Un mensaje desconocido o mal formado devuelve null. */
const num = (v, min, max) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
const int = (v, min, max) => Math.round(num(v, min, max));
export const cleanName = (v) =>
  String(typeof v === "string" ? v : "")
    .replace(/[\p{C}\s]+/gu, " ")
    .trim()
    .slice(0, 14);
const lang = (v) => (v === "en" ? "en" : "es");
const power = (v) => (Object.hasOwn(POWERS, String(v)) ? String(v) : null);
const list = (v) => (Array.isArray(v) ? v.slice(0, RACE.max) : []);
const id = (v) => int(v, 0, 999);

/* invitado → anfitrión */
export const cleanFromGuest = (m) => {
  switch (m?.t) {
    case "hello":
      return {
        t: "hello",
        v: int(m.v, 0, 999),
        name: cleanName(m.name),
        lang: lang(m.lang),
      };
    case "lang":
      return { t: "lang", lang: lang(m.lang) };
    case "w":
      return { t: "w", d: int(m.d, 0, RACE.total), len: int(m.len, 0, 20) };
    case "f":
      return {
        t: "f",
        i: int(m.i, 0, RACE.forks),
        pick: String(m.pick).slice(0, 8),
      };
    case "u":
      return { t: "u" };
    case "pong":
      return { t: "pong" };
    default:
      return null;
  }
};

/* anfitrión → invitado */
export const cleanFromHost = (m) => {
  switch (m?.t) {
    case "welcome":
      return { t: "welcome", id: id(m.id) };
    case "refused":
      return {
        t: "refused",
        why: ["full", "busy", "version"].includes(m.why) ? m.why : "busy",
      };
    case "lobby":
      return {
        t: "lobby",
        players: list(m.players).map((p) => ({
          id: id(p?.id),
          color: int(p?.color, 0, RACE.max - 1),
          name: cleanName(p?.name),
          lang: lang(p?.lang),
        })),
      };
    case "start":
      return {
        t: "start",
        seed: String(m.seed).slice(0, 20),
        inMs: num(m.inMs, 0, 10000),
      };
    case "snap":
      return {
        t: "snap",
        endIn: m.endIn == null ? null : num(m.endIn, 0, RACE.finishMs),
        players: list(m.players).map((p) => ({
          id: id(p?.id),
          d: int(p?.d, 0, RACE.total),
          fork: int(p?.fork, 0, RACE.forks),
          power: power(p?.power),
          left: !!p?.left,
          done: !!p?.done,
          shield: num(p?.shield, 0, RACE.shieldMs),
          turbo: num(p?.turbo, 0, RACE.turboMs),
          frozen: num(p?.frozen, 0, RACE.iceMs),
        })),
      };
    case "ev":
      return (
        power(m.power) && {
          t: "ev",
          power: power(m.power),
          from: id(m.from),
          to: m.to == null ? null : id(m.to),
          blocked: !!m.blocked,
        }
      );
    case "fix":
      return {
        t: "fix",
        d: int(m.d, 0, RACE.total),
        fork: int(m.fork, 0, RACE.forks),
      };
    case "over":
      return {
        t: "over",
        ranking: list(m.ranking).map((p) => ({
          id: id(p?.id),
          d: int(p?.d, 0, RACE.total),
          left: !!p?.left,
          ms: p?.ms == null ? null : num(p.ms, 0, 36e5),
        })),
      };
    case "back":
      return { t: "back" };
    case "ping":
      return { t: "ping" };
    default:
      return null;
  }
};
