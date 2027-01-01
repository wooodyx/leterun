import { miniOf } from './domain/run.js'
import { settings } from './settings.js'
import { DICTS, t } from './i18n.js'

/* Nombres de lo que sale en una partida: los del tema, si tiene, o los del bioma */
export const topicText = (id, key) => DICTS[settings.lang].topicTexts[id]?.[key]
export const placeName = run => topicText(run.topic, 'name') ?? t('zones')[run.biomes[run.zone]]
export const foeName = (run, kind) => {
  switch (kind) {
    case 'boss': return topicText(run.topic, 'boss') ?? t('bosses')[run.biomes[run.zone]]
    case 'mini': return topicText(run.topic, 'minis')?.[miniOf(run)] ?? t('n_mini')
    default: return t('enemy')
  }
}
export const powerName = (run, id) => topicText(run.topic, id) ?? t(`bp_${id}`)
