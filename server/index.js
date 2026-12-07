// Minimal local LLM proxy for recommendation reasons.
//
// Keeps the ICA API key on the server so it never reaches the browser.
// Uses only node:http and the global fetch (Node 20+). Configuration comes from
// environment variables, loaded with `node --env-file=.env server/index.js`.
//
// Required: ICA_API_KEY, ICA_MODEL
// Optional: ICA_BASE_URL (default https://api.servicesessentials.ibm.com/v1), PORT (default 8787)

import http from 'node:http'
import {
  ROUTE,
  MAX_BODY_BYTES,
  loadConfig as loadCoreConfig,
  log,
  errorInfo,
  handleReasonsRequest,
} from './reasonsCore.js'

const HOST = '127.0.0.1'
const DEFAULT_PORT = 8787
const MAX_CONCURRENT = 4
const RATE_LIMIT_MAX = 30
const RATE_LIMIT_WINDOW_MS = 60 * 1000

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

function loadConfig() {
  const coreConfig = loadCoreConfig(process.env)
  const rawPort = process.env.PORT?.trim() || String(DEFAULT_PORT)

  const port = Number(rawPort)
  const isPortInvalid = !Number.isInteger(port) || port < 1 || port > 65535

  if (coreConfig.error) {
    if (isPortInvalid && coreConfig.error === 'invalid_env') {
      return { ...coreConfig, invalid: [...coreConfig.invalid, 'PORT'] }
    }
    return coreConfig
  }

  if (isPortInvalid) {
    return { error: 'invalid_env', invalid: ['PORT'] }
  }

  return { ...coreConfig, port }
}

// ---------------------------------------------------------------------------
// HTTP server
// ---------------------------------------------------------------------------

function sendJson(res, statusCode, body, extraHeaders = {}) {
  const payload = JSON.stringify(body)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  })
  res.end(payload)
}

// Resolves to the raw body string, or throws an Error with `code` 'too_large' or 'aborted'.
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let settled = false

    const fail = (code) => {
      if (settled) return
      settled = true
      reject(Object.assign(new Error(code), { code }))
    }

    req.on('data', (chunk) => {
      if (settled) return
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        fail('too_large')
        req.pause()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', () => fail('aborted'))
    req.on('aborted', () => fail('aborted'))
  })
}

function createRateLimiter() {
  let windowStart = Date.now()
  let count = 0
  return () => {
    const now = Date.now()
    if (now - windowStart >= RATE_LIMIT_WINDOW_MS) {
      windowStart = now
      count = 0
    }
    count += 1
    return count <= RATE_LIMIT_MAX
  }
}

function createServer(config) {
  const allowRequest = createRateLimiter()
  let inFlight = 0

  return http.createServer(async (req, res) => {
    const started = Date.now()
    const done = (status, extra = {}) =>
      log('info', 'request', { method: req.method, path: ROUTE, status, durationMs: Date.now() - started, ...extra })

    const pathname = (req.url || '').split('?')[0]
    if (pathname !== ROUTE) {
      sendJson(res, 404, { error: 'Not found' })
      log('info', 'request', { method: req.method, status: 404, durationMs: Date.now() - started })
      return
    }
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' })
      done(405)
      return
    }
    if (!(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
      sendJson(res, 415, { error: 'Unsupported media type' })
      done(415)
      return
    }
    if (!allowRequest()) {
      sendJson(res, 429, { error: 'Too many requests' }, { 'Retry-After': '60' })
      done(429)
      return
    }
    if (inFlight >= MAX_CONCURRENT) {
      sendJson(res, 429, { error: 'Too many requests' }, { 'Retry-After': '5' })
      done(429, { reason: 'concurrency' })
      return
    }

    inFlight += 1
    try {
      let raw
      try {
        raw = await readBody(req)
      } catch (error) {
        if (error.code === 'too_large') {
          res.setHeader('Connection', 'close')
          sendJson(res, 413, { error: 'Request too large' })
          done(413)
        } else {
          done(499, { reason: 'client_aborted' })
        }
        return
      }

      const result = await handleReasonsRequest({
        method: req.method,
        contentType: req.headers['content-type'],
        bodyText: raw,
        config,
      })

      for (const entry of result.logs) {
        log(entry.level, entry.msg, entry.fields)
      }

      sendJson(res, result.status, result.body, result.headers)

      const doneMeta = {}
      if (result.reason) doneMeta.reason = result.reason
      if (result.count !== undefined) doneMeta.count = result.count
      if (result.returned !== undefined) doneMeta.returned = result.returned
      done(result.status, doneMeta)
    } catch (error) {
      log('error', 'unhandled_error', errorInfo(error))
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Internal error' })
      } else {
        res.end()
      }
    } finally {
      inFlight -= 1
    }
  })
}

// ---------------------------------------------------------------------------
// Startup
// ---------------------------------------------------------------------------

const config = loadConfig()
if (config.error) {
  log('error', 'startup_failed', {
    reason: config.error,
    ...(config.missing ? { missing: config.missing } : {}),
    ...(config.invalid ? { invalid: config.invalid } : {}),
    hint: 'Set the variables in .env and start with: npm run server',
  })
  process.exit(1)
}

const server = createServer(config)
server.requestTimeout = 10000
server.headersTimeout = 5000

server.on('error', (error) => {
  log('error', 'server_error', errorInfo(error))
  process.exit(1)
} )

server.listen(config.port, HOST, () => {
  log('info', 'listening', { host: HOST, port: config.port, model: config.model })
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    log('info', 'shutdown', { signal })
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 2000).unref()
  })
}
