import { computed, nextTick, reactive } from "vue";
import { DOUBLE_MS } from "../domain/balance.js";
import { narrow } from "./narrow.js";
import { createDouble } from "./typing.js";

/* Teclado del juego: un solo input oculto para toda la página. No se destruye al cambiar de pantalla porque los móviles
   cierran el teclado cuando desaparece el campo enfocado, y solo lo vuelven a abrir durante un toque de la persona.
   Las letras se leen del input y no de keydown: así llegan bien las tildes (tecla muerta en Windows, composición en macOS).
   Espacio y retroceso sí salen de keydown, porque macOS e iOS convierten el doble espacio en un punto. */
const stack = reactive([]); // quién escucha: { tab, keys, emit }. Con varios (pausa encima del combate), solo el último
const FIELDS = "input, select, textarea";
const el = Object.assign(document.createElement("input"), {
  className: "catcher",
  type: "text",
  tabIndex: -1,
  autocomplete: "off",
  spellcheck: false,
});
for (const [k, v] of [
  ["aria-hidden", "true"],
  ["autocorrect", "off"],
  ["autocapitalize", "off"],
])
  el.setAttribute(k, v);
document.body.append(el);

/* open: el teclado en pantalla ocupa sitio · real: se escribió sin él, o sea que hay teclado físico */
export const board = reactive({
  stack,
  touch: !!globalThis.matchMedia?.("(pointer: coarse)").matches,
  open: false,
  real: false,
});
/* menús que se eligen tocando: en móvil, o en táctil mientras no se use un teclado físico */
export const tapOnly = computed(
  () => narrow.value || (board.touch && !board.real),
);
const focus = () => el.focus({ preventScroll: true });
/* en táctil, enfocar abre el teclado: solo en las pantallas donde se juega (keys) */
const attend = () => {
  const to = stack.at(-1);
  if (to && (to.keys || !board.touch)) focus();
  else el.blur();
};

/* ---------- letras ---------- */
const onSpace = () => {
  const to = stack.at(-1);
  to?.emit("space");
  if (to?.space()) to.emit("power");
};
const flush = () => {
  const text = el.value.normalize("NFC");
  el.value = "";
  if (text && !board.open) board.real = true;
  for (const c of text) {
    if (/\s/.test(c)) onSpace();
    else if (!/[´`¨^~]/.test(c))
      stack.at(-1)?.emit("char", c === "’" ? "'" : c); // tecla de tilde suelta: no es un error
  }
};
el.addEventListener("input", (e) => {
  if (!e.isComposing) flush();
});
el.addEventListener("compositionend", flush);

window.addEventListener("keydown", (e) => {
  const to = stack.at(-1),
    at = document.activeElement;
  if (!to || e.isComposing || (at !== el && at?.matches(FIELDS))) return;
  const onButton = !!at?.matches("button, a");
  switch (e.key) {
    case " ":
      if (onButton && !to.tab) return;
      e.preventDefault();
      if (!e.repeat) onSpace();
      break;
    case "Backspace":
      e.preventDefault();
      if (!e.repeat && to.erase()) to.emit("release");
      break;
    case "Tab":
      if (!to.tab) return;
      e.preventDefault();
      if (!e.repeat) to.emit("cycle");
      break;
    case "Enter":
      return;
    default:
      if (e.repeat && e.key.length === 1) return e.preventDefault();
      if (e.ctrlKey !== e.altKey || e.metaKey) return;
  }
  focus();
});

/* ---------- toques ---------- */
let mouse = true;
const free = (e) => stack.at(-1)?.keys && !mouse && !e.target.closest?.(FIELDS);
window.addEventListener(
  "pointerdown",
  (e) => {
    mouse = e.pointerType === "mouse";
    if (!mouse) board.touch = true;
  },
  true,
);
/* tocar un botón o el fondo le quitaría el foco al input y cerraría el teclado */
window.addEventListener(
  "mousedown",
  (e) => {
    if (free(e)) e.preventDefault();
  },
  true,
);
/* donde se juega, cualquier toque lo recupera. Si se cerró a mano, el input sigue enfocado y hay que soltarlo para que se abra otra vez */
window.addEventListener(
  "click",
  (e) => {
    if (!free(e)) return;
    if (document.activeElement === el && !board.open) el.blur();
    focus();
  },
  true,
);

/* ---------- alto que deja libre el teclado: tokens en <html> para acomodar las pantallas ---------- */
const view = window.visualViewport;
let width = 0,
  full = 0;
const measure = () => {
  const tall = view.height * view.scale;
  if (window.innerWidth !== width) {
    width = window.innerWidth;
    full = 0;
  }
  full = Math.max(full, tall);
  board.open = board.touch && full - tall > 150; // menos que eso son las barras del navegador
  if (board.open) board.real = false;
  document.documentElement.toggleAttribute("data-keys", board.open);
  document.documentElement.style.setProperty("--seen", `${Math.round(tall)}px`);
  /* iOS desplaza lo visible dentro de la página en vez de encoger la página */
  document.documentElement.style.setProperty(
    "--off",
    `${view.scale > 1 ? 0 : Math.round(view.offsetTop)}px`,
  );
};
if (view) {
  view.addEventListener("resize", measure);
  view.addEventListener("scroll", measure);
  measure();
}

/* ---------- quién escucha ---------- */
export const listen = ({ tab, keys }, emit) => {
  const id = Symbol("teclado");
  stack.push({
    id,
    tab,
    keys: keys || tab,
    emit,
    space: createDouble(DOUBLE_MS),
    erase: createDouble(DOUBLE_MS),
  });
  attend();
  return async () => {
    stack.splice(
      stack.findIndex((s) => s.id === id),
      1,
    );
    await nextTick(); // la pantalla que sigue puede montarse justo después
    attend();
  };
};
