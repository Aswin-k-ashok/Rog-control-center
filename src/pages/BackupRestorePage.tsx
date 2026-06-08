import React, { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

export const BackupRestorePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [message, setMessage] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [restoring, setRestoring] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const json = await invoke('export_profile') as string
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rog-profile-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      setMessage('Profile exported successfully!')
      setError('')
    } catch (e) {
      setError(String(e))
    } finally {
      setExporting(false)
    }
  }

  const handleImport = async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      setImporting(true)
      try {
        const text = await file.text()
        await invoke('import_profile', { json: text })
        setMessage('Profile imported successfully!')
        setError('')
      } catch (e) {
        setError(String(e))
      } finally {
        setImporting(false)
      }
    }
    input.click()
  }

  const handleRestore = async () => {
    if (!window.confirm('Restore factory defaults? This will reset all settings.')) return

    setRestoring(true)
    try {
      await invoke('restore_defaults')
      setMessage('Factory defaults restored!')
      setError('')
    } catch (e) {
      setError(String(e))
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Backup & Restore</h2>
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

      {message && (
        <div style={{
          background: '#006400',
          color: '#fff',
          padding: 10,
          marginBottom: 10,
          borderRadius: 4,
        }}>
          {message}
        </div>
      )}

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

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 20,
      }}>
        <div style={{
          background: '#1a1a24',
          border: '2px solid #555',
          borderRadius: 8,
          padding: 20,
        }}>
          <h3 style={{ color: '#b88cff', marginBottom: 15 }}>Export Profile</h3>
          <p style={{ fontSize: 14, color: '#999', marginBottom: 15 }}>
            Save your current settings to a JSON file for backup or sharing.
          </p>
          <button
            onClick={handleExport}
            disabled={exporting}
            style={{
              width: '100%',
              padding: '10px 16px',
              background: exporting ? '#888' : '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: exporting ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {exporting ? 'Exporting...' : 'Export Profile'}
          </button>
        </div>

        <div style={{
          background: '#1a1a24',
          border: '2px solid #555',
          borderRadius: 8,
          padding: 20,
        }}>
          <h3 style={{ color: '#b88cff', marginBottom: 15 }}>Import Profile</h3>
          <p style={{ fontSize: 14, color: '#999', marginBottom: 15 }}>
            Load a previously exported profile JSON file.
          </p>
          <button
            onClick={handleImport}
            disabled={importing}
            style={{
              width: '100%',
              padding: '10px 16px',
              background: importing ? '#888' : '#2196F3',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: importing ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {importing ? 'Importing...' : 'Import Profile'}
          </button>
        </div>

        <div style={{
          background: '#1a1a24',
          border: '2px solid #555',
          borderRadius: 8,
          padding: 20,
        }}>
          <h3 style={{ color: '#b88cff', marginBottom: 15 }}>Factory Defaults</h3>
          <p style={{ fontSize: 14, color: '#999', marginBottom: 15 }}>
            Reset all settings to the factory balanced preset.
          </p>
          <button
            onClick={handleRestore}
            disabled={restoring}
            style={{
              width: '100%',
              padding: '10px 16px',
              background: restoring ? '#888' : '#ff6b6b',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: restoring ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {restoring ? 'Restoring...' : 'Restore Defaults'}
          </button>
        </div>
      </div>
    </div>
  )
}
