<script setup>
/* Círculo de un corredor. El origen del dibujo es el punto donde toca la vía.
   hero: color y adorno de un héroe · char: enemigo de personajes/ · letter: inicial de un rival · face: ok · feliz · mal (jugador propio) */
import { computed } from 'vue'
import { CHARS, HERO_LOOK } from '../icons.js'

const props = defineProps({
  hero: { type: String, default: '' },
  color: { type: Number, default: 0 }, face: { type: String, default: 'ok' }, letter: { type: String, default: '' }, char: { type: String, default: '' },
  shield: Boolean, turbo: Boolean, frozen: Boolean, left: Boolean, size: { type: Number, default: 1 },
})
const tint = computed(() => HERO_LOOK[props.hero]?.color ?? props.color)
const FACES = {
  ok: '<path d="M2 -6v9M12 -6v9" stroke-width="4"/>',
  feliz: '<path d="M-1 0c1-6 6-6 7 0M10 0c1-6 6-6 7 0" stroke-width="3"/><path d="M4 6c2 5 7 5 9 0z" fill="#10292F" stroke="none"/>',
  mal: '<path d="M-2 -6l7 7M5 -6l-7 7M9 -6l7 7M16 -6l-7 7" stroke-width="3"/><path d="M3 11c2-4 7-4 9 0" stroke-width="2.5"/>',
}
/* altura del centro y escala de cada personaje */
const place = computed(() => {
  if (props.char.startsWith('boss')) return { y: -24, k: 0.95 }
  if (props.char === 'minijefe') return { y: -23, k: 0.62 }
  return props.char ? { y: -18, k: 1.15 } : { y: -20, k: 1 }
})
</script>

<template>
  <svg class="orb" :class="{ happy: face === 'feliz' }" aria-hidden="true" width="2" height="2" :style="{ '--size': size, '--fill': `var(--c${tint})`, '--edge': tint ? `var(--c${tint}-edge)` : 'var(--accent-edge)' }">
    <g :transform="`translate(0 ${place.y})`">
      <g v-if="left" class="gone"><circle r="20" /><text v-if="letter" y="8" text-anchor="middle">{{ letter }}</text></g>
      <template v-else>
        <path v-if="turbo" class="turbo" d="M-29 -9h-24M-26 1h-30M-29 11h-20" />
        <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
        <g v-if="char" :transform="`scale(${place.k})`" v-html="CHARS[char]" />
        <template v-else>
          <circle cy="2" r="22" class="edge" /><circle r="22" class="fill" />
          <!-- eslint-disable-next-line vue/no-v-html -- trazos de icons.js -->
          <g v-if="hero" v-html="HERO_LOOK[hero].extra" />
          <text v-if="letter" y="8" text-anchor="middle">{{ letter }}</text>
          <!-- eslint-disable-next-line vue/no-v-html -- trazos de este mismo archivo -->
          <g v-else class="face" v-html="FACES[face]" />
        </template>
        <template v-if="frozen">
          <path class="ice" d="M-32 -26l8-8h50l8 8v52l-8 6h-50l-8-6z" /><path class="shine" d="M-24 -22l8-6M-24 -12l18-16" />
        </template>
        <template v-if="shield">
          <circle r="29" class="ring" /><path class="badge" d="M20 -28l9 3v6c0 5-4 7-9 9-5-2-9-4-9-9v-6z" />
        </template>
      </template>
    </g>
  </svg>
</template>

<style scoped>
.orb { display: block; overflow: visible; transform: scale(var(--size)); transform-origin: 1px 0; }
.fill { fill: var(--fill); }
.edge { fill: var(--edge); }
.face { fill: none; stroke: var(--key-ink); stroke-linecap: round; }
text { fill: var(--key-ink); font: 700 22px var(--mono); }
.turbo { fill: none; stroke: var(--accent); stroke-width: 4; stroke-linecap: round; }
.ice { fill: var(--ice); fill-opacity: .45; stroke: var(--ice); stroke-width: 3; stroke-linejoin: round; }
.shine { fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; }
.ring { fill: none; stroke: var(--ink); stroke-width: 3.5; }
.badge { fill: var(--ink); stroke: var(--bg); stroke-width: 2; }
.gone circle { fill: none; stroke: var(--dim); stroke-width: 3; stroke-dasharray: 7 6; }
.gone text { fill: var(--dim); }
.happy { animation: hop .6s ease-in-out infinite; }
@keyframes hop { 50% { translate: 0 -26px; } }
@media (max-width: 600px) { .orb { transform: scale(calc(var(--size) * .87)); } .happy { animation: none; } }
</style>
