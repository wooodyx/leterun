<script setup>
/* state: normal · next · done · error · frozen · idle (palabra sin elegir) · first (su primera letra) */
defineProps({ char: { type: String, required: true }, state: { type: String, default: 'normal' }, strict: Boolean })
</script>

<template>
  <span class="key" :class="[state, { strict }]">{{ char }}</span>
</template>

<style scoped>
.key { position: relative; flex: none; width: var(--key-w); height: var(--key-h); border-radius: calc(var(--key-w) * .17); background: var(--key); color: var(--key-ink); box-shadow: 0 var(--key-depth) 0 var(--key-edge); line-height: calc(var(--key-h) * .93); transition: transform var(--t-key), background-color var(--t-key); }
.strict { box-shadow: 0 var(--key-depth) 0 var(--c1); }
.next, .error { background: var(--accent); box-shadow: 0 var(--key-depth) 0 var(--accent-edge); }
.error { background: var(--c1); box-shadow: 0 var(--key-depth) 0 var(--c1-edge); }
.next::after, .error::after, .first::after { content: ''; position: absolute; left: 20%; right: 20%; bottom: calc(var(--key-w) * .1); height: max(2px, calc(var(--key-w) * .07)); border-radius: 3px; background: var(--key-ink); }
.done { background: var(--panel); color: var(--dim); box-shadow: inset 0 0 0 2px var(--line); transform: translateY(var(--key-depth)); }
.frozen { background: var(--ice); box-shadow: 0 var(--key-depth) 0 var(--ice-edge); }
.idle, .first { background: var(--panel); color: var(--ink); box-shadow: 0 var(--key-depth) 0 var(--line); }
.first { color: var(--accent); }
.first::after { background: var(--accent); }
</style>
