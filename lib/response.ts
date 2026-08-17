export function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  }
}

export function ok<T>(body: T) {
  return { statusCode: 200, headers: corsHeaders(), body }
}

export function error(e: Error, statusCode = 500) {
  return {
    statusCode,
    headers: corsHeaders(),
    body: {
      error: e.message,
      stack: process.env.LOG_LEVEL === 'debug' ? e.stack : undefined
    }
  }
}

export function bool(v: unknown): boolean {
  return String(v || '').toLowerCase() === 'true'
}
