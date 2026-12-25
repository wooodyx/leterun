<script setup>
/* un carril por corredor: { id, name, color, p: 0..1, me, frozen, shield, turbo, left, power } */
defineProps({ racers: { type: Array, required: true }, marks: { type: Array, default: () => [] } })
</script>

<template>
  <div class="lanes">
    <div v-for="r in racers" :key="r.id" class="lane" :class="{ me: r.me, left: r.left }">
      <span class="lane-name">{{ r.name }}<b v-if="r.power">{{ r.power }}</b></span>
      <div class="rail">
        <i class="end">A</i>
        <div class="path">
          <u v-for="m in marks" :key="m" :style="{ left: m * 100 + '%' }" />
          <span class="trail" :style="{ width: r.p * 100 + '%', background: `var(--c${r.color})` }" />
          <span class="ball" :class="{ frozen: r.frozen, shield: r.shield, turbo: r.turbo }" :style="{ left: r.p * 100 + '%', background: `var(--c${r.color})` }" />
        </div>
        <i class="end">B</i>
      </div>
    </div>
  </div>
</template>
