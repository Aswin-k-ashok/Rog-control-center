import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

interface Preset {
  name: string
  profile: string
  thermal_policy: string
  cpu_curve: { points: Array<{ temp: number; pwm: number }> }
  gpu_curve: { points: Array<{ temp: number; pwm: number }> }
}

export const PresetsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [presets, setPresets] = useState<Preset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [applying, setApplying] = useState<string | null>(null)

  useEffect(() => {
    loadPresets()
  }, [])

  const loadPresets = async () => {
    try {
      const p = await invoke('get_presets') as Preset[]
      setPresets(p)
    } catch (e) {
      setError(String(e))
      console.error('Failed to load presets', e)
    } finally {
      setLoading(false)
    }
  }

  const handleApplyPreset = async (preset: Preset) => {
    setApplying(preset.name)
    try {
      await invoke('apply_preset', { preset })
      setError('')
    } catch (e) {
      setError(String(e))
    } finally {
      setApplying(null)
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Presets</h2>
        <button
          onClick={onBack}
          style={{
            padding: '8px 16px',
            background: '#555',
            color: '#ddd',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          ← Back
        </button>
      </div>

      {error && (
        <div style={{
          background: '#8b0000',
          color: '#fff',
          padding: 10,
          marginBottom: 10,
          borderRadius: 4,
        }}>
          Error: {error}
        </div>
      )}

      {loading ? (
        <div>Loading presets...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15 }}>
          {presets.map((preset) => (
            <div
              key={preset.name}
              style={{
                background: '#1a1a24',
                border: '2px solid #555',
                borderRadius: 8,
                padding: 15,
                textAlign: 'center',
              }}
            >
              <h3 style={{ color: '#b88cff', marginBottom: 10 }}>{preset.name}</h3>
              <p style={{ fontSize: 12, color: '#999', marginBottom: 15 }}>
                Profile: {preset.profile}
                <br />
                Thermal: {preset.thermal_policy}
              </p>
              <button
                onClick={() => handleApplyPreset(preset)}
                disabled={applying !== null}
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  background: applying === preset.name ? '#888' : '#b88cff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 4,
                  cursor: applying === preset.name ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                }}
              >
                {applying === preset.name ? 'Applying...' : 'Apply'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
