import { postJson, commerceToken } from '../commerce/commerceClient'

export async function executePurge({ params, market, archiveRunId, parentIds, validationPassed, purgeEnabled, dryRun }: any) {
  if (dryRun) return { status: 'skipped', reason: 'dry_run' }
  if (!purgeEnabled) return { status: 'skipped', reason: 'purge_disabled' }
  if (!validationPassed) return { status: 'skipped', reason: 'validation_failed' }
  if (market.platform === 'saas') return { status: 'report_only', reason: 'saas_source_purge_not_enabled_without_approved_api', candidateOrderIds: parentIds }
  if (market.platform === 'paas') {
    if (!market.paasDeleteEndpoint) return { status: 'skipped', reason: 'paas_delete_endpoint_missing' }
    const token = commerceToken(params, market)
    const url = market.paasDeleteEndpoint.startsWith('http') ? market.paasDeleteEndpoint : `${market.commerceBaseUrl.replace(/\/$/, '')}${market.paasDeleteEndpoint}`
    const response = await postJson(url, token, { archiveRunId, orderIds: parentIds })
    return { status: 'executed', response }
  }
  return { status: 'skipped', reason: 'unknown_platform' }
}
