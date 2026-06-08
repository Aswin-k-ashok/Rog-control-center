import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { CurvesPage } from './pages/CurvesPage'
import { PresetsPage } from './pages/PresetsPage'
import { BackupRestorePage } from './pages/BackupRestorePage'
import { SteamPage } from './pages/SteamPage'

type Page = 'dashboard' | 'curves' | 'presets' | 'backup' | 'steam'

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [profile, setProfileState] = useState<string>('')
  const [policy, setPolicyState] = useState<string>('')

  useEffect(() => {
    invoke('get_profile')
      .then((p: any) => setProfileState(String(p).trim()))
      .catch((e: unknown) => {
        console.error('getProfile failed', e)
        setProfileState('unknown')
      })

    invoke('get_thermal_policy')
      .then((p: any) => setPolicyState(String(p).trim()))
      .catch((e: unknown) => {
        console.error('getThermalPolicy failed', e)
        setPolicyState('n/a')
      })
  }, [])

  const applyProfile = async (v: string) => {
    try {
      await invoke('set_profile', { value: v })
      setProfileState(v)
    } catch (e) {
      console.error('setProfile failed', e)
    }
  }

  const applyThermalPolicy = async (v: string) => {
    try {
      await invoke('set_thermal_policy', { value: v })
      setPolicyState(v)
    } catch (e) {
      console.error('setThermalPolicy failed', e)
    }
  }

  return (
    <div style={{ padding: 20, color: '#ddd', background: '#0b0b12', minHeight: '100vh' }}>
      {page === 'dashboard' ? (
        <>
          <h1 style={{ color: '#b88cff' }}>ROG Linux Control Center</h1>
          <section>
            <h2>Profile</h2>
            <div>Current: {profile}</div>
            <div>
              <button onClick={() => applyProfile('quiet')}>Quiet</button>
              <button onClick={() => applyProfile('balanced')}>Balanced</button>
              <button onClick={() => applyProfile('performance')}>Performance</button>
            </div>
          </section>

          <section>
            <h2>Thermal Policy</h2>
            <div>Current: {policy}</div>
            <select value={policy} onChange={(e) => applyThermalPolicy(e.target.value)}>
              <option value="0">Quiet</option>
              <option value="1">Balanced</option>
              <option value="2">Performance</option>
            </select>
          </section>

          <section style={{ marginTop: 30 }}>
            <h2>Tools & Settings</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <button
                onClick={() => setPage('curves')}
                style={{
                  padding: '12px 16px',
                  background: '#b88cff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                → Fan Curves
              </button>
              <button
                onClick={() => setPage('presets')}
                style={{
                  padding: '12px 16px',
                  background: '#b88cff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                → Presets
              </button>
              <button
                onClick={() => setPage('backup')}
                style={{
                  padding: '12px 16px',
                  background: '#b88cff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                → Backup
              </button>
              <button
                onClick={() => setPage('steam')}
                style={{
                  padding: '12px 16px',
                  background: '#FF6C00',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                🎮 Gaming Mode
              </button>
            </div>
          </section>
        </>
      ) : page === 'curves' ? (
        <CurvesPage onBack={() => setPage('dashboard')} />
      ) : page === 'presets' ? (
        <PresetsPage onBack={() => setPage('dashboard')} />
      ) : page === 'backup' ? (
        <BackupRestorePage onBack={() => setPage('dashboard')} />
      ) : page === 'steam' ? (
        <SteamPage onBack={() => setPage('dashboard')} />
      ) : null}
    </div>
  )
}

export default App
