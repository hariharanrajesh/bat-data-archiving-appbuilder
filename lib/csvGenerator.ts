type FlatRecord = Record<string, unknown>

export function flatten(obj: unknown, prefix = '', out: FlatRecord = {}): FlatRecord {
  if (obj === null || obj === undefined) {
    out[prefix] = ''
    return out
  }
  if (Array.isArray(obj)) {
    out[prefix] = JSON.stringify(obj)
    return out
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      flatten(v, prefix ? `${prefix}.${k}` : k, out)
    }
    return out
  }
  out[prefix] = obj
  return out
}

function escapeCsv(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(records: Record<string, unknown>[]) {
  const flat = records.map((r) => flatten(r))
  const headers = [...new Set(flat.flatMap((r) => Object.keys(r)))].sort()
  const lines = [headers.join(',')]
  for (const r of flat) lines.push(headers.map((h) => escapeCsv(r[h])).join(','))
  return { csv: lines.join('\n'), headers, rowCount: records.length }
}
