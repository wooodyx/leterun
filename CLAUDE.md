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
npm run deploy-build                 # lo que corre Vercel: lint, pruebas y build; si algo falla, no se publica
npm test                             # todas las pruebas (Vitest)
npx vitest run tests/race.test.js    # un archivo
npx vitest run -t "hielo"            # las pruebas cuyo nombre contiene ese texto
```

## Versión

Cada versión que se publica en `main` sube en 1 el último número (0.0.17 → 0.0.18), en `package.json` y `package-lock.json`, dentro del mismo cambio:
`npm version patch --no-git-tag-version`. No confundir con `VERSION` de `net/room.js`, que es la compatibilidad entre salas.

## Arquitectura

- `src/domain/` son reglas y contenido sin interfaz, y es lo que cubren las pruebas. **Todos los números de balance están en `balance.js`.**
- `src/engine/typing.js` es el motor de escritura que usan todas las pantallas, incluidos los menús (`ChoiceBoard`: se elige escribiendo).
  En móvil, o en táctil sin teclado físico (`tapOnly`), los menús se eligen solo tocando y no muestran la palabra ni el aviso de escribirla.
- `src/engine/keyboard.js` es la única entrada de teclado; las pantallas la usan montando `KeyCatcher`. Las letras se leen de un input oculto, no de
  `keydown`, para que funcionen las tildes (tecla muerta en Windows, composición en macOS); espacio, retroceso y Tab sí salen de `keydown`.

- Ese input es uno solo y nunca se destruye: los móviles solo abren el teclado durante un toque, y lo cierran si el campo enfocado desaparece.
  En táctil solo se abre donde se juega: `KeyCatcher` con `tab` (combate, contrarreloj, muro, pista de Carrera, Cómo jugar) o `keys` (práctica de tildes).
  Ahí cualquier toque lo recupera y, si aun así no está a la vista, sale `KeyboardButton`. Con él abierto, `<html>` lleva `data-keys` y `--seen` (alto libre).

### Reglas de escritura (decididas con el usuario)

- La primera letra elige la palabra: nunca puede haber en pantalla dos con la misma inicial (`a` y `á` cuentan como iguales). `draw()` lo garantiza.
- Una letra equivocada no se escribe, solo cuenta como error; por eso no hace falta borrar.
- La palabra se completa con su última letra. Un espacio suelto no hace nada; doble espacio lanza el poder; doble retroceso suelta la palabra.
- Las tildes y la `ñ` son obligatorias, salvo con "Omitir tildes" (`settings.omit`, que apaga `rules.accents`): ahí `e` vale por `é` y `n` por `ñ`, aunque se sigan
  viendo. `AccentModal.vue` lo pregunta una vez, antes de jugar en español. Mayúsculas y minúsculas valen igual. Con `strict` (boss, minijefe), un error reinicia la palabra.

### Aventura

`domain/run.js` tiene el estado de la partida (objeto plano, se guarda en localStorage) y `domain/map.js` genera el mapa por semilla.
`screens/Adventure.vue` es una máquina de etapas (`stage.kind`). Solo se guarda al estar en el mapa: cerrar a mitad de un nodo lo repite.

- Una partida se juega en el bioma elegido en `Biomes.vue`: los 3 primeros son de una ronda y los demás repiten el bioma 2 o 3 rondas, con un mapa
  nuevo en cada una (`ADVENTURE.rounds`). `run.biomes` tiene un bioma por ronda y `run.zone` es la ronda actual ("zona" en el código); `biomeOf(run)`
  elige nombre, paisaje y boss: `biomas/N.svg` y `luchadores/boss-N.svg` con N = bioma + 1. Enemigo común y minijefe son iguales en todos.
- Forma del mapa: `ADVENTURE.shapes` y `SHAPES` en `map.js`. Con varias rondas, todos son cortos (`routeShape`) y solo el último tiene boss: los
  demás terminan en minijefe o camino normal (`atExit`, `onward()`).
- La dificultad y la experiencia dependen de la ronda; en partidas de una sola (`isSolo`), del bioma.
- Héroes (`HEROES` en `balance.js`, dibujos `luchadores/<héroe>-ok|feliz|mal.svg`; `-duerme` se deriva en `icons.js`): vidas, huecos y un poder que se recarga en
  cada combate y ocupa el primer bolsillo del cinturón.
- Bloques de color (`domain/blocks.js`): fondo, tinta y palabra son tres colores distintos; se escribe la palabra. Salen en batallas sencillas y arduas
  (`addBlocks`) y en su propio nodo (`Wall.vue`, que no quita vidas).
- Poderes del boss (`ADVENTURE.boss`, lógica en `Battle.vue`): tinta, embestida, muro y modo disparos, solo en Aventura. Avisan antes de lanzarse y los anula un escudo,
  la guardia o el hielo. La palabra del muro no suma recorrido ni es estricta.
  Combo (`ADVENTURE.combo`): varias palabras seguidas sin error le pegan al boss, en la carrera y en los disparos.
  El modo disparos (`Shooter.vue`, a mitad de toda pelea de boss) no se anula: la carrera se detiene, bajan palabras y cada una que llega le da letras al boss.
- Niveles (`domain/progress.js`, números en `PROGRESS`): cada zona superada da experiencia, que se guarda aparte de la partida (`progress` en
  `settings.js`); cada nivel abre el siguiente bioma. Se suma en `zoneWon`, junto con el guardado, para que recargar no la repita.
- En el inicio, «Jugar» agrupa Aventura y Temas (`playing` en `Home.vue`), y Carrera se muestra como «Multijugador» (`race` en el código).
- Temas (`domain/topics.js`): dos secciones de «Jugar», `topics` (materias) y `movies` (películas), que juegan una aventura de una ronda con sus palabras, frases, boss,
  poderes renombrados y, si los tiene, minijefes. `run.topic` es su id, o vacío en la aventura de siempre. Paisaje y dibujos salen de `landOf`, `bossOf` y `miniOf` (`run.js`); los nombres, de
  `src/names.js`. Siempre están abiertos. Tema nuevo: entrada en `topics.js`, `topicTexts` en `i18n.js`, `topics` en `phrases.js` y `luchadores/boss-<id>.svg`.
  La sección `movies` está oculta por ahora: su contenido sigue en el código y vuelve al añadir su opción en `Home.vue`.
  Las películas son historias y personajes originales por género, no de franquicias existentes.
- Campo nuevo en `run` → darle valor en `upgrade()`, para no romper las partidas guardadas.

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

### Sonidos

- `engine/sound.js`: `play('teclas' | 'error' | 'oro' | 'perdiste' | 'completo')`, con los archivos de `src/assets/sonidos/` (de Pixabay). Si falta uno, no suena.
  Teclas y error salen del motor de escritura (`hooks`); los demás, de `Adventure.vue`. Se apagan en Ajustes (`settings.sound`).

### Diseño

- Para limpiar o revisar una pantalla, la skill `unslop-ui` (`.claude/skills/`); su `leterun.md` dice qué es parte del juego y no se toca.
- El diseño vigente es el v2, en `public/leterun-disenov2/leterun-diseno/` (local, `/public` está ignorado por Git): empezar por su `LEEME.md` y comparar con
  `capturas/`. Los dibujos anteriores quedaron en `public/svg-v1/`. Está aplicado en todas las pantallas; si algo contradice la lógica del juego, manda el código.
- Toda pantalla es una columna sobre un paisaje: clase `.page` (pantalla entera) o `.act` (dentro de Aventura, bajo la barra) con `Landscape` como primer hijo
  (`zone`, `dim` 0..1). Menús y Carrera usan un bioma fijo (Cómo jugar 6, Ajustes 7, Carrera 3).
- Todo combate se ve como una carrera (`Chase.vue`, con dos `Lane`): `mine` y `foe` son el avance de cada uno y gana quien llega primero. `FoePanel` (nombre y ventaja
  en letras) se dibuja en la barra superior con `Teleport` a `#foe-panel`. Los saltos se repiten alternando dos animaciones iguales (`step0`/`step1`) y solo mueven `transform` y `opacity`.
  Boss y minijefe crecen con un aura cuando lanzan algo: clases `.sender` y `.aura` en `style.css`. Las capturas del diseño v2 todavía muestran el duelo anterior.
