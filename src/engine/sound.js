import { settings } from '../settings.js'
import { hooks } from './typing.js'

/* Sonidos de src/assets/sonidos/: teclas · error · oro · perdiste · completo. Si falta un archivo, ese momento queda en silencio.
   Web Audio y no <audio>, para que teclas y errores suenen al instante aunque se repitan. */
const files = import.meta.glob('../assets/sonidos/*.{mp3,ogg,wav}', { eager: true, query: '?url', import: 'default' })
const urls = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]))
/* gap: ms entre dos iguales, para que una racha no se amontone · cut: segundos que suena, si no es entero · vary: cambio de tono al azar */
const MIX = {
  teclas: { volume: 0.3, gap: 25, cut: 0.2, vary: 0.08 }, error: { volume: 0.3, gap: 90 },
  oro: { volume: 0.6, gap: 90 }, perdiste: { volume: 0.7, gap: 90 }, completo: { volume: 0.6, gap: 90 },
}
const buffers = {}, starts = {}, last = {}
let ctx = null

const load = async (name) => {
  try {
    const res = await fetch(urls[name])
    const buffer = await ctx.decodeAudioData(await res.arrayBuffer()), data = buffer.getChannelData(0)
    const peak = data.reduce((top, v) => Math.max(top, Math.abs(v)), 0)
    /* los archivos empiezan con un silencio que se oiría como retraso */
    starts[name] = Math.max(0, data.findIndex(v => Math.abs(v) > peak * 0.03) / buffer.sampleRate - 0.003)
    buffers[name] = buffer
  } catch { /* sin ese sonido se juega igual */ }
}
/* los navegadores solo dejan sonar después de una tecla o un toque; iOS lo vuelve a suspender al salir de la página */
const wake = async () => {
  if (settings.sound === 'off' || !globalThis.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    for (const name of Object.keys(urls)) load(name)
  }
  try { if (ctx.state !== 'running') await ctx.resume() } catch { /* se intenta otra vez con la siguiente tecla */ }
}
for (const e of ['keydown', 'pointerdown', 'touchend']) window.addEventListener(e, wake, true)

export const play = (name) => {
  const now = performance.now(), { volume, gap, cut, vary = 0 } = MIX[name]
  if (settings.sound === 'off' || !buffers[name] || ctx.state !== 'running' || now - (last[name] ?? -gap) < gap) return
  last[name] = now
  const source = ctx.createBufferSource(), gain = ctx.createGain()
  source.buffer = buffers[name]
  gain.gain.value = volume
  source.playbackRate.value = 1 + (Math.random() - 0.5) * vary
  source.connect(gain).connect(ctx.destination)
  if (cut) source.start(0, starts[name], cut)
  else source.start(0, starts[name])
}
hooks.hit = () => play('teclas')
hooks.miss = () => play('error')
