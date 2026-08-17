export type Platform = 'paas' | 'saas'

export interface CustomTableConfig {
  name: string
  endpoint: string
  parentKey: string
}

export interface MarketConfig {
  marketCode: string
  platform: Platform
  commerceBaseUrl: string
  tokenEnv: string
  azureContainer: string
  archivePrefix: string
  retentionDays: number
  statuses: string[]
  entities: string[]
  customTables: CustomTableConfig[]
  paasDeleteEndpoint?: string
}

export interface MarketsConfig {
  markets: MarketConfig[]
}
