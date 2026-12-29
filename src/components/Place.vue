<script setup>
/* Lugar con opciones: tienda, noche y eventos. art: escena de cuadros/ */
import { computed } from 'vue'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'
import Picture from './Picture.vue'

const props = defineProps({ board: { type: Object, required: true }, zone: { type: Number, required: true }, art: { type: String, required: true } })
defineEmits(['pick'])
const DIM = { tienda: 0.3, noche: 0.5 }
const tall = computed(() => props.art in DIM) // tienda y noche: tarjetas verticales
const options = computed(() => props.board.options.map(o => ({ look: tall.value ? 'tall' : 'card', ...o })))
</script>

<template>
  <div class="act" :class="art">
    <Landscape :zone="zone" :dim="DIM[art] || .2" />
    <section class="scene"><Picture :name="art" preserveAspectRatio="xMidYMax meet" /></section>
    <div class="heading"><h1>{{ board.title }}</h1><p v-if="board.desc">{{ board.desc }}</p></div>
    <ChoiceBoard :options="options" @pick="$emit('pick', $event)" />
  </div>
</template>

<style scoped>
/* en la tienda, el texto va a la izquierda del puesto */
@media (min-width: 901px) {
  .tienda .heading { position: absolute; left: max(24px, 6vw); top: 21%; max-width: 430px; text-align: left; }
  .tienda .heading h1 { font-size: 44px; }
}
@media (max-width: 900px) { .tienda .scene > .picture { left: -21%; } }
@media (max-width: 600px) { .tienda .scene { min-height: 150px; } .tienda .scene > .picture { left: -92%; width: 200%; } }
</style>
