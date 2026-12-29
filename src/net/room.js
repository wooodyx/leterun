import { reactive } from "vue";
import { RACE } from "../domain/balance.js";
import {
  applyMsg,
  createRace,
  makeForks,
  ranking,
  snapshot,
  tick,
} from "../domain/race.js";
import { cleanFromGuest, cleanFromHost, cleanName } from "./sanitize.js";

/* Sala de Carrera, en estrella sobre WebRTC (PeerJS): el anfitrión ejecuta las reglas (domain/race.js) y los demás
   le mandan sus palabras. El anfitrión también juega: sus mensajes pasan por la misma validación.
   phase: idle → connecting → lobby → race → results → lobby */
const PREFIX = "leterun1-";
const VERSION = 1;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const TIMEOUT_MS = 12000;

const blank = () => ({
  phase: "idle",
  code: "",
  isHost: false,
  me: null,
  players: [],
  error: "",
  seed: "",
  forks: [],
  startAt: 0,
  endAt: null,
  racers: [],
  event: null,
  fix: null,
  ranking: [],
});
export const room = reactive(blank());

let peer = null,
  link = null,
  race = null,
  timer = null,
  nextId = 1,
  opening = 0;
let seenHost = 0;
const guests = new Map(); // conexión → { id, seen }

export const cleanCode = (v) =>
  String(v || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 5);
const newCode = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(5)),
    (b) => ALPHABET[b % ALPHABET.length],
  ).join("");

const iceServers = async () => {
  const fallback = [{ urls: "stun:stun.cloudflare.com:3478" }];
  try {
    const r = await fetch("/api/turn", { signal: AbortSignal.timeout(5000) });
    const { iceServers: list } = await r.json();
    return Array.isArray(list) && list.length ? list : fallback;
  } catch {
    return fallback; // sin TURN se intenta la conexión directa
  }
};

const teardown = () => {
  opening++;
  clearInterval(timer);
  const old = peer;
  peer = link = race = timer = null;
  guests.clear();
  old?.destroy();
};
export const leave = () => {
  teardown();
  Object.assign(room, blank());
};
const fail = (error) => {
  teardown();
  Object.assign(room, blank(), { error });
};

/* ---------- estado que ven todos, anfitrión incluido ---------- */
const onHostMsg = (m) => {
  const now = performance.now();
  switch (m.t) {
    case "welcome":
      room.me = m.id;
      break;
    case "lobby":
      room.players = m.players;
      if (room.phase === "connecting") room.phase = "lobby";
      break;
    case "start":
      Object.assign(room, {
        phase: "race",
        seed: m.seed,
        forks: makeForks(m.seed),
        startAt: now + m.inMs,
        endAt: null,
        event: null,
        fix: null,
        ranking: [],
        racers: room.players.map((p) => ({
          id: p.id,
          d: 0,
          fork: 0,
          power: null,
          left: false,
          done: false,
          shield: 0,
          turbo: 0,
          frozen: 0,
        })),
      });
      break;
    case "snap":
      room.endAt = m.endIn == null ? null : now + m.endIn;
      room.racers = m.players.map((p) => ({
        ...p,
        shield: p.shield && now + p.shield,
        turbo: p.turbo && now + p.turbo,
        frozen: p.frozen && now + p.frozen,
      }));
      break;
    case "ev":
      room.event = { ...m, at: now };
      break;
    case "fix":
      room.fix = { d: m.d, fork: m.fork, at: now };
      break;
    case "over":
      Object.assign(room, { phase: "results", ranking: m.ranking });
      break;
    case "back":
      room.phase = "lobby";
      break;
    case "refused":
      fail(m.why);
      break;
    case "ping":
      link?.send({ t: "pong" });
      break;
  }
};

/* ---------- anfitrión ---------- */
const broadcast = (m) => {
  for (const [conn, g] of guests) if (g.id && conn.open) conn.send(m);
  onHostMsg(structuredClone(m));
};
const sendLobby = () =>
  broadcast({ t: "lobby", players: room.players.map((p) => ({ ...p })) });
const sendSnap = () =>
  broadcast({ t: "snap", ...snapshot(race, performance.now()) });
