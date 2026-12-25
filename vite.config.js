import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

/* `vite dev` no ejecuta api/: este middleware sirve /api/turn con las claves de .env,
   que se quedan en el proceso de Node y nunca pasan al navegador. */
const devTurn = (mode) => ({
  name: 'leterun-dev-turn',
  apply: 'serve',
  configureServer(server) {
    const env = loadEnv(mode, process.cwd(), ['CF_', 'TURN_'])
    Object.assign(process.env, env)
    server.middlewares.use('/api/turn', async (req, res) => {
      const { default: handler } = await import('./api/turn.js')
      res.status = (code) => { res.statusCode = code; return res }
      res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
      await handler(req, res)
    })
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [vue(), devTurn(mode)],
  test: { include: ['tests/**/*.test.js'] },
}))
