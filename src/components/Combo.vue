<script setup>
/* Palabras seguidas sin error contra un boss. hit: acaba de completarse y le pegó */
import { computed } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { t } from '../i18n.js'

const props = defineProps({ n: { type: Number, required: true }, hit: Boolean })
const total = ADVENTURE.combo.words
const lit = computed(() => (props.hit && !props.n ? total : props.n))
</script>

<template>
  <div class="combo" :class="{ hit }" role="img" :aria-label="t('comboOf', { n: lit, total })"><span>{{ t('combo') }}</span><i v-for="k in total" :key="k" :class="{ on: k <= lit }" /></div>
</template>

<style scoped>
.combo { display: flex; align-items: center; gap: 6px; font-size: var(--text-s); line-height: 1; }
i { width: 18px; height: 18px; border-radius: 6px; background: var(--bar-empty); box-shadow: 0 0 0 2px #5c95a0; }
i:first-of-type { margin-left: 4px; }
.on { background: var(--ok); }
@media (max-width: 600px) { .combo { gap: 5px; } span { display: none; } i { width: 14px; height: 14px; border-radius: 4px; } i:first-of-type { margin-left: 2px; } }
.hit { color: var(--ok); font-weight: 650; }
</style>
