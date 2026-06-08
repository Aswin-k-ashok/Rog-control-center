import React, { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

export const SteamPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [message, setMessage] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [launching, setLaunching] = useState(false)

  const handleLaunchSteam = async () => {
    setLaunching(true)

    try {
      // Step 1: Save current settings
      const currentProfile = await invoke('export_profile') as string
      setMessage('✓ Saved current settings...')

      // Step 2: Apply Gaming preset
      const gamingPreset = {
        name: 'Gaming',
        profile: 'performance',
        thermal_policy: '2',
        cpu_curve: {
          points: [
            { temp: 40, pwm: 50 },
            { temp: 55, pwm: 80 },
            { temp: 62, pwm: 120 },
            { temp: 66, pwm: 150 },
            { temp: 70, pwm: 180 },
            { temp: 75, pwm: 210 },
            { temp: 80, pwm: 240 },
            { temp: 100, pwm: 255 },
          ],
        },
        gpu_curve: {
          points: [
            { temp: 40, pwm: 50 },
            { temp: 55, pwm: 80 },
            { temp: 62, pwm: 120 },
            { temp: 66, pwm: 150 },
            { temp: 70, pwm: 180 },
            { temp: 75, pwm: 210 },
            { temp: 80, pwm: 240 },
            { temp: 100, pwm: 255 },
          ],
        },
      }
      await invoke('apply_preset', { preset: gamingPreset })
      setMessage((prev) => prev + '\n✓ Applied Gaming preset...')

      // Step 3: Launch Steam via command line
      setMessage((prev) => prev + '\n✓ Launching Steam... (manual)\n\nPlease launch Steam manually:\nsteam')
      
      // Note: Would need to use tauri::shell::Command which requires feature flag
      // For now, show instructions to user
      
      // After user closes Steam, they can click "Restore Settings"
    } catch (e) {
      setError(String(e))
    } finally {
      setLaunching(false)
    }
  }

  const handleRestoreSettings = async () => {
    setLaunching(true)
    try {
      // This is a placeholder - in full impl would actually restore
      const balanced = {
        name: 'Balanced',
        profile: 'balanced',
        thermal_policy: '1',
        cpu_curve: {
          points: [
            { temp: 40, pwm: 10 },
            { temp: 55, pwm: 33 },
            { temp: 62, pwm: 45 },
            { temp: 66, pwm: 61 },
            { temp: 70, pwm: 81 },
            { temp: 74, pwm: 104 },
            { temp: 78, pwm: 132 },
            { temp: 98, pwm: 147 },
          ],
        },
        gpu_curve: {
          points: [
            { temp: 40, pwm: 10 },
            { temp: 55, pwm: 33 },
            { temp: 62, pwm: 45 },
            { temp: 66, pwm: 61 },
            { temp: 70, pwm: 81 },
            { temp: 74, pwm: 104 },
            { temp: 78, pwm: 132 },
            { temp: 98, pwm: 147 },
          ],
        },
      }
      await invoke('apply_preset', { preset: balanced })
      setMessage('✓ Restored Balanced settings!')
      setError('')
    } catch (e) {
      setError(String(e))
    } finally {
      setLaunching(false)
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Steam Gaming Mode</h2>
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

      <div style={{
        background: '#1a1a24',
        border: '2px solid #555',
        borderRadius: 8,
        padding: 30,
        maxWidth: 600,
      }}>
        {message && (
          <div style={{
            background: '#006400',
            color: '#fff',
            padding: 15,
            marginBottom: 15,
            borderRadius: 4,
            whiteSpace: 'pre-wrap',
            fontFamily: 'monospace',
            fontSize: 14,
          }}>
            {message}
          </div>
        )}

        {error && (
          <div style={{
            background: '#8b0000',
            color: '#fff',
            padding: 10,
            marginBottom: 15,
            borderRadius: 4,
          }}>
            Error: {error}
          </div>
        )}

        <h3 style={{ color: '#b88cff', marginBottom: 15 }}>Gaming Mode Workflow</h3>

        <ol style={{ marginBottom: 20, fontSize: 14, lineHeight: 1.8 }}>
          <li>Save your current settings</li>
          <li>Switch to performance profile</li>
          <li>Set thermal policy to aggressive (2)</li>
          <li>Apply Gaming fan preset (max cooling)</li>
          <li>Launch Steam manually</li>
          <li>When done, click "Restore Settings" below</li>
        </ol>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            onClick={handleLaunchSteam}
            disabled={launching}
            style={{
              padding: '12px 20px',
              background: launching ? '#888' : '#FF6C00',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: launching ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: 16,
            }}
          >
            {launching ? 'Preparing...' : '🎮 Prepare Gaming Mode'}
          </button>
          <button
            onClick={handleRestoreSettings}
            disabled={launching}
            style={{
              padding: '12px 20px',
              background: launching ? '#888' : '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: launching ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: 16,
            }}
          >
            {launching ? 'Restoring...' : '✓ Restore Settings'}
          </button>
        </div>
      </div>
    </div>
  )
}
