import { buildMarketReport } from '../../lib/reportBuilder'
import { ok, error } from '../../lib/response'

export async function main(params: any = {}) {
  try { return ok(buildMarketReport(params)) } catch (e) { return error(e as Error, 400) }
}
