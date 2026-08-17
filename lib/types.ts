export type Platform = 'paas' | 'saas'
export type EntityName = 'orders' | 'shipments' | 'invoices' | 'creditmemos' | string
export type ScheduleFrequency = 'daily' | 'weekly' | 'custom'

export interface CustomTableConfig {
  name: string
  endpoint: string
  parentKey: string
}

export interface ArchiveScheduleConfig {
  enabled: boolean
  frequency: ScheduleFrequency
  time: string
  dayOfWeek?: string
  customCron?: string
  lastRunAt?: string
}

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
  entities: EntityName[]
  customTables?: CustomTableConfig[]
  paasDeleteEndpoint?: string
  schedule?: ArchiveScheduleConfig
}

export interface MarketsConfig {
  markets: MarketConfig[]
}

export interface PiiRules {
  mask?: string[]
  tokenize?: string[]
  drop?: string[]
}

export interface RuntimeParams extends Record<string, any> {
  CONFIG_SOURCE?: string
  MARKETS_CONFIG_STATE_KEY?: string
  MARKETS_CONFIG_PATH?: string
  PII_RULES_PATH?: string
  USE_MOCK_COMMERCE?: string
  LOCAL_ARCHIVE_MODE?: string
  AZURE_STORAGE_CONNECTION_STRING?: string
  DRY_RUN?: string
  PURGE_ENABLED?: string
  BATCH_SIZE?: string
  MAX_PAGES_PER_ENTITY?: string
  LOG_LEVEL?: string
  operation?: string
  config?: MarketsConfig
  __ow_method?: string
}
