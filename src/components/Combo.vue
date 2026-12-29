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
  <div class="combo" :class="{ hit }" role="img" :aria-label="t('comboOf', { n: lit, total })">{{ t('combo') }}<i v-for="k in total" :key="k" :class="{ on: k <= lit }" /></div>
</template>

<style scoped>
.combo { display: flex; align-items: center; gap: 6px; font-size: var(--text-s); line-height: 1; }
i { width: 18px; height: 18px; border-radius: 6px; background: var(--bar-empty); box-shadow: 0 0 0 2px #5c95a0; }
i:first-of-type { margin-left: 4px; }
.on { background: var(--ok); }
.hit { color: var(--ok); font-weight: 650; }
</style>
