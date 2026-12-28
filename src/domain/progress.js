import { PROGRESS as P } from './balance.js'

/* Nivel del jugador, que se conserva entre partidas. Todo sale de la experiencia total `xp`. */
export const levelOf = xp => P.levels.findLastIndex(min => xp >= min) + 1
export const openBiomes = xp => P.startBiomes + levelOf(xp) - 1
/* nivel que hace falta para el bioma i */
export const levelFor = i => Math.max(1, i - P.startBiomes + 2)
/* { level, have, need } dentro del nivel actual; need es 0 en el último */
export const levelInfo = (xp) => {
  const level = levelOf(xp), from = P.levels[level - 1], to = P.levels[level]
  return { level, have: xp - from, need: to == null ? 0 : to - from }
}
