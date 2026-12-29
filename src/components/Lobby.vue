<script setup>
/* Entrada a Carrera: crear sala o entrar con código, y la espera mientras conecta */
import { computed, ref } from 'vue'
import { cleanCode, createRoom, joinRoom, leave, room } from '../net/room.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Landscape from './Landscape.vue'
import Picture from './Picture.vue'

const props = defineProps({ invite: { type: String, default: '' } })
defineEmits(['exit'])
const code = ref(cleanCode(props.invite))
/* estos errores son del código escrito; los demás, de la conexión */
const badCode = computed(() => ['notfound', 'full', 'busy'].includes(room.error))
</script>

<template>
  <main v-if="room.phase === 'connecting'" class="page connecting">
    <Landscape :zone="3" :dim=".45" />
    <div class="path" aria-hidden="true"><span class="runner"><Fighter name="corredor-0" run /></span></div>
    <div role="status"><h1>{{ t(room.isHost ? 'opening' : 'joining') }}</h1><p class="code-big">{{ room.code }}</p></div>
    <button type="button" class="cancel" @click="leave">{{ t('cancel') }}</button>
  </main>

  <main v-else class="page">
    <Landscape :zone="3" :dim=".2" />
    <Picture class="racers" name="carrera" run />
    <header><button type="button" class="hud exit" @click="$emit('exit')">{{ t('back') }}</button></header>
    <div class="form">
        <div><h1>{{ t('race') }}</h1><p class="sub">{{ t('raceSub') }}</p></div>
        <p v-if="room.error && !badCode" class="error" role="alert">{{ t(`err_${room.error}`) }}</p>
        <label>{{ t('name') }}<input v-model="settings.name" class="name" maxlength="14" autocomplete="off"></label>
        <form class="join panel" @submit.prevent="joinRoom(code, settings.name, settings.lang)">
          <div>
            <label>{{ t('code') }}<input :value="code" class="code" :class="{ bad: badCode }" :placeholder="t('codeHint')" :aria-invalid="badCode" aria-describedby="code-error" maxlength="5" autocomplete="off" @input="code = $event.target.value = cleanCode($event.target.value)"></label>
            <p v-if="badCode" id="code-error" class="error" role="alert">{{ t(`err_${room.error}`) }}</p>
          </div>
          <button type="submit" class="go">{{ t('join') }}</button>
        </form>
        <div class="create"><span>{{ t('noInvite') }}</span><button type="button" @click="createRoom(settings.name, settings.lang)">{{ t('create') }}</button></div>
      </div>
    <span />
  </main>
</template>

<style scoped>
h1, p { margin: 0; }
.connecting { align-items: center; justify-content: center; gap: 40px; text-align: center; }
.connecting h1 { font: 700 34px/1.2 var(--mono); text-shadow: var(--lift-title); }
.code-big { margin-top: 10px; color: var(--accent); font: 700 28px var(--mono); letter-spacing: .12em; }
.path { width: min(560px, 80%); height: 130px; border-bottom: 10px solid #35525a; border-radius: 0 0 6px 6px; }
.runner { display: block; width: 124px; height: 130px; animation: go 1.6s ease-in-out infinite alternate; }
.path { container-type: inline-size; }
@keyframes go { to { transform: translateX(calc(100cqw - 124px)); } }
.cancel { min-height: 56px; padding: 0 30px; font-size: 18px; }

.exit { min-height: 48px; }
.racers { position: absolute !important; right: 0; bottom: 12%; width: 50%; }
.form { display: grid; gap: 24px; width: min(500px, 100%); margin-left: clamp(0px, 4vw, 100px); }
.form h1 { font: 700 54px/1.1 var(--mono); text-shadow: 0 5px 0 #061219; }
.sub { margin-top: 12px; font-size: calc(19px * var(--scale)); text-shadow: var(--lift); }
label { display: grid; gap: 7px; font-size: calc(17px * var(--scale)); font-weight: 650; }
input { width: 100%; height: 60px; padding: 0 18px; border: 0; border-radius: 16px; background: #081a20; box-shadow: inset 0 5px 10px #02090d, 0 0 0 3px var(--line); color: var(--ink); font: 19px var(--ui); }
input::placeholder { color: var(--dim); opacity: 1; }
.code { color: var(--accent); font: 700 28px var(--mono); letter-spacing: .14em; }
.code::placeholder { font-size: 20px; font-weight: 400; letter-spacing: .02em; }
.code.bad { box-shadow: inset 0 5px 10px #02090d, 0 0 0 3px var(--bad); }
.panel { display: grid; gap: 22px; padding: 24px 26px 32px; border-radius: 26px; background: var(--panel-face); box-shadow: var(--panel-shadow); }
.error { display: flex; gap: 8px; color: #ffa898; font-size: 16px; }
.error::before { content: '!'; flex: none; width: 20px; height: 20px; border-radius: 50%; background: var(--bad); color: var(--bg); font-weight: 700; line-height: 20px; text-align: center; }
.join .error { margin-top: 10px; }
.create { display: flex; align-items: center; justify-content: space-between; gap: 18px; font-size: calc(18px * var(--scale)); text-shadow: var(--lift); }
.create button { min-height: 60px; padding: 0 28px; border-radius: 18px; background: var(--dark-face); box-shadow: var(--dark-shadow); font-size: 19px; }
@media (max-height: 740px) { .form { gap: 14px; } .form h1 { font-size: 40px; } .panel { gap: 14px; padding: 16px 22px 24px; } input { height: 52px; } }
@media (max-width: 860px) { .page { justify-content: flex-start; } .racers { position: relative !important; order: 3; right: auto; bottom: auto; width: min(100%, 460px); margin: 4px auto 0; } .form { margin: 0 auto; } .form h1 { font-size: 38px; } .connecting { justify-content: center; } }
</style>
