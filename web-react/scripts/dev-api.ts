import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { GET as authGet, OPTIONS as authOptions, POST as authPost } from '../api/auth/[...all].ts'
import { GET as healthGet } from '../api/health.ts'
import {
  GET as profissionaisGet,
  POST as profissionaisPost,
} from '../api/profissionais/index.ts'
import {
  GET as agendamentosGet,
  POST as agendamentosPost,
} from '../api/agendamentos/index.ts'
import { DELETE as agendamentoDelete } from '../api/agendamentos/[id].ts'

const PORT = Number(process.env.API_PORT || '3001')

/**
 * Converts a Node.js IncomingMessage into a Web Standard Request object.
 */
async function toWebRequest(req: IncomingMessage): Promise<Request> {
  const host = req.headers.host || `localhost:${PORT}`
  const url = `http://${host}${req.url || '/'}`
  const headers = new Headers()

  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item)
    } else if (value !== undefined) {
      headers.set(key, value)
    }
  }

  const method = (req.method || 'GET').toUpperCase()
  let body: Uint8Array | undefined

  if (method !== 'GET' && method !== 'HEAD') {
    const chunks: Buffer[] = []
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
    }
    if (chunks.length > 0) {
      body = new Uint8Array(Buffer.concat(chunks))
    }
  }

  return new Request(url, { method, headers, body })
}

/**
 * Writes a Web Standard Response back to a Node.js ServerResponse,
 * preserving multiple Set-Cookie headers.
 */
async function sendWebResponse(webRes: Response, res: ServerResponse): Promise<void> {
  res.statusCode = webRes.status

  const setCookies =
    typeof webRes.headers.getSetCookie === 'function' ? webRes.headers.getSetCookie() : []

  webRes.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') return
    res.setHeader(key, value)
  })

  if (setCookies.length > 0) {
    res.setHeader('set-cookie', setCookies)
  }

  if (webRes.body) {
    const buffer = Buffer.from(await webRes.arrayBuffer())
    res.end(buffer)
  } else {
    res.end()
  }
}

/**
 * Routes incoming `/api/*` requests to the project's Vercel Function handlers.
 */
async function routeRequest(request: Request): Promise<Response> {
  const pathname = new URL(request.url).pathname
  const method = request.method.toUpperCase()

  if (pathname === '/api/health' && method === 'GET') {
    return healthGet()
  }

  if (pathname.startsWith('/api/auth/')) {
    if (method === 'GET') return authGet(request)
    if (method === 'POST') return authPost(request)
    if (method === 'OPTIONS') return authOptions(request)
  }

  if (pathname === '/api/profissionais') {
    if (method === 'GET') return profissionaisGet()
    if (method === 'POST') return profissionaisPost(request)
  }

  if (pathname === '/api/agendamentos') {
    if (method === 'GET') return agendamentosGet(request)
    if (method === 'POST') return agendamentosPost(request)
  }

  if (pathname.startsWith('/api/agendamentos/') && method === 'DELETE') {
    return agendamentoDelete(request)
  }

  return Response.json({ error: 'Not found' }, { status: 404 })
}

const server = createServer(async (req, res) => {
  try {
    const webReq = await toWebRequest(req)
    const webRes = await routeRequest(webReq)
    await sendWebResponse(webRes, res)
  } catch (error) {
    console.error('[dev-api] Unhandled error:', error)
    res.statusCode = 500
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(PORT, () => {
  console.info(`[dev-api] Local Vercel Functions runner listening on http://localhost:${PORT}`)
})
