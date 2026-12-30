<script>
/* Escucha el teclado mientras está montado. No dibuja nada: el input es uno solo y vive en engine/keyboard.js.
   tab: pantalla de juego, donde Tab elige ayuda y escribir es la única forma de avanzar
   keys: abre el teclado en táctil. Va incluido en tab; los demás solo oyen un teclado físico */
import { onBeforeUnmount, onMounted } from 'vue'
import { listen } from '../engine/keyboard.js'

export default {
  props: { tab: Boolean, keys: Boolean },
  emits: ['char', 'power', 'release', 'cycle', 'space'],
  setup(props, { emit }) {
    let stop
    onMounted(() => { stop = listen(props, emit) })
    onBeforeUnmount(() => stop())
    return () => null
  },
}
</script>
