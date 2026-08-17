export function buildMarketReport({ market, archiveRunId, dryRun, startedAt, completedAt, entityResults, customTableResults, purgeResult }: any) {
  const all = [...entityResults, ...customTableResults]
  const summary = all.reduce((acc: any, x: any) => {
    acc.sourceRecords += x.sourceCount || 0
    acc.archivedRecords += x.archiveCount || 0
    if (x.validation && x.validation.status === 'PASS') acc.passed += 1
    else acc.failed += 1
    return acc
  }, { sourceRecords: 0, archivedRecords: 0, passed: 0, failed: 0 })
  return {
    archiveRunId,
    marketCode: market.marketCode,
    platform: market.platform,
    dryRun,
    startedAt,
    completedAt,
    status: summary.failed === 0 ? 'SUCCESS' : 'PARTIAL_OR_FAILED',
    summary,
    entities: entityResults,
    customTables: customTableResults,
    purge: purgeResult
  }
}