- Dibujos en `src/assets/svg/`, cargados en `icons.js`: `luchadores/` (`Fighter`; `fighterOf(tipo, zona)` da el nombre del contrincante), `biomas/` (`Landscape` y
  `BiomeView`, en capas `<!--capa nombre-->`) y `cuadros/` (`Picture`: victoria, tienda, pausa...). `cast()` pone a los personajes en las marcas
  `<!--heroe feliz-->`, `<!--enemigo-->`, `<!--boss-->`, `<!--corredor N-->`: no quitarlas. Los degradados llevan id: pasarlos siempre por `uniq()`.
- Las partes que se mueven (`.capa`, `.ojos`, `.llama`, `.pa`...) se animan en `style.css` bajo `.alive`. Las de los paisajes van quietas a propósito, para no
  repintar el fondo al escribir.
- Móvil (hasta 600 px): el diseño está en `public/leterun-diseno-mobile/` (`LEEME.md`, `Movil-*`) y se aplica pantalla por pantalla; por ahora, el combate y los retos. Con el teclado
  abierto, `.fight` (`Adventure.vue`) mide `--seen` y solo se encoge la escena (`Chase`, `.air` o el reloj de `Timed`). Los poderes son `PowerButton`: se lanzan al tocarlos. `mini` en `status` acorta el aviso a una línea.
