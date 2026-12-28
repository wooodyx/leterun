<script setup>
/* Aviso de un poder del boss. left: parte del aviso que queda (0..1) · sin left, muestra cómo terminó */
import { t } from '../i18n.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, required: true }, left: { type: Number, default: 0 }, secs: { type: String, default: '' }, blocked: Boolean })
</script>

<template>
  <div class="warning" :class="{ blocked }">
    <Icon :name="id" on-key :size="34" />
    <!-- los segundos no se anuncian: solo el nombre del poder -->
    <span class="sr" role="status">{{ blocked ? t('bpBlock', { p: t(`bp_${id}`) }) : `${t(`bp_${id}`)}. ${t(`bp_${id}_d`)}` }}</span>
    <div aria-hidden="true"><b>{{ blocked ? t('bpBlock', { p: t(`bp_${id}`) }) : left ? t('bpSoon', { p: t(`bp_${id}`), n: secs }) : t(`bp_${id}`) }}</b><small v-if="!blocked && left">{{ t(`bp_${id}_d`) }}</small></div>
    <i v-if="left" :style="{ width: `${left * 100}%` }" />
  </div>
</template>

<style scoped>
.warning { position: absolute; left: 32px; top: 16px; z-index: 1; display: flex; align-items: center; gap: 12px; padding: 10px 18px 14px 14px; overflow: hidden; border-radius: 12px; background: var(--c1); color: var(--key-ink); box-shadow: 0 5px 0 var(--c1-edge); font-size: var(--text-s); line-height: 1.3; animation: come .2s ease-out; }
.blocked { background: var(--c2); box-shadow: 0 5px 0 var(--c2-edge); }
b, small { display: block; }
b { font-size: calc(18px * var(--scale)); font-weight: 700; font-variant-numeric: tabular-nums; }
small { font-size: inherit; }
i { position: absolute; left: 0; bottom: 0; height: 5px; background: var(--key-ink); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes come { from { transform: translateX(-30px); } }
@media (max-width: 600px) { .warning { left: 8px; top: 8px; padding: 6px 12px 10px 10px; } b { font-size: calc(16px * var(--scale)); } }
</style>
