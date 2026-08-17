import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import MarketConfigForm from './components/MarketConfigForm'
import { getConfig, saveConfig, validateConfig } from './api/configApi'
import { MarketsConfig } from './types/config'
import './styles.css'

function App() {
  const [config, setConfig] = useState<MarketsConfig>({ markets: [] })
  const [message, setMessage] = useState('')

  // Adobe Runtime State mode. Uncomment this and comment local mode below for deployed App Builder usage.
  // useEffect(() => {
  //   getConfig().then(setConfig).catch(() => setMessage('Could not load saved config. Build a new one or use file fallback.'))
  // }, [])

  // Local browser mode for development.
  useEffect(() => {
    const saved = localStorage.getItem('bat_archive_config')
    if (saved) {
      setConfig(JSON.parse(saved))
      setMessage('Loaded configuration from local storage.')
      return
    }
    setMessage('No saved configuration found.')
  }, [])

  useEffect(() => {
    localStorage.setItem('bat_archive_config', JSON.stringify(config))
  }, [config])

  const onValidate = async () => {
    setMessage('')
    await validateConfig(config)
    setMessage('Config validation passed.')
  }

  const onSave = async () => {
    localStorage.setItem('bat_archive_config', JSON.stringify(config))
    setMessage('Config saved locally.')
  }

  // Runtime State save mode. Use this after disabling local browser mode.
  // const onSave = async () => {
  //   setMessage('')
  //   const result = await saveConfig(config)
  //   setConfig(result.config)
  //   setMessage('Config saved to Runtime State.')
  // }

  const onExport = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'markets.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main>
      <header>
        <div>
          <h1>BAT Data Archival Platform</h1>
          <p>Configure, Discover and Manage Archival Policies Across BAT Markets</p>
        </div>
        <div className="actions">
          <button onClick={onValidate}>Validate</button>
          <button onClick={onExport}>Export JSON</button>
          <button className="primary" onClick={onSave}>Save Config</button>
        </div>
      </header>

      {message && <div className="message">{message}</div>}
      <MarketConfigForm config={config} setConfig={setConfig} />
    </main>
  )
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />)
