import { onBeforeUnmount, onMounted } from 'vue'

/* Esc llega solo a la última pantalla abierta (ajustes, encima de pausa, encima del juego) */
const stack = []
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.repeat || e.isComposing || !stack.length) return
  e.preventDefault()
  stack.at(-1)()
})
export const useEscape = (fn) => {
  onMounted(() => stack.push(fn))
  onBeforeUnmount(() => stack.splice(stack.indexOf(fn), 1))
}
