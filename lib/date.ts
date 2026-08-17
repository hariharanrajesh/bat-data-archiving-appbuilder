export function cutoffDate(retentionDays: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - Number(retentionDays || 365))
  return d.toISOString().replace('T', ' ').slice(0, 19)
}

export function dateFolder(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

export function runId(marketCode: string): string {
  return `${marketCode}-${new Date().toISOString()}`.replace(/[:.]/g, '-')
}
