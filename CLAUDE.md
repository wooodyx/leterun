# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Leterun: juego web de escribir en el teclado, en Vue 3 + Vite. Se avanza de A a B escribiendo.
Dos modos con el mismo motor: **Aventura** (roguelike de un jugador, inspirado en el mapa de Rune Dice) y
**Carrera** (2 a 5 jugadores en salas P2P). La UI y las respuestas al usuario van en español.

## Comandos

```bash
npm run dev                          # Vite; también sirve /api/turn con las claves de .env
npm run build
npm run lint
npm test                             # todas las pruebas (Vitest)
npx vitest run tests/race.test.js    # un archivo
npx vitest run -t "hielo"            # las pruebas cuyo nombre contiene ese texto
```

## Arquitectura

- `src/domain/` son reglas y contenido sin interfaz, y es lo que cubren las pruebas. **Todos los números de balance están en `balance.js`.**
- `src/engine/typing.js` es el motor de escritura que usan todas las pantallas, incluidos los menús (`ChoiceBoard`: se elige escribiendo).
- `src/components/KeyCatcher.vue` es la única entrada de teclado. Las letras se leen de un input oculto, no de `keydown`,
  para que funcionen las tildes (tecla muerta en Windows, composición en macOS); espacio, retroceso y Tab sí salen de `keydown`.

### Reglas de escritura (decididas con el usuario)

- La primera letra elige la palabra: nunca puede haber en pantalla dos con la misma inicial (`a` y `á` cuentan como iguales). `draw()` lo garantiza.
- Una letra equivocada no se escribe, solo cuenta como error; por eso no hace falta borrar.
- La palabra se completa con su última letra. Un espacio suelto no hace nada; doble espacio lanza el poder; doble retroceso suelta la palabra.
- Las tildes y la `ñ` son obligatorias; mayúsculas y minúsculas valen igual. Con `strict` (boss, minijefe), un error reinicia la palabra.

### Aventura

`domain/run.js` tiene el estado de la partida (objeto plano, se guarda en localStorage) y `domain/map.js` genera el mapa por semilla.
`screens/Adventure.vue` es una máquina de etapas (`stage.kind`). Solo se guarda al estar en el mapa: cerrar a mitad de un nodo lo repite.

### Carrera

- Estrella sobre WebRTC (PeerJS, servidor de señalización público). Id del anfitrión: `leterun1-` + código. Enlace: `?sala=CÓDIGO`.
- El anfitrión ejecuta `domain/race.js` y valida todo, también sus propios mensajes (`act()` en `net/room.js`).
  Si se va, la carrera termina para todos.
- Cada cliente avanza al instante y manda su posición; si el anfitrión la rechaza, responde `fix` con la real.
- Los tiempos viajan como "ms restantes", porque los relojes de cada equipo no coinciden.
- Mensaje o campo nuevo → añadirlo en `net/sanitize.js`, que descarta lo desconocido, y subir `VERSION` en `room.js` si rompe compatibilidad.

### TURN y secretos

- `api/turn.js` (función de Vercel, copiada de `E:\Claude\sicard\a-star-runner`) entrega credenciales temporales de Cloudflare con freno de gasto.
  En desarrollo la sirve un middleware de `vite.config.js`. Sin credenciales, se intenta la conexión directa.
- `.env` tiene claves reales de servidor: nunca con prefijo `VITE_`. La TURN key y su cuota mensual se comparten con a-star-runner;
  rotar el token obliga a cambiarlo en ambos proyectos.

### Diseño

- El rediseño se aplica por fases desde `public/leterun-diseno/` (local, `/public` está ignorado por Git): empezar por su `LEEME.md`.
  Está aplicado en todas las pantallas; los textos de los eventos del diseño son ejemplos y se conservan los del juego.
- `ZoneScene` dibuja el paisaje de la zona y, encima, una escena de `src/assets/svg/escenas/` (tienda, noche, eventos, avisos, finales).
  La marca `<!--enemigo-->` o `<!--boss-->` de una escena se reemplaza por el personaje de esa zona.
- Ajustes (`settings.js`) pone las clases `text-*` y `motion-*` en `<html>`. Los tamaños de texto se multiplican por `var(--scale)`, y
  `motion-less` quita todas las animaciones: no usar `prefers-reduced-motion` en los componentes.
- Pausa (Esc, solo en Aventura) se monta encima del nodo sin desmontarlo: `Battle` y `Timed` reciben `paused`. Solo escucha el último `KeyCatcher`
  montado y `useEscape` llama solo a la última pantalla abierta. Idioma y ritmo cambiados en pausa valen desde el próximo nodo.
- Colores y medidas en `src/tokens.css`; los componentes llevan estilos `scoped`. Los SVG están en `src/assets/svg/` y se usan con `Icon`, `Ball` y `ZoneScene` (`src/icons.js` asocia ids del juego con archivos).
- La marca `<!--boss-->` de `zonas/*.svg` es donde `ZoneScene` coloca al boss, detrás de la loma: no quitarla.

### Textos

UI en `src/i18n.js` (mismas claves en `es` y `en`, hay prueba). Palabras en `domain/words.js` y frases en `domain/phrases.js`:
son originales, y solo pueden llevar caracteres fáciles de teclear (sin `¿ ¡ —` ni comillas tipográficas).

## Reglas de código

Las comunes a los proyectos de `E:\Claude\sicard`; ESLint comprueba las dos primeras:

1. `async/await` con `try/catch`; no usar `.then()` / `.catch()`.
2. Arrow functions; no usar `function` (los métodos abreviados de objeto sí valen).
3. `switch` u objeto de lookup en vez de `if / else if` cuando se compara el mismo valor contra 3 o más casos.