const checkOver = () => {
  if (!race || !tick(race, performance.now())) return;
  sendSnap();
  broadcast({ t: "over", ranking: ranking(race) });
  race = null;
};
const play = (id, m, reply) => {
  if (!race) return;
  const { ok, event } = applyMsg(race, id, m, performance.now());
  if (!ok) {
    const p = race.players.find((x) => x.id === id);
    if (p && p.finishedAt == null) reply({ t: "fix", d: p.d, fork: p.fork });
    return;
  }
  if (event) broadcast({ t: "ev", ...event });
  sendSnap();
  checkOver();
};
const addPlayer = (id, name, lang) => {
  const used = room.players.map((p) => p.color);
  const color = [0, 1, 2, 3, 4].find((c) => !used.includes(c));
  room.players.push({ id, color, name: name || `Runner ${id}`, lang });
};
const dropGuest = (conn) => {
  const g = guests.get(conn);
  if (!g) return;
  guests.delete(conn);
  conn.close();
  if (!g.id) return;
  const p = race?.players.find((x) => x.id === g.id);
  if (p) p.left = true;
  /* durante la carrera se conserva su nombre para el resultado; se quita al volver a la sala */
  if (room.phase === "lobby") {
    room.players = room.players.filter((x) => x.id !== g.id);
    sendLobby();
  } else if (p) {
    sendSnap();
    checkOver();
  }
};
const refuse = (conn, why) => {
  conn.send({ t: "refused", why });
  setTimeout(() => dropGuest(conn), 500);
};
const onGuestMsg = (conn, raw) => {
  const g = guests.get(conn),
    m = cleanFromGuest(raw);
  if (!g || !m) return;
  g.seen = performance.now();
  if (!g.id) {
    if (m.t !== "hello") return;
    if (m.v !== VERSION) return refuse(conn, "version");
    if (room.phase !== "lobby") return refuse(conn, "busy");
    if (room.players.length >= RACE.max) return refuse(conn, "full");
    g.id = ++nextId;
    addPlayer(g.id, m.name, m.lang);
    conn.send({ t: "welcome", id: g.id });
    sendLobby();
    return;
  }
  switch (m.t) {
    case "w":
    case "f":
    case "u":
      play(g.id, m, (r) => conn.send(r));
      break;
    case "lang":
      setPlayerLang(g.id, m.lang);
      break;
  }
};
const setPlayerLang = (id, lang) => {
  const p = room.players.find((x) => x.id === id);
  if (!p || room.phase !== "lobby") return;
  p.lang = lang;
  sendLobby();
};
const hostLoop = () => {
  let beat = 0;
  timer = setInterval(() => {
    checkOver();
    if (++beat % 4) return;
    const now = performance.now();
    for (const [conn, g] of [...guests]) {
      if (now - g.seen > TIMEOUT_MS) dropGuest(conn);
      else if (g.id && conn.open) conn.send({ t: "ping" });
    }
  }, 500);
};

/* ---------- abrir y entrar ---------- */
const openPeer = async (id) => {
  const mine = ++opening;
  const [servers, { Peer }] = await Promise.all([
    iceServers(),
    import("peerjs"),
  ]);
  if (mine !== opening) return null; // se canceló mientras cargaba
  peer = id
    ? new Peer(id, { debug: 1, config: { iceServers: servers } })
    : new Peer({ debug: 1, config: { iceServers: servers } });
  const p = peer;
  p.on("error", (e) => {
    if (p !== peer) return;
    if (e.type === "peer-unavailable") return fail("notfound");
    if (room.phase === "connecting") return fail("network");
    console.warn("[sala]", e.type);
  });
  /* perder el servidor de señalización no corta la partida, pero impide que entren más */
  p.on("disconnected", () => {
    if (p === peer && !p.destroyed && room.phase !== "connecting")
      p.reconnect();
  });
  return p;
};
const guard = async (work) => {
  try {
    await work();
  } catch (e) {
    console.error("[sala]", e);
    fail("network");
  }
};

export const createRoom = (name, lang) =>
  guard(async () => {
    leave();
    const code = newCode();
    Object.assign(room, { phase: "connecting", isHost: true, code, me: 1 });
    nextId = 1;
    const p = await openPeer(PREFIX + code);
    if (!p) return;
    p.on("open", () => {
      if (p !== peer || room.phase !== "connecting") return;
      addPlayer(1, cleanName(name), lang);
      sendLobby();
      hostLoop();
    });
    p.on("connection", (conn) => {
      if (guests.size >= RACE.max * 2) return conn.close();
      guests.set(conn, { id: 0, seen: performance.now() });
      conn.on("data", (raw) => onGuestMsg(conn, raw));
      conn.on("close", () => dropGuest(conn));
      conn.on("error", () => dropGuest(conn));
    });
  });

export const joinRoom = (raw, name, lang) =>
  guard(async () => {
    leave();
    const code = cleanCode(raw);
    if (code.length !== 5) return fail("notfound");
    Object.assign(room, { phase: "connecting", code });
    const p = await openPeer();
    if (!p) return;
    const limit = setTimeout(() => {
      if (p === peer && room.phase === "connecting") fail("network");
    }, 20000);
    p.on("open", () => {
      if (p !== peer || link) return;
      const conn = (link = p.connect(PREFIX + code, { reliable: true }));
      conn.on("open", () => {
        clearTimeout(limit);
        seenHost = performance.now();
        conn.send({ t: "hello", v: VERSION, name: cleanName(name), lang });
        timer = setInterval(() => {
          if (performance.now() - seenHost > TIMEOUT_MS) fail("lost");
        }, 1000);
      });
      conn.on("data", (data) => {
        if (conn !== link) return;
        seenHost = performance.now();
        const m = cleanFromHost(data);
        if (m) onHostMsg(m);
      });
      conn.on("close", () => {
        if (conn === link) fail("lost");
      });
    });
  });

/* ---------- acciones de la interfaz ---------- */
export const startRace = () => {
  if (!room.isHost || room.phase !== "lobby" || room.players.length < RACE.min)
    return;
  const seed = newCode();
  race = createRace(
    room.players.map((p) => p.id),
    seed,
    performance.now(),
  );
  broadcast({ t: "start", seed, inMs: RACE.countdownMs });
};
export const backToLobby = () => {
  if (!room.isHost || room.phase !== "results") return;
  const here = new Set([1, ...[...guests.values()].map((g) => g.id)]);
  room.players = room.players.filter((p) => here.has(p.id));
  broadcast({ t: "back" });
  sendLobby();
};
export const setLang = (lang) => {
  if (room.isHost) setPlayerLang(room.me, lang);
  else link?.send({ t: "lang", lang });
};
export const act = (m) => {
  if (room.isHost) play(room.me, m, onHostMsg);
  else link?.send(m);
};
