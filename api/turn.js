/* Función de Vercel: GET /api/turn
   Entrega credenciales TURN temporales de Cloudflare Realtime al juego, sin exponer la clave en el navegador.

   Variables de entorno (Vercel → Settings → Environment Variables):
     CF_TURN_KEY_ID       ID de la TURN key (Cloudflare → Realtime → TURN Server)
     CF_TURN_API_TOKEN    API token de esa TURN key
   Freno de gasto (opcional, recomendado):
     CF_ACCOUNT_ID        ID de tu cuenta de Cloudflare
     CF_ANALYTICS_TOKEN   API token con permiso "Account Analytics: Read"
     TURN_LIMIT_GB        GB de TURN al mes a partir de los cuales se dejan de dar credenciales (por defecto 950)

   Con el freno activo, al llegar al límite la función devuelve una lista vacía: el juego sigue funcionando
   con conexión directa (y el relevo público de PeerJS), pero ya no gasta TURN de Cloudflare. */

const GB = 1024 ** 3
/* vida de las credenciales: 4 h (el juego las pide de nuevo antes de que venzan, ver room.js) */
const TTL = 4 * 3600
let usageCache = { at: 0, bytes: 0 }

const monthEgressBytes = async () => {
  const { CF_ACCOUNT_ID, CF_ANALYTICS_TOKEN } = process.env
  if (!CF_ACCOUNT_ID || !CF_ANALYTICS_TOKEN) return null
  if (Date.now() - usageCache.at < 10 * 60 * 1000) return usageCache.bytes // consulta como mucho cada 10 min
  const now = new Date()
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString().slice(0, 10)
  const today = now.toISOString().slice(0, 10)
  const query = `query($a:String!,$d0:Date!,$d1:Date!){viewer{accounts(filter:{accountTag:$a}){
    callsTurnUsageAdaptiveGroups(filter:{date_geq:$d0,date_leq:$d1},limit:1){sum{egressBytes}}}}}`
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${CF_ANALYTICS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { a: CF_ACCOUNT_ID, d0: first, d1: today } }),
  })
  const j = await r.json()
  if (j.errors && j.errors.length) throw new Error(j.errors[0].message)
  const g = j?.data?.viewer?.accounts?.[0]?.callsTurnUsageAdaptiveGroups?.[0]
  const bytes = g?.sum?.egressBytes || 0
  usageCache = { at: Date.now(), bytes }
  return bytes
}

/* solo se dan credenciales a la propia página del juego (no a scripts ni a otras webs).
   Los navegadores mandan Sec-Fetch-Site (no se puede fijar desde JS); si falta, se mira el Referer. */
const sameSite = (req) => {
  const h = req.headers || {}
  const site = h['sec-fetch-site']
  if (site) return site === 'same-origin'
  try { return new URL(h.referer || '').host === h.host } catch { return false }
}

const handler = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (!sameSite(req)) return res.status(403).json({ iceServers: [], reason: 'forbidden' })
  // se limpian espacios, saltos de línea y comillas que a veces se pegan con el valor
  const clean = v => String(v || '').trim().replace(/^['"]|['"]$/g, '')
  const CF_TURN_KEY_ID = clean(process.env.CF_TURN_KEY_ID), CF_TURN_API_TOKEN = clean(process.env.CF_TURN_API_TOKEN)
  if (!CF_TURN_KEY_ID || !CF_TURN_API_TOKEN) {
    return res.status(200).json({ iceServers: [], reason: 'not-configured' })
  }

  /* freno de gasto */
  const limitGB = +process.env.TURN_LIMIT_GB || 950
  try {
    const used = await monthEgressBytes()
    if (used != null && used >= limitGB * GB) {
      return res.status(200).json({ iceServers: [], reason: 'monthly-limit', usedGB: +(used / GB).toFixed(1), limitGB })
    }
  } catch (e) {
    // si la consulta de uso falla, se sigue dando servicio (se registra para revisarlo)
    console.warn('[turn] no se pudo leer el uso de TURN:', e.message)
  }

  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${CF_TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${CF_TURN_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: TTL }),
    })
    if (!r.ok) {
      const body = (await r.text()).slice(0, 300)
      const hint = r.status === 401 || r.status === 403
        ? 'Token rechazado: CF_TURN_API_TOKEN debe ser el API token (secret) de la TURN key, no un token de la cuenta.'
        : r.status === 404 ? 'TURN key no encontrada: revisa CF_TURN_KEY_ID.' : 'Respuesta inesperada de Cloudflare.'
      console.error('[turn] Cloudflare', r.status, body)
      // el diagnóstico queda solo en el registro de Vercel, no en la respuesta pública
      console.error('[turn]', hint, 'keyIdLength', CF_TURN_KEY_ID.length, 'tokenLength', CF_TURN_API_TOKEN.length)
      return res.status(200).json({ iceServers: [], reason: 'error' })
    }
    const j = await r.json()
    let servers = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : []
    // los navegadores bloquean el puerto 53: se quitan esas URLs para no esperar en vano
    servers = servers
      .map(s => ({ ...s, urls: [].concat(s.urls).filter(u => !/:53(\?|$)/.test(u)) }))
      .filter(s => s.urls.length)
    return res.status(200).json({ iceServers: servers })
  } catch (e) {
    console.error('[turn]', e.message)
    return res.status(200).json({ iceServers: [], reason: 'error' })
  }
}
export default handler
