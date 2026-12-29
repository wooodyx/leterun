import { reactive, watch } from 'vue'
import { rules } from './engine/typing.js'

const read = (k) => { try { return localStorage.getItem(`leterun-${k}`) } catch { return null } }
const write = (k, v) => {
  try {
    if (v == null) localStorage.removeItem(`leterun-${k}`)
    else localStorage.setItem(`leterun-${k}`, v)
  } catch { /* sin almacenamiento se juega igual, solo no se guarda */ }
}
/* valores posibles de cada ajuste; el primero es el normal */
export const CHOICES = { lang: ['es', 'en'], level: ['easy', 'normal', 'hard'], text: ['normal', 'big', 'huge'], motion: ['full', 'less'], sound: ['on', 'off'], omit: ['off', 'on'] }
const valid = (k, fallback) => { const v = read(k); return CHOICES[k].includes(v) ? v : fallback }
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const settings = reactive({
  lang: valid('lang', navigator.language.startsWith('en') ? 'en' : 'es'),
  name: read('name') || '',
  level: valid('level', 'normal'),
  text: valid('text', 'normal'),
  motion: valid('motion', calm ? 'less' : 'full'), // sin elegir, sigue al sistema
  sound: valid('sound', 'on'),
  omit: valid('omit', 'off'), // omitir tildes: se ven, pero no hace falta escribirlas
  asked: read('asked') || '', // ya respondió si sabe hacer tildes
})
for (const k of ['lang', 'name', 'level', 'text', 'motion', 'sound', 'omit', 'asked']) watch(() => settings[k], v => write(k, v))
watch(() => settings.omit, (v) => { rules.accents = v !== 'on' }, { immediate: true, flush: 'sync' })
/* tokens.css usa estas clases */
watch(() => [settings.lang, settings.text, settings.motion], ([lang, text, motion]) => {
  Object.assign(document.documentElement, { lang, className: `text-${text} motion-${motion}` })
}, { immediate: true })

/* experiencia ganada en Aventura: se conserva entre partidas */
export const progress = reactive({ xp: Math.max(0, Math.floor(Number(read('xp'))) || 0) })
watch(() => progress.xp, v => write('xp', v), { flush: 'sync' })

export const saveRun = run => write('run', run && JSON.stringify(run))
export const loadRun = () => { try { return JSON.parse(read('run')) } catch { return null } }
