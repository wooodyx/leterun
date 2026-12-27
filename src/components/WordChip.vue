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
.chip { display: inline-flex; align-items: center; align-self: flex-start; flex: none; gap: 8px; padding: 5px 12px 7px; border-radius: 8px; background: var(--key); color: var(--key-ink); box-shadow: 0 4px 0 var(--key-edge); font: 600 calc(20px * var(--scale))/1.3 var(--mono); white-space: nowrap; }
.strict { box-shadow: 0 4px 0 var(--c1); }
.locked { padding: 3px 11px 5px; border: 2px dashed var(--line); background: none; color: var(--dim); box-shadow: none; font-size: calc(18px * var(--scale)); }
.locked .icon { opacity: .7; }
s { color: #6f6a58; }
mark { margin: 0 1px; padding: 1px 2px; border-radius: 4px; background: var(--accent); color: inherit; box-shadow: inset 0 -3px 0 var(--key-ink); }
</style>
