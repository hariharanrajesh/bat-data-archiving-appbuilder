import fs from 'fs'
import path from 'path'
import { bool } from './response'
import { loadMarketsConfig } from './configStore'
import { cutoffDate, dateFolder, runId } from './date'
import { applyPiiRules } from './pii'
import { toCsv } from './csvGenerator'
import { validateArchive, allPassed } from './validator'
import { buildMarketReport } from './reportBuilder'
import { getEntityRecords, getCustomTableRecords } from '../services/commerce/commerceAdapter'
import { uploadCsv, uploadJson } from '../services/storage/azureBlobService'
import { executePurge } from '../services/purge/purgeEngine'
import { PiiRules, RuntimeParams, MarketConfig } from './types'

function loadJson(filePath: string): PiiRules {
  const p = path.resolve(process.cwd(), filePath)
  return JSON.parse(fs.readFileSync(p, 'utf8'))
}

async function archiveEntity({ params, market, piiRules, entity, cutOff, archiveRunId, runDate, dryRun }: any) {
  const sourceRecords = await getEntityRecords({ params, market, entity, cutOff })
  const transformed = sourceRecords.map((r) => applyPiiRules(r, piiRules))
  const { csv, rowCount } = toCsv(transformed)
  const validation = validateArchive({ entity, sourceCount: sourceRecords.length, archiveCount: rowCount, csv })
  const blobName = `${market.archivePrefix}/${entity}/${runDate}/${entity}_${archiveRunId}.csv`
  let upload: any = { skipped: true, reason: dryRun ? 'dry_run' : 'validation_failed' }
  if (!dryRun && validation.status === 'PASS') {
    upload = await uploadCsv({
      connectionString: params.AZURE_STORAGE_CONNECTION_STRING,
      containerName: market.azureContainer,
      blobName,
      csv,
      metadata: {
        market: market.marketCode.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        entity: entity.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        archiveRunId: archiveRunId.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        checksum: validation.checksum
      }
    })
  }
  return { entity, sourceCount: sourceRecords.length, archiveCount: rowCount, validation, upload, sourceRecords }
}

async function archiveCustomTable({ params, market, piiRules, customTable, parentIds, archiveRunId, runDate, dryRun }: any) {
  const sourceRecords = await getCustomTableRecords({ params, market, customTable, parentIds })
  const transformed = sourceRecords.map((r) => applyPiiRules(r, piiRules))
  const { csv, rowCount } = toCsv(transformed)
  const validation = validateArchive({ entity: customTable.name, sourceCount: sourceRecords.length, archiveCount: rowCount, csv })
  const blobName = `${market.archivePrefix}/${customTable.name}/${runDate}/${customTable.name}_${archiveRunId}.csv`
  let upload: any = { skipped: true, reason: dryRun ? 'dry_run' : 'validation_failed' }
  if (!dryRun && validation.status === 'PASS') {
    upload = await uploadCsv({
      connectionString: params.AZURE_STORAGE_CONNECTION_STRING,
      containerName: market.azureContainer,
      blobName,
      csv,
      metadata: {
        market: market.marketCode.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        entity: customTable.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        archiveRunId: archiveRunId.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        checksum: validation.checksum
      }
    })
  }
  return { entity: customTable.name, sourceCount: sourceRecords.length, archiveCount: rowCount, validation, upload }
}

function orderId(record: any) { return record.entity_id || record.order_id || record.increment_id }

export async function archiveMarket(params: RuntimeParams, market: MarketConfig, piiRules: PiiRules) {
  const startedAt = new Date().toISOString()
  const dryRun = bool(params.DRY_RUN)
  const purgeEnabled = bool(params.PURGE_ENABLED)
  const cutOff = cutoffDate(market.retentionDays || 365)
  const archiveRunId = runId(market.marketCode)
  const runDate = dateFolder()
  const entityResults: any[] = []
  const entities = market.entities || ['orders', 'shipments', 'invoices', 'creditmemos']
  for (const entity of entities) {
    entityResults.push(await archiveEntity({ params, market, piiRules, entity, cutOff, archiveRunId, runDate, dryRun }))
  }
  const orderResult = entityResults.find((x) => x.entity === 'orders')
  const parentIds = orderResult ? orderResult.sourceRecords.map(orderId).filter(Boolean) : []
  const customTableResults: any[] = []
  for (const customTable of market.customTables || []) {
    customTableResults.push(await archiveCustomTable({ params, market, piiRules, customTable, parentIds, archiveRunId, runDate, dryRun }))
  }
  const validations = [...entityResults, ...customTableResults].map((x) => x.validation)
  const validationPassed = allPassed(validations)
  const purgeResult = await executePurge({ params, market, archiveRunId, parentIds, validationPassed, purgeEnabled, dryRun })
  const report = buildMarketReport({
    market,
    archiveRunId,
    dryRun,
    startedAt,
    completedAt: new Date().toISOString(),
    entityResults: entityResults.map(({ sourceRecords, ...rest }) => rest),
    customTableResults,
    purgeResult
  })
  if (!dryRun) {
    await uploadJson({
      connectionString: params.AZURE_STORAGE_CONNECTION_STRING,
      containerName: market.azureContainer,
      blobName: `${market.archivePrefix}/reports/${runDate}/reconciliation_${archiveRunId}.json`,
      data: report,
      metadata: {
        market: market.marketCode.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        archiveRunId: archiveRunId.toLowerCase().replace(/[^a-z0-9-]/g, '-')
      }
    })
  }
  return report
}

export async function runArchive(params: RuntimeParams = {}) {
  const config = await loadMarketsConfig(params)
  const piiRules = loadJson(params.PII_RULES_PATH || process.env.PII_RULES_PATH || 'configs/pii-rules.json')
  const results = []
  for (const market of config.markets) results.push(await archiveMarket(params, market, piiRules))
  return { startedAt: new Date().toISOString(), marketsProcessed: results.length, results }
}
