<script setup>
/* Palabra pequeña, dentro de una opción */
import Icon from './Icon.vue'

defineProps({ text: { type: String, required: true }, active: Boolean, pos: { type: Number, default: 0 }, strict: Boolean, locked: Boolean })
</script>

<template>
  <span class="chip" :class="{ strict, locked }" :aria-label="text">
    <Icon v-if="locked" name="candado" :size="16" />
    <span aria-hidden="true"><template v-if="active && pos"><s>{{ text.slice(0, pos) }}</s><mark>{{ text[pos] }}</mark>{{ text.slice(pos + 1) }}</template><template v-else>{{ text }}</template></span>
  </span>
</template>

<style scoped>
.chip { display: inline-flex; align-items: center; flex: none; gap: 8px; padding: 6px 14px 8px; border-radius: 9px; background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 2px 0 #fff, 0 5px 0 var(--key-side), 0 9px 10px rgb(2 9 13 / .45); font: 700 calc(21px * var(--scale))/1.25 var(--mono); white-space: nowrap; }
.strict { box-shadow: inset 0 2px 0 #fff, 0 5px 0 #d8412f, 0 9px 10px rgb(2 9 13 / .45); }
.locked { padding: 3px 11px 5px; border: 2px dashed var(--line); background: none; color: var(--dim); box-shadow: none; font-size: calc(18px * var(--scale)); }
.locked .icon { opacity: .7; }
s { color: #8b866f; text-decoration: none; }
mark { background: none; color: #b3261a; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 4px; }
@media (max-width: 600px) { .chip { padding: 5px 11px 7px; font-size: calc(18px * var(--scale)); } }
</style>
