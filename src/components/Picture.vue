<script setup>
/* Escena compuesta de cuadros/ con sus personajes puestos. foe: archivo de luchadores/ · letter: la de la tecla, en las peanas */
import { computed, inject, ref, useId } from 'vue'
import { BOXES, cast, PICTURES, uniq } from '../icons.js'

const props = defineProps({ name: { type: String, required: true }, hero: { type: String, default: '' }, foe: { type: String, default: 'enemigo' }, letter: { type: String, default: '' }, run: Boolean })
const id = useId()
const mine = inject('hero', ref('lete')) // el de la partida en curso
const body = computed(() => uniq(cast(PICTURES[props.name], { hero: props.hero || mine.value, foe: props.foe, letter: props.letter }), id))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
  <svg class="picture alive" :class="{ run }" aria-hidden="true" :viewBox="BOXES[name]" v-html="body" />
</template>

<style scoped>
.picture { display: block; overflow: visible; }
</style>
