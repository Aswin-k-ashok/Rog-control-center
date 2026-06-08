import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { FanCurveEditor } from '../components/FanCurveEditor'

interface FanPoint {
  temp: number
  pwm: number
}

interface FanCurve {
  points: FanPoint[]
}

export const CurvesPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [tab, setTab] = useState<'cpu' | 'gpu'>('cpu')
  const [cpuCurve, setCpuCurve] = useState<FanCurve | null>(null)
  const [gpuCurve, setGpuCurve] = useState<FanCurve | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    loadCurves()
  }, [])

  const loadCurves = async () => {
    setLoading(true)
    setError('')
    try {
      const cpu = await invoke('get_cpu_fan_curve') as FanCurve
      const gpu = await invoke('get_gpu_fan_curve') as FanCurve
      setCpuCurve(cpu)
      setGpuCurve(gpu)
    } catch (e) {
      setError(String(e))
      console.error('Failed to load curves', e)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCpu = async (points: FanPoint[]) => {
    await invoke('set_cpu_fan_curve', { curve: { points } })
  }

  const handleSaveGpu = async (points: FanPoint[]) => {
    await invoke('set_gpu_fan_curve', { curve: { points } })
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Fan Curve Editor</h2>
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

      {/* Tabs */}
      <div style={{ marginBottom: 20, display: 'flex', gap: 10 }}>
        <button
          onClick={() => setTab('cpu')}
          style={{
            padding: '8px 16px',
            background: tab === 'cpu' ? '#b88cff' : '#333',
            color: tab === 'cpu' ? '#000' : '#ddd',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontWeight: tab === 'cpu' ? 'bold' : 'normal',
          }}
        >
          CPU Fan
        </button>
        <button
          onClick={() => setTab('gpu')}
          style={{
            padding: '8px 16px',
            background: tab === 'gpu' ? '#b88cff' : '#333',
            color: tab === 'gpu' ? '#000' : '#ddd',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontWeight: tab === 'gpu' ? 'bold' : 'normal',
          }}
        >
          GPU Fan
        </button>
      </div>

      {loading ? (
        <div>Loading curves...</div>
      ) : (
        <>
          {tab === 'cpu' && cpuCurve && (
            <FanCurveEditor
              points={cpuCurve.points}
              onSave={handleSaveCpu}
              isLoading={loading}
            />
          )}
          {tab === 'gpu' && gpuCurve && (
            <FanCurveEditor
              points={gpuCurve.points}
              onSave={handleSaveGpu}
              isLoading={loading}
            />
          )}
        </>
      )}
    </div>
  )
}
