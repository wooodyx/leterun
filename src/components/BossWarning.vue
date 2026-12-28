<script setup>
/* Aviso de un poder del boss, en el centro del paisaje y con toda la pantalla en alerta hasta que lo lanza. left: parte del aviso que queda (0..1) · sin left, muestra cómo terminó */
import { t } from '../i18n.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, required: true }, left: { type: Number, default: 0 }, secs: { type: String, default: '' }, blocked: Boolean })
</script>

<template>
  <div v-if="left" class="alarm" aria-hidden="true" />
  <div class="warning" :class="{ blocked }">
    <Icon :name="id" on-key :size="52" />
    <!-- los segundos no se anuncian: solo el nombre del poder -->
    <span class="sr" role="status">{{ blocked ? t('bpBlock', { p: t(`bp_${id}`) }) : `${t(`bp_${id}`)}. ${t(`bp_${id}_d`)}` }}</span>
    <div aria-hidden="true"><b>{{ blocked ? t('bpBlock', { p: t(`bp_${id}`) }) : left ? t('bpSoon', { p: t(`bp_${id}`), n: secs }) : t(`bp_${id}`) }}</b><small v-if="!blocked && left">{{ t(`bp_${id}_d`) }}</small></div>
    <i v-if="left" :style="{ width: `${left * 100}%` }" />
  </div>
</template>

<style scoped>
/* pulso lento: menos de dos destellos por segundo */
.alarm { position: fixed; inset: 0; z-index: 8; box-shadow: inset 0 0 0 8px var(--c1), inset 0 0 120px color-mix(in srgb, var(--c1) 70%, transparent); pointer-events: none; animation: alarm .7s ease-in-out infinite alternate; }
@keyframes alarm { from { opacity: .35; } }
/* 112px: lo que ocupan las dos vías, abajo */
.warning { position: absolute; left: 50%; top: calc((100% - 112px) / 2); z-index: 2; display: flex; align-items: center; gap: 18px; width: max-content; max-width: calc(100% - 16px); padding: 14px 28px 20px 20px; transform: translate(-50%, -50%); overflow: hidden; border-radius: 12px; background: var(--c1); color: var(--key-ink); box-shadow: 0 5px 0 var(--c1-edge); font-size: var(--text-s); line-height: 1.3; animation: come .2s ease-out; }
.blocked { background: var(--c2); box-shadow: 0 5px 0 var(--c2-edge); }
b, small { display: block; }
b { font-size: calc(28px * var(--scale)); line-height: 1.15; font-weight: 700; font-variant-numeric: tabular-nums; }
small { font-size: calc(17px * var(--scale)); }
i { position: absolute; left: 0; bottom: 0; height: 5px; background: var(--key-ink); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes come { from { transform: translate(-50%, -50%) scale(.7); } }
@media (max-width: 600px) { .warning { top: 8px; gap: 12px; padding: 8px 14px 13px 12px; transform: translate(-50%, 0); animation: none; } .warning .icon { width: 36px; height: 36px; } b { font-size: calc(19px * var(--scale)); } small { font-size: var(--text-s); } }
</style>
