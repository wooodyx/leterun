import { reactive, watch } from 'vue'

const read = (k) => { try { return localStorage.getItem(`leterun-${k}`) } catch { return null } }
const write = (k, v) => {
  try {
    if (v == null) localStorage.removeItem(`leterun-${k}`)
    else localStorage.setItem(`leterun-${k}`, v)
  } catch { /* sin almacenamiento se juega igual, solo no se guarda */ }
}
export const settings = reactive({
  lang: read('lang') || (navigator.language.startsWith('en') ? 'en' : 'es'),
  name: read('name') || '',
  level: read('level') || 'normal',
})
for (const k of ['lang', 'name', 'level']) watch(() => settings[k], v => write(k, v))
watch(() => settings.lang, (v) => { document.documentElement.lang = v }, { immediate: true })

export const saveRun = run => write('run', run && JSON.stringify(run))
export const loadRun = () => { try { return JSON.parse(read('run')) } catch { return null } }
