import { MarketConfig, RuntimeParams } from '../../lib/types'

export function commerceToken(params: RuntimeParams, market: MarketConfig): string {
  const token = params[market.tokenEnv] || process.env[market.tokenEnv]
  if (!token) throw new Error(`Missing Commerce token for ${market.marketCode}. Expected env/input ${market.tokenEnv}`)
  return String(token)
}

export function endpointForEntity(entity: string): string {
  if (entity === 'orders') return '/rest/V1/orders'
  if (entity === 'shipments') return '/rest/V1/shipments'
  if (entity === 'invoices') return '/rest/V1/invoices'
  if (entity === 'creditmemos') return '/rest/V1/creditmemos'
  throw new Error(`Unknown entity: ${entity}`)
}

export function buildSearchUrl(baseUrl: string, endpoint: string, filters: any[][], pageSize: number, currentPage: number): string {
  const url = new URL(`${baseUrl.replace(/\/$/, '')}${endpoint}`)
  let groupIndex = 0
  for (const group of filters) {
    let filterIndex = 0
    for (const f of group) {
      url.searchParams.append(`searchCriteria[filter_groups][${groupIndex}][filters][${filterIndex}][field]`, f.field)
      url.searchParams.append(`searchCriteria[filter_groups][${groupIndex}][filters][${filterIndex}][value]`, f.value)
      url.searchParams.append(`searchCriteria[filter_groups][${groupIndex}][filters][${filterIndex}][condition_type]`, f.condition || 'eq')
      filterIndex++
    }
    groupIndex++
  }
  url.searchParams.append('searchCriteria[pageSize]', String(pageSize))
  url.searchParams.append('searchCriteria[currentPage]', String(currentPage))
  return url.toString()
}

export async function getJson(url: string, token: string): Promise<any> {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Commerce API failed ${response.status}: ${await response.text()}`)
  return response.json()
}

export async function postJson(url: string, token: string, body: unknown): Promise<any> {
  const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!response.ok) throw new Error(`Commerce API POST failed ${response.status}: ${await response.text()}`)
  return response.json().catch(() => ({ ok: true }))
}
