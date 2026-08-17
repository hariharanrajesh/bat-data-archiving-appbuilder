import dotenv from 'dotenv'
dotenv.config()

import fs from 'fs'
import path from 'path'

import { ok, error } from '../../lib/response'
import { loadMarketsConfig } from '../../lib/configStore'
import { archiveMarket } from '../../lib/archiveEngine'

import { PiiRules, RuntimeParams } from '../../lib/types'

function loadPiiRules(params: RuntimeParams): PiiRules {
  const piiPath =
    params.PII_RULES_PATH ||
    process.env.PII_RULES_PATH ||
    'configs/pii-rules.json'

  const resolved = path.resolve(process.cwd(), piiPath)

  return JSON.parse(fs.readFileSync(resolved, 'utf8'))
}

export async function main(
  params: RuntimeParams = process.env as RuntimeParams
) {
  try {
    console.log('USE_MOCK_COMMERCE=', process.env.USE_MOCK_COMMERCE)
    const config = await loadMarketsConfig(params)

    const piiRules = loadPiiRules(params)

    const enabledMarkets = config.markets.filter(
      (market) => market.schedule?.enabled !== false
    )

    const results = []

    for (const market of enabledMarkets) {
      results.push(
        await archiveMarket(
          params,
          market,
          piiRules
        )
      )
    }

    return ok({
      scheduler: true,
      checkedAt: new Date().toISOString(),
      totalMarkets: config.markets.length,
      enabledMarkets: enabledMarkets.map(
        (m) => m.marketCode
      ),
      marketsProcessed: results.length,
      results
    })
  } catch (e) {
    console.error(e)

    return error(e as Error)
  }
}

if (require.main === module) {
  main(process.env as RuntimeParams).then((r) =>
    console.log(JSON.stringify(r, null, 2))
  )
}