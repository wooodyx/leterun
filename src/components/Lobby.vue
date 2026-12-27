<script setup>
/* Entrada a Carrera: crear sala o entrar con código, y la espera mientras conecta */
import { computed, ref } from 'vue'
import { cleanCode, createRoom, joinRoom, leave, room } from '../net/room.js'
import { SCENES } from '../icons.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'

const props = defineProps({ invite: { type: String, default: '' } })
defineEmits(['exit'])
const code = ref(cleanCode(props.invite))
/* estos errores son del código escrito; los demás, de la conexión */
const badCode = computed(() => ['notfound', 'full', 'busy'].includes(room.error))
</script>

<template>
  <main v-if="room.phase === 'connecting'" class="connecting">
    <div class="path" aria-hidden="true"><span class="k">A</span><div class="rail"><span class="runner"><Ball :size="1.18" /></span></div><span class="k off">B</span></div>
    <div role="status"><h1>{{ t(room.isHost ? 'opening' : 'joining') }}</h1><p class="big">{{ room.code }}</p></div>
    <button type="button" class="cancel" @click="leave">{{ t('cancel') }}</button>
  </main>

  <main v-else class="entry">
    <section class="left">
      <div><button type="button" class="exit" @click="$emit('exit')">{{ t('back') }}</button></div>
      <div class="form">
        <div><h1>{{ t('race') }}</h1><p class="sub">{{ t('raceSub') }}</p></div>
        <p v-if="room.error && !badCode" class="error" role="alert">{{ t(`err_${room.error}`) }}</p>
        <label>{{ t('name') }}<input v-model="settings.name" class="name" maxlength="14" autocomplete="off"></label>
        <form class="join" @submit.prevent="joinRoom(code, settings.name, settings.lang)">
          <div>
            <label>{{ t('code') }}<input :value="code" class="code" :class="{ bad: badCode }" :placeholder="t('codeHint')" :aria-invalid="badCode" aria-describedby="code-error" maxlength="5" autocomplete="off" @input="code = $event.target.value = cleanCode($event.target.value)"></label>
            <p v-if="badCode" id="code-error" class="error" role="alert">{{ t(`err_${room.error}`) }}</p>
          </div>
          <button type="submit" class="main">{{ t('join') }}</button>
        </form>
        <div class="create"><span>{{ t('noInvite') }}</span><button type="button" @click="createRoom(settings.name, settings.lang)">{{ t('create') }}</button></div>
      </div>
      <div />
    </section>
    <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
    <div class="art"><svg aria-hidden="true" viewBox="0 0 560 728" preserveAspectRatio="xMaxYMid slice" v-html="SCENES.carrera" /></div>
  </main>
</template>

<style scoped>
main { display: flex; min-height: 100vh; line-height: 1.4; }
h1, p { margin: 0; }
.connecting { flex-direction: column; align-items: center; justify-content: center; gap: 44px; padding: 32px 20px; text-align: center; }
.connecting h1 { font-size: 32px; }
.big { margin-top: 8px; color: var(--accent); font: 700 24px var(--mono); letter-spacing: .12em; }
.path { display: flex; align-items: center; gap: 30px; width: 100%; max-width: 640px; }
.k { flex: none; width: 64px; height: 74px; border-radius: 11px; background: var(--key); color: var(--key-ink); box-shadow: 0 6px 0 var(--key-edge); font: 700 40px/70px var(--mono); }
.off { background: var(--panel); color: var(--ink); box-shadow: 0 6px 0 var(--line); }
.rail { position: relative; flex: 1; height: 6px; margin: 44px 20px 0; border-radius: 3px; background: var(--line); }
.runner { position: absolute; left: 50%; animation: go 1.6s ease-in-out infinite alternate; }
@keyframes go { from { left: 4%; } to { left: 96%; } }
.cancel { min-height: 52px; padding: 0 28px; font-size: 17px; }

.left { flex: 1 1 56%; display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 14px 32px 32px; }
.exit { min-height: 44px; }
.form { display: grid; gap: 26px; width: 100%; max-width: 520px; margin: 0 auto; }
.form h1 { font-size: 38px; line-height: 1.2; }
.sub { margin-top: 6px; color: var(--dim); font-size: 18px; }
label { display: grid; gap: 6px; font-size: 16px; }
input { width: 100%; height: 56px; padding: 0 16px; border: 2px solid var(--line); border-radius: 10px; background: var(--panel-edge); color: var(--ink); font: 18px var(--ui); }
input::placeholder { color: var(--dim); opacity: 1; }
.code { color: var(--accent); font: 700 26px var(--mono); letter-spacing: .12em; }
.code::placeholder { font-weight: 400; letter-spacing: .04em; }
.code.bad { border-color: var(--bad); }
.join { display: grid; gap: 18px; padding: 24px; border: 2px solid var(--line); border-radius: 16px; }
.join button { min-height: 52px; font-size: 18px; }
.error { display: flex; gap: 8px; color: var(--bad); font-size: 16px; }
.error::before { content: '!'; flex: none; width: 20px; height: 20px; border-radius: 50%; background: var(--bad); color: var(--bg); font-weight: 700; line-height: 20px; text-align: center; }
.join .error { margin-top: 8px; }
.create { display: flex; align-items: center; justify-content: space-between; gap: 18px; font-size: 17px; }
.create button { min-height: 52px; padding: 0 24px; }
.art { position: relative; flex: 1 1 44%; min-height: 170px; overflow: hidden; }
.art svg { position: absolute; inset: 0; width: 100%; height: 100%; }
@media (max-height: 740px) { .form { gap: 16px; } .join { gap: 12px; padding: 16px; } }
@media (max-width: 860px) { .entry { flex-direction: column; } .left { flex: none; gap: 14px; padding: 10px 16px 16px; } .art { flex: 1; } .join { padding: 16px; } .path { gap: 12px; } }
</style>
