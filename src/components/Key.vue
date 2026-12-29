<script setup>
/* state: normal · next · done · error · frozen · idle (palabra sin elegir) · first (su primera letra) */
defineProps({ char: { type: String, required: true }, state: { type: String, default: 'normal' }, strict: Boolean })
</script>

<template>
  <span class="key" :class="[state, { strict }]">{{ char }}</span>
</template>

<style scoped>
.key { position: relative; flex: none; width: var(--key-w); height: var(--key-h); --gloss: #fff; --side: var(--key-side); --low: var(--key-low); border-radius: calc(var(--key-w) * .2); background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 3px 0 var(--gloss), inset 0 calc(var(--key-w) * -.09) calc(var(--key-w) * .15) rgb(140 125 85 / .28), 0 var(--key-depth) 0 var(--side), 0 calc(var(--key-depth) * 1.25) 0 var(--low), 0 calc(var(--key-w) * .3) calc(var(--key-w) * .25) rgb(2 9 13 / .5); line-height: calc(var(--key-h) * .91); transition: transform var(--t-key); }
.strict { --side: #d8412f; --low: #7a1f1f; }
.next { --gloss: #fff8dc; --side: var(--next-side); --low: var(--next-low); background: var(--next-face); }
.error { --gloss: #ffc9bc; --side: var(--bad-side); --low: var(--bad-low); background: var(--bad-face); }
.next::after, .error::after, .first::after { content: ''; position: absolute; left: 22%; right: 22%; bottom: calc(var(--key-w) * .1); height: max(2px, calc(var(--key-w) * .07)); border-radius: 3px; background: var(--key-ink); }
.done { background: var(--down-face); color: #7fa3a8; box-shadow: inset 0 5px 9px rgb(2 9 13 / .7), inset 0 0 0 2px #0a1d24, 0 2px 0 #3a6873; transform: translateY(var(--key-depth)); }
.frozen { --side: var(--ice-edge); --low: #4d7f9e; background: linear-gradient(#e6f6ff, var(--ice)); }
.idle, .first { --gloss: #4f8590; --side: var(--line); --low: #071920; background: var(--hud-face); color: var(--ink); }
.first { color: var(--accent); }
.first::after { background: var(--accent); }
</style>
