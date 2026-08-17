import { bool } from '../../lib/response'
import { mockRecords, mockCustomTable } from './mockData'
import { commerceToken, endpointForEntity, buildSearchUrl, getJson, postJson } from './commerceClient'

export async function getEntityRecords({ params, market, entity, cutOff }: any): Promise<Record<string, any>[]> {
  if (bool(params.USE_MOCK_COMMERCE)) return mockRecords(entity)
  const token = commerceToken(params, market)
  const endpoint = endpointForEntity(entity)
  const pageSize = Number(params.BATCH_SIZE || 100)
  const maxPages = Number(params.MAX_PAGES_PER_ENTITY || 3)
  const all: Record<string, any>[] = []
  for (let page = 1; page <= maxPages; page++) {
    const filters: any[][] = [[{ field: 'created_at', value: cutOff, condition: 'lteq' }]]
    if (entity === 'orders' && Array.isArray(market.statuses) && market.statuses.length) {
      filters.push([{ field: 'status', value: market.statuses.join(','), condition: 'in' }])
    }
    const url = buildSearchUrl(market.commerceBaseUrl, endpoint, filters, pageSize, page)
    const payload = await getJson(url, token)
    const items = payload.items || []
    all.push(...items)
    if (!items.length || all.length >= (payload.total_count || 0)) break
  }
  return all
}

export async function getCustomTableRecords({ params, market, customTable, parentIds }: any): Promise<Record<string, any>[]> {
  if (!parentIds || !parentIds.length) return []
  if (bool(params.USE_MOCK_COMMERCE)) return mockCustomTable(customTable, parentIds)
  const token = commerceToken(params, market)
  const url = customTable.endpoint.startsWith('http') ? customTable.endpoint : `${market.commerceBaseUrl.replace(/\/$/, '')}${customTable.endpoint}`
  const payload = await postJson(url, token, { parentKey: customTable.parentKey, parentIds })
  return Array.isArray(payload.items) ? payload.items : Array.isArray(payload) ? payload : []
}
