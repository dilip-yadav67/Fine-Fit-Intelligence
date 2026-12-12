import http from 'node:http'
import { config } from './config.js'
import { HttpError, isReply, readJson, send, setCors } from './http.js'
import { authRoutes } from './routes/auth.js'
import { memberRoutes } from './routes/members.js'
import { listRoutes } from './routes/lists.js'
import { aiRoutes } from './routes/ai.js'

const routes = [
  { method: 'GET', path: '/', handler: async () => ({ ok: true, name: 'Fine Fit Studio API' }) },
  { method: 'GET', path: '/health', handler: async () => ({ ok: true }) },
  ...authRoutes,
  ...memberRoutes,
  ...listRoutes,
  ...aiRoutes,
].map((r) => ({
  ...r,
  // "/members/:phone"  ->  /^\/members\/([^/]+)$/
  names: [...r.path.matchAll(/:(\w+)/g)].map((m) => m[1]),
  regex: new RegExp('^' + r.path.replace(/:\w+/g, '([^/]+)') + '/?$'),
}))

const server = http.createServer(async (req, res) => {
  setCors(res)
  if (req.method === 'OPTIONS') return send(res, 204)

  try {
    const { pathname } = new URL(req.url, 'http://localhost')
    let pathFound = false

    for (const r of routes) {
      const m = pathname.match(r.regex)
      if (!m) continue
      pathFound = true
      if (r.method !== req.method) continue

      const params = {}
      try {
        r.names.forEach((name, i) => (params[name] = decodeURIComponent(m[i + 1])))
      } catch {
        throw new HttpError(400, 'Bad URL.')
      }
      const body = req.method === 'POST' || req.method === 'PUT' ? await readJson(req) : {}

      const result = await r.handler({ req, body, params, ip: req.socket.remoteAddress })
      return isReply(result) ? send(res, result.status, result.data) : send(res, 200, result)
    }

    throw new HttpError(pathFound ? 405 : 404, pathFound ? 'Method not allowed.' : 'Not found.')
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { message: err.message })
    console.error(err)
    send(res, 500, { message: 'Something went wrong on the server.' })
  }
})

server.listen(config.port, () => {
  console.log(`Fine Fit Studio API running on http://localhost:${config.port}`)
})