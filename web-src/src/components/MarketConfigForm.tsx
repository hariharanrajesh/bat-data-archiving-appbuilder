import React, { useState } from 'react'
import { CustomTableConfig, MarketConfig, MarketsConfig, Platform } from '../types/config'

const emptyMarket: MarketConfig = {
  marketCode: '',
  platform: 'paas',
  commerceBaseUrl: '',
  tokenEnv: '',
  azureContainer: 'bat-commerce-archive',
  archivePrefix: '',
  retentionDays: 365,
  statuses: ['complete', 'closed'],
  entities: ['orders', 'shipments', 'invoices', 'creditmemos'],
  customTables: [],
  paasDeleteEndpoint: ''
}

function splitCsv(value: string): string[] {
  return value.split(',').map((x) => x.trim()).filter(Boolean)
}

type Props = {
  config: MarketsConfig
  setConfig: React.Dispatch<React.SetStateAction<MarketsConfig>>
}

export default function MarketConfigForm({ config, setConfig }: Props) {
  const [market, setMarket] = useState<MarketConfig>(emptyMarket)
  const [customTable, setCustomTable] = useState<CustomTableConfig>({ name: '', endpoint: '', parentKey: 'order_id' })

  const update = <K extends keyof MarketConfig>(k: K, v: MarketConfig[K]) => setMarket((prev) => ({ ...prev, [k]: v }))

  const addCustomTable = () => {
    if (!customTable.name || !customTable.endpoint) return
    setMarket((prev) => ({ ...prev, customTables: [...(prev.customTables || []), customTable] }))
    setCustomTable({ name: '', endpoint: '', parentKey: 'order_id' })
  }

  const addMarket = () => {
    const next: MarketConfig = {
      ...market,
      archivePrefix: market.archivePrefix || market.marketCode,
      retentionDays: Number(market.retentionDays || 365)
    }
    setConfig({ markets: [...config.markets, next] })
    setMarket(emptyMarket)
  }

  const removeMarket = (i: number) => setConfig({ markets: config.markets.filter((_, idx) => idx !== i) })

  return (
    <div className="grid">
      <section className="card">
        <h2>Add Market Configuration</h2>

        <label>Market Code
          <input value={market.marketCode} onChange={(e) => update('marketCode', e.target.value)} placeholder="CEN-DE" />
        </label>

        <label>Platform
          <select value={market.platform} onChange={(e) => update('platform', e.target.value as Platform)}>
            <option value="paas">PaaS</option>
            <option value="saas">SaaS</option>
          </select>
        </label>

        <label>Commerce Base URL
          <input value={market.commerceBaseUrl} onChange={(e) => update('commerceBaseUrl', e.target.value)} placeholder="https://market.example.com" />
        </label>

        <label>Token Env Name
          <input value={market.tokenEnv} onChange={(e) => update('tokenEnv', e.target.value)} placeholder="COMMERCE_TOKEN_CEN_DE" />
        </label>

        <label>Azure Container
          <input value={market.azureContainer} onChange={(e) => update('azureContainer', e.target.value)} />
        </label>

        <label>Archive Prefix
          <input value={market.archivePrefix} onChange={(e) => update('archivePrefix', e.target.value)} placeholder="Defaults to market code" />
        </label>

        <label>Retention Days
          <input type="number" value={market.retentionDays} onChange={(e) => update('retentionDays', Number(e.target.value))} />
        </label>

        <label>Statuses
          <input value={market.statuses.join(',')} onChange={(e) => update('statuses', splitCsv(e.target.value))} />
        </label>

        <label>Entities
          <input value={market.entities.join(',')} onChange={(e) => update('entities', splitCsv(e.target.value))} />
        </label>

        {market.platform === 'paas' && (
          <label>PaaS Purge Endpoint
            <input value={market.paasDeleteEndpoint || ''} onChange={(e) => update('paasDeleteEndpoint', e.target.value)} placeholder="/rest/V1/bat/archive/purge" />
          </label>
        )}

        <div className="subCard">
          <h3>Custom Table</h3>
          <input value={customTable.name} onChange={(e) => setCustomTable({ ...customTable, name: e.target.value })} placeholder="bat_order_extension" />
          <input value={customTable.endpoint} onChange={(e) => setCustomTable({ ...customTable, endpoint: e.target.value })} placeholder="/rest/V1/bat/archive/order-extension" />
          <input value={customTable.parentKey} onChange={(e) => setCustomTable({ ...customTable, parentKey: e.target.value })} />
          <button onClick={addCustomTable}>Add Custom Table</button>
          <pre>{JSON.stringify(market.customTables, null, 2)}</pre>
        </div>

        <button className="primary" onClick={addMarket}>Add Market</button>
      </section>

      <section className="card">
        <h2>Current Markets</h2>
        {config.markets.length === 0 && <p>No markets added yet.</p>}
        {config.markets.map((m, i) => (
          <div className="market" key={`${m.marketCode}-${i}`}>
            <strong>{m.marketCode}</strong>
            <span>{m.platform}</span>
            <span>{m.archivePrefix}</span>
            <button onClick={() => removeMarket(i)}>Remove</button>
          </div>
        ))}

        <h3>Generated Config</h3>
        <pre>{JSON.stringify(config, null, 2)}</pre>
      </section>
    </div>
  )
}
