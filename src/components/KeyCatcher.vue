<script>
/* Escucha el teclado mientras está montado. No dibuja nada: el input es uno solo y vive en engine/keyboard.js.
   tab: pantalla de juego, donde Tab elige ayuda y escribir es la única forma de avanzar */
import { onBeforeUnmount, onMounted } from 'vue'
import { listen } from '../engine/keyboard.js'

export default {
  props: { tab: Boolean },
  emits: ['char', 'power', 'release', 'cycle', 'space'],
  setup(props, { emit }) {
    let stop
    onMounted(() => { stop = listen(props.tab, emit) })
    onBeforeUnmount(() => stop())
    return () => null
  },
}
</script>
