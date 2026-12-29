# Leterun: esto es un videojuego

Este archivo manda sobre las tablas de `SKILL.md`. La skill limpia la interfaz; no puede volver el juego una app sobria.
Prueba final de cada cambio: si la pantalla ya no parece de Leterun, se deshace.

## No se toca (es el motivo del juego)

- Teclas con volumen: canto, letra grande, hundirse al escribir. También en títulos, logo, reliquias y botones.
- Paisajes, escenas, personajes, héroes y bosses dibujados (la regla 8 no aplica: aquí no hay fotos).
- Gradientes que hacen cielo, luz, niebla o suelo, y el viñeteado de alerta del boss (2).
- Los colores de `tokens.css`: amarillo = la tecla que sigue o lo elegido, y un color por jugador, zona, héroe y poder (6).
- Temblores, saltos, combo, avisos de poder y celebraciones: responden a lo que hace quien juega (48, 49).
- El camino de A a B, y los pasos numerados de Cómo jugar (11).
- Nombres y tono de aventura: "Sin vidas", "Un viajero te ofrece algo", "¡Combo!" (15, 16).
- Varias opciones con la misma fuerza en mapa, tienda y eventos: elegir es el juego (25).
- Escribir la palabra para elegir. Hacer clic es la alternativa.
- Las decisiones de `CLAUDE.md` y de `public/leterun-diseno/`.

## Sí se limpia

- Bordes y cajas alrededor de cajas que no son una tecla ni una ficha del juego.
- Datos encadenados con `·`, textos que repiten el título, y signos usados como icono (`✓`): van con `Icon`.
- Tamaños de letra, esquinas y espacios casi iguales: usar los de `tokens.css`.
- Títulos, márgenes y botones que cambian de sitio o de forma entre pantallas del mismo tipo.
- Mensajes que no dicen qué pasó ni cómo seguir.

## Al comprobar

- Mirar a 1280 × 800 y 390 × 844, con texto Normal y Muy grande, en español e inglés. El juego solo tiene tema oscuro.
- Estados: partida guardada, bioma cerrado, hueco vacío, sin monedas, palabra larga, sala llena, código equivocado.
- La palabra activa no se mueve al escribir, y el color nunca es la única señal.
- `npm run deploy-build` debe pasar.
- La regla 50 no aplica: no hay filtros, y la partida ya se guarda.
