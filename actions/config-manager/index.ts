import { ok, error, corsHeaders } from '../../lib/response'
import { readStateConfig, writeStateConfig, validateConfig, readFileConfig, writeFileConfig } from '../../lib/configStore'
import { RuntimeParams } from '../../lib/types'

export async function main(params: RuntimeParams = {}) {
  try {
    if (params.__ow_method === 'options') return { statusCode: 204, headers: corsHeaders(), body: '' }
    const operation = params.operation || (params.__ow_method === 'get' ? 'get' : 'save')
    const source = params.CONFIG_SOURCE || process.env.CONFIG_SOURCE || 'state'
    const filePath = params.MARKETS_CONFIG_PATH || process.env.MARKETS_CONFIG_PATH || 'configs/markets.json'

    if (operation === 'get') {
      const config = source === 'file' ? readFileConfig(filePath) : await readStateConfig(params)
      return ok({ config })
    }

    if (operation === 'validate') {
      validateConfig(params.config!)
      return ok({ valid: true })
    }

    if (operation === 'save') {
      const config = source === 'file' ? writeFileConfig(filePath, params.config!) : await writeStateConfig(params, params.config!)
      return ok({ saved: true, source, config })
    }

    if (operation === 'delete') return ok({ note: 'delete operation placeholder; use save with empty markets if needed' })
    throw new Error(`Unknown operation: ${operation}`)
  } catch (e) { return error(e as Error, 400) }
}

if (require.main === module) main({ operation: 'validate', config: { markets: [] } }).then((r) => console.log(JSON.stringify(r, null, 2)))
