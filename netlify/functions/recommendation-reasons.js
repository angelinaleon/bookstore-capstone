// Netlify Function adapter for AI recommendation reasons.
//
// Thin wrapper around the shared core (server/reasonsCore.js), which the local
// server (server/index.js) also uses. Served at /api/recommendation-reasons via
// the in-file `config.path`, so no redirect rule is needed.
//
// Environment variables (Netlify UI/CLI, scope must include "Functions"; mark the key
// "Contains secret values"): ICA_API_KEY, ICA_MODEL, optional ICA_BASE_URL.
// Never log keys, request bodies, titles or upstream bodies.

import { ROUTE, STANDARD_HEADERS, loadConfig, log, errorInfo, handleReasonsRequest } from '../../server/reasonsCore.js'

function jsonResponse(status, body, headers = STANDARD_HEADERS) {
  return new Response(JSON.stringify(body), { status, headers })
}

export default async function handler(request) {
  const started = Date.now()

  try {
    const config = loadConfig(process.env)
    if (config.error) {
      // Variable names only, never values.
      log('error', 'config_error', {
        reason: config.error,
        ...(config.missing ? { missing: config.missing } : {}),
        ...(config.invalid ? { invalid: config.invalid } : {}),
      })
      log('info', 'request', { method: request.method, path: ROUTE, status: 503, durationMs: Date.now() - started })
      return jsonResponse(503, { error: 'Unavailable' })
    }

    // Netlify buffers the request (6 MB platform cap); the core enforces the 16 KB limit by byte length.
    const bodyText = request.method === 'POST' ? await request.text() : ''

    const result = await handleReasonsRequest({
      method: request.method,
      contentType: request.headers.get('content-type'),
      bodyText,
      config,
    })

    for (const entry of result.logs) {
      log(entry.level, entry.msg, entry.fields)
    }

    log('info', 'request', {
      method: request.method,
      path: ROUTE,
      status: result.status,
      durationMs: Date.now() - started,
      ...(result.reason ? { reason: result.reason } : {}),
      ...(result.count !== undefined ? { count: result.count } : {}),
      ...(result.returned !== undefined ? { returned: result.returned } : {}),
    })

    return jsonResponse(result.status, result.body, result.headers)
  } catch (error) {
    log('error', 'unhandled_error', errorInfo(error))
    return jsonResponse(500, { error: 'Internal error' })
  }
}

export const config = {
  path: ROUTE,
  // Netlify-native rate limiting (code-based rules cannot live in netlify.toml).
  // Counts per client IP; mirrors the local server's 30 requests per minute.
  rateLimit: {
    windowLimit: 30,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
}
