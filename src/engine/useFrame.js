import { onBeforeUnmount, onMounted } from 'vue'

/* llama a fn(ahora, delta) en cada fotograma; el delta se limita para que cambiar de pestaña no dé un salto */
export const useFrame = (fn) => {
  let raf = 0, last = 0
  const loop = () => {
    const now = performance.now()
    fn(now, Math.min(100, now - last))
    last = now
    raf = requestAnimationFrame(loop)
  }
  onMounted(() => { last = performance.now(); raf = requestAnimationFrame(loop) })
  onBeforeUnmount(() => cancelAnimationFrame(raf))
}