- `OptionCard` tiene un `look` por tipo de opción: `card`, `tall`, `relic`, `hero`, `biome`, `row`, `main` y `next`.
- Mapa (`RunMap.vue`): el mismo recorrido a lo ancho, o de abajo arriba en móvil (`WIDE` y `TALL`). La última fila es el boss, salvo si hay salida.
- Ajustes (`settings.js`) pone las clases `text-*` y `motion-*` en `<html>`. Los tamaños de texto se multiplican por `var(--scale)`, y
  `motion-less` quita todas las animaciones: no usar `prefers-reduced-motion` en los componentes.
- Mochila (`Backpack.vue`): Alt sola (`useAlt`) o el botón de la barra la abren y cierran en toda la partida (`bag()` en `Adventure.vue`), con el nodo detenido como en
  pausa. Tab es para elegir ayuda en batalla.
- Pausa (Esc, solo en Aventura) se monta encima del nodo sin desmontarlo: `Battle` y `Timed` reciben `paused`. Solo escucha el último `KeyCatcher`
  montado y `useEscape` llama solo a la última pantalla abierta. Idioma y ritmo cambiados en pausa valen desde el próximo nodo.
- Colores y medidas en `src/tokens.css`; los componentes llevan estilos `scoped`. `src/icons.js` asocia ids del juego con archivos de `iconos/` (`Icon`).

### Textos

UI en `src/i18n.js` (mismas claves en `es` y `en`, hay prueba). Palabras en `domain/words.js` y frases en `domain/phrases.js`:
son originales, y solo pueden llevar caracteres fáciles de teclear (sin `¿ ¡ —` ni comillas tipográficas).

Temporadas (`domain/seasons.js`): cada mes y cada fecha especial (Navidad, Halloween...) tienen sus palabras, según la fecha del equipo. `draw()` las mezcla con las de
siempre (`SEASON.share`): primero la fecha especial, luego el mes y al final `words.js`. Las frases no cambian.

## Reglas de código

Las comunes a los proyectos de `E:\Claude\sicard`; ESLint comprueba las tres (la tercera, con una regla propia en `eslint.config.js`):

1. `async/await` con `try/catch`; no usar `.then()` / `.catch()`.
2. Arrow functions; no usar `function` (los métodos abreviados de objeto sí valen).
3. `switch` u objeto de lookup en vez de `if / else if` cuando se compara el mismo valor contra 3 o más casos.
