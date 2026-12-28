import { onBeforeUnmount, onMounted } from 'vue'

/* Alt pulsada y soltada sola. Actúa al soltar, para no saltar con Alt+Tab, AltGr (en Windows es Ctrl+Alt) ni Option+letra, que en Mac pone tildes.
   Se anula lo que hace el navegador: en Windows, Alt sola lleva el foco a su menú */
export const useAlt = (fn) => {
  let alone = false
  const cancel = () => { alone = false }
  const down = (e) => {
    if (e.key !== 'Alt' || e.ctrlKey || e.shiftKey || e.metaKey) return cancel()
    e.preventDefault()
    if (!e.repeat) alone = true
  }
  const up = (e) => {
    if (e.key !== 'Alt') return
    e.preventDefault()
    if (alone) fn()
    cancel()
  }
  const all = [['keydown', down], ['keyup', up], ['pointerdown', cancel], ['blur', cancel]]
  onMounted(() => all.forEach(([k, f]) => window.addEventListener(k, f)))
  onBeforeUnmount(() => all.forEach(([k, f]) => window.removeEventListener(k, f)))
}
