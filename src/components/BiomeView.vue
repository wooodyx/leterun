<script setup>
/* Vista de un bioma con su boss: cabecera de su tarjeta y anuncio de bioma nuevo. boss: otro dibujo de luchadores/ · shut: todavía sin abrir */
import { computed, useId } from 'vue'
import { FIGHTERS, LANDS, uniq } from '../icons.js'
import Icon from './Icon.vue'

const props = defineProps({ biome: { type: Number, required: true }, boss: { type: String, default: '' }, shut: Boolean })
const id = useId()
const body = computed(() => `${uniq(LANDS[props.biome], id)}<g transform="translate(710 262) scale(.8)">${uniq(FIGHTERS[props.boss || `boss-${props.biome}`], `${id}b`)}</g>`)
</script>

<template>
  <span class="view" :class="{ shut }" aria-hidden="true">
    <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
    <svg class="alive" :class="{ still: shut }" viewBox="330 40 760 400" preserveAspectRatio="xMidYMid slice" v-html="body" />
    <span v-if="shut" class="lock"><Icon name="candado" on-key :size="30" /></span>
  </span>
</template>

<style scoped>
.view { position: relative; display: block; overflow: hidden; }
svg { display: block; width: 100%; height: 100%; }
.shut svg { filter: grayscale(1) brightness(.5); }
.lock { position: absolute; left: 50%; top: 50%; display: grid; place-items: center; width: 54px; height: 54px; border-radius: 15px; background: var(--key-face); box-shadow: inset 0 3px 0 #fff, 0 6px 0 var(--key-side), 0 12px 14px rgb(2 9 13 / .5); transform: translate(-50%, -54%); }
</style>
