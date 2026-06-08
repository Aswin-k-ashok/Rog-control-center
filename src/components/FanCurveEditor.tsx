import React, { useState } from 'react'
import { FanCurveGraph } from './FanCurveGraph'

interface FanPoint {
  temp: number
  pwm: number
}

interface FanCurveEditorProps {
  points: FanPoint[]
  onSave: (points: FanPoint[]) => Promise<void>
  isLoading?: boolean
}

export const FanCurveEditor: React.FC<FanCurveEditorProps> = ({
  points,
  onSave,
  isLoading = false,
}) => {
  const [editedPoints, setEditedPoints] = useState<FanPoint[]>(points)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [saving, setSaving] = useState(false)

  const handlePointChange = (index: number, field: 'temp' | 'pwm', value: string) => {
    const num = parseInt(value, 10)
    if (isNaN(num)) return

    const newPoints = [...editedPoints]
    newPoints[index] = { ...newPoints[index], [field]: num }
    setEditedPoints(newPoints)
    setError('')
  }

  const validateCurve = (): boolean => {
    // Check PWM range
    for (const p of editedPoints) {
      if (p.pwm < 0 || p.pwm > 255) {
        setError('PWM values must be 0-255')
        return false
      }
      if (p.temp < 30 || p.temp > 100) {
        setError('Temperature values must be 30-100°C')
        return false
      }
    }

    // Check non-decreasing temps
    for (let i = 1; i < editedPoints.length; i++) {
      if (editedPoints[i].temp < editedPoints[i - 1].temp) {
        setError('Temperatures must be in non-decreasing order')
        return false
      }
    }

    return true
  }

  const handleSave = async () => {
    if (!validateCurve()) return

    setSaving(true)
    try {
      await onSave(editedPoints)
      setSuccess('Curve saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      setError(String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ marginBottom: 20 }}>
      {error && (
        <div style={{
          background: '#8b0000',
          color: '#fff',
          padding: 10,
          marginBottom: 10,
          borderRadius: 4,
        }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{
          background: '#006400',
          color: '#fff',
          padding: 10,
          marginBottom: 10,
          borderRadius: 4,
        }}>
          {success}
        </div>
      )}

      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: 10,
      }}>
        <thead>
          <tr style={{ background: '#1a1a24', borderBottom: '2px solid #555' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Point</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Temp (°C)</th>
            <th style={{ padding: 8, textAlign: 'left' }}>PWM (0-255)</th>
          </tr>
        </thead>
        <tbody>
          {editedPoints.map((p, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #333' }}>
              <td style={{ padding: 8 }}>{i + 1}</td>
              <td style={{ padding: 8 }}>
                <input
                  type="number"
                  min="30"
                  max="100"
                  value={p.temp}
                  onChange={(e) => handlePointChange(i, 'temp', e.target.value)}
                  style={{
                    width: 60,
                    padding: 4,
                    background: '#222',
                    color: '#ddd',
                    border: '1px solid #555',
                    borderRadius: 3,
                  }}
                />
              </td>
              <td style={{ padding: 8 }}>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={p.pwm}
                  onChange={(e) => handlePointChange(i, 'pwm', e.target.value)}
                  style={{
                    width: 60,
                    padding: 4,
                    background: '#222',
                    color: '#ddd',
                    border: '1px solid #555',
                    borderRadius: 3,
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={handleSave}
        disabled={saving || isLoading}
        style={{
          padding: '8px 16px',
          background: saving || isLoading ? '#555' : '#b88cff',
          color: '#000',
          border: 'none',
          borderRadius: 4,
          cursor: saving || isLoading ? 'not-allowed' : 'pointer',
          fontWeight: 'bold',
        }}
      >
        {saving ? 'Saving...' : 'Save Curve'}
      </button>

      <FanCurveGraph points={editedPoints} />
    </div>
  )
}
