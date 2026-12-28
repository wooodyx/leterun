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
.combo { display: flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; border-radius: 10px; background: var(--panel); font-size: var(--text-s); font-weight: 650; line-height: 1; }
i { width: 18px; height: 18px; border-radius: 5px; background: var(--line); }
i:first-of-type { margin-left: 4px; }
.on { background: var(--ok); }
.hit { background: var(--ok); color: var(--key-ink); }
.hit .on { background: var(--key-ink); }
</style>
