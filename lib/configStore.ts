import fs from 'fs'
import path from 'path'
import { MarketsConfig, MarketConfig, RuntimeParams } from './types'

let stateLib: any = null
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  stateLib = require('@adobe/aio-lib-state')
} catch (e) {
  stateLib = null
}

function getStateKey(params: RuntimeParams = {}): string {
  return params.MARKETS_CONFIG_STATE_KEY || process.env.MARKETS_CONFIG_STATE_KEY || 'bat_archive_markets_config'
}

function validateMarket(market: MarketConfig): true {
  const required = ['marketCode', 'platform', 'commerceBaseUrl', 'tokenEnv', 'azureContainer', 'archivePrefix']
  for (const key of required) {
    if (!(market as any)[key]) throw new Error(`Market ${market.marketCode || ''} missing required field: ${key}`)
  }
  if (!['paas', 'saas'].includes(market.platform)) throw new Error(`Invalid platform for ${market.marketCode}. Use paas or saas.`)
  if (!Array.isArray(market.statuses) || market.statuses.length === 0) throw new Error(`Statuses required for ${market.marketCode}`)
  if (!Array.isArray(market.entities) || market.entities.length === 0) throw new Error(`Entities required for ${market.marketCode}`)
  return true
}

export function validateConfig(config: MarketsConfig): true {
  if (!config || !Array.isArray(config.markets)) throw new Error('Config must contain markets array')
  config.markets.forEach(validateMarket)
  return true
}

export function readFileConfig(filePath?: string): MarketsConfig {
  const p = path.resolve(process.cwd(), filePath || 'configs/markets.json')
  return JSON.parse(fs.readFileSync(p, 'utf8'))
}

export function writeFileConfig(filePath: string | undefined, config: MarketsConfig): MarketsConfig {
  validateConfig(config)
  const p = path.resolve(process.cwd(), filePath || 'configs/markets.json')
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, JSON.stringify(config, null, 2))
  return config
}

export async function readStateConfig(params: RuntimeParams = {}): Promise<MarketsConfig> {
  if (!stateLib) return { markets: [] }
  const state = await stateLib.init()
  const result = await state.get(getStateKey(params))
  return result && result.value ? result.value : { markets: [] }
}

export async function writeStateConfig(params: RuntimeParams = {}, config: MarketsConfig): Promise<MarketsConfig> {
  validateConfig(config)
  if (!stateLib) return config
  const state = await stateLib.init()
  await state.put(getStateKey(params), config, { ttl: -1 })
  return config
}

export async function loadMarketsConfig(params: RuntimeParams = {}): Promise<MarketsConfig> {
  const source = params.CONFIG_SOURCE || process.env.CONFIG_SOURCE || 'file'
  if (source === 'state') return readStateConfig(params)
  return readFileConfig(params.MARKETS_CONFIG_PATH || process.env.MARKETS_CONFIG_PATH || 'configs/markets.json')
}
