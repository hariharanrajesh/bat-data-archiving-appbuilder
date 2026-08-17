import { MarketsConfig } from '../types/config'

const CONFIG_MANAGER_URL = import.meta.env.VITE_CONFIG_MANAGER_URL || '/api/v1/web/bat-commerce-archive/config-manager'

export async function getConfig(): Promise<MarketsConfig> {
  const res = await fetch(`${CONFIG_MANAGER_URL}?operation=get`)
  if (!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return data.config || { markets: [] }
}

export async function saveConfig(config: MarketsConfig): Promise<{ saved: boolean; config: MarketsConfig }> {
  const res = await fetch(CONFIG_MANAGER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation: 'save', config })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function validateConfig(config: MarketsConfig): Promise<{ valid: boolean }> {
  const res = await fetch(CONFIG_MANAGER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation: 'validate', config })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
