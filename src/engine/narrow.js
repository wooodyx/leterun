import { ref } from "vue";

const below = (px) => {
  const media = matchMedia(`(max-width: ${px}px)`),
    yes = ref(media.matches);
  media.addEventListener("change", () => {
    yes.value = media.matches;
  });
  return yes;
};
/* mismos cortes que las reglas CSS: móvil, y móvil o tableta */
export const narrow = below(600);
export const slim = below(900);
