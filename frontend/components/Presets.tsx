'use client'

import { useState } from 'react'
import { Save, FolderOpen, Download, Upload, Trash2 } from 'lucide-react'
import { usePasswordGenerator } from '@/context/PasswordGeneratorContext'

export default function Presets() {
  const { state, applyPreset, savePreset, loadPreset, deletePreset, showToast } = usePasswordGenerator()
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [presetName, setPresetName] = useState('')
  const [showLoadDialog, setShowLoadDialog] = useState(false)

  const quickPresets = [
    { name: 'Basic', key: 'basic', description: '8 chars, letters + numbers' },
    { name: 'Strong', key: 'strong', description: '16 chars, all types' },
    { name: 'Maximum', key: 'maximum', description: '32 chars, all types, no repeats' },
    { name: 'Memorable', key: 'memorable', description: '12 chars, no confusing chars' },
    { name: 'PIN', key: 'pin', description: '6 digits only' },
  ]

  const handleQuickPreset = (presetKey: string) => {
    const preset = state.quickPresets[presetKey]
    if (preset) {
      applyPreset(preset)
      showToast(`Applied ${presetKey} preset`, 'success')
    }
  }

  const handleSavePreset = async () => {
    if (!presetName.trim()) {
      showToast('Please enter a preset name', 'warning')
      return
    }

    try {
      await savePreset(presetName.trim())
      setPresetName('')
      setShowSaveDialog(false)
    } catch (error) {
      showToast('Failed to save preset', 'error')
    }
  }

  const handleLoadPreset = async (presetName: string) => {
    try {
      await loadPreset(presetName)
      setShowLoadDialog(false)
    } catch (error) {
      showToast('Preset not found', 'error')
    }
  }

  const handleDeletePreset = async (presetName: string) => {
    if (confirm(`Are you sure you want to delete the preset "${presetName}"?`)) {
      try {
        await deletePreset(presetName)
      } catch (error) {
        showToast('Failed to delete preset', 'error')
      }
    }
  }

  const exportSettings = () => {
    const dataStr = JSON.stringify(state.settings, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'password-generator-settings.json'
    link.click()
    URL.revokeObjectURL(url)
    showToast('Settings exported', 'success')
  }

  const importSettings = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const settings = JSON.parse(e.target?.result as string)
            applyPreset(settings)
            showToast('Settings imported successfully', 'success')
          } catch (error) {
            showToast('Invalid settings file', 'error')
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Quick Presets */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          ⚡ Quick Presets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickPresets.map((preset) => (
            <button
              key={preset.key}
              onClick={() => handleQuickPreset(preset.key)}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left"
            >
              <div className="font-medium text-gray-900">{preset.name}</div>
              <div className="text-sm text-gray-600 mt-1">{preset.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Presets */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          💾 Custom Presets
        </h3>
        
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowSaveDialog(true)}
              className="btn btn-primary flex items-center gap-2"
            >
              <Save size={16} />
              Save Current Settings
            </button>
            
            <button
              onClick={() => setShowLoadDialog(true)}
              className="btn btn-secondary flex items-center gap-2"
            >
              <FolderOpen size={16} />
              Load Preset
            </button>
            
            <button
              onClick={exportSettings}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Download size={16} />
              Export Settings
            </button>
            
            <button
              onClick={importSettings}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Upload size={16} />
              Import Settings
            </button>
          </div>

          {/* Saved Presets List */}
          {state.savedPresets.length > 0 ? (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Saved Presets</h4>
              {state.savedPresets.map((preset) => (
                <div
                  key={preset.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-900">{preset.name}</div>
                    <div className="text-sm text-gray-600">
                      Length: {preset.settings.length} | 
                      Types: {[
                        preset.settings.include_uppercase && 'Uppercase',
                        preset.settings.include_lowercase && 'Lowercase',
                        preset.settings.include_numbers && 'Numbers',
                        preset.settings.include_symbols && 'Symbols'
                      ].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => applyPreset(preset.settings)}
                      className="btn btn-primary text-sm px-3 py-1"
                    >
                      Apply
                    </button>
                    <button
                      onClick={() => handleDeletePreset(preset.name)}
                      className="btn btn-danger text-sm px-3 py-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No saved presets yet</p>
          )}
        </div>
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Save Preset</h3>
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Enter preset name"
              className="input w-full mb-4"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePreset}
                className="btn btn-primary"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Load Dialog */}
      {showLoadDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Load Preset</h3>
            {state.savedPresets.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {state.savedPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => handleLoadPreset(preset.name)}
                    className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border"
                  >
                    <div className="font-medium">{preset.name}</div>
                    <div className="text-sm text-gray-600">
                      Length: {preset.settings.length}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No saved presets</p>
            )}
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowLoadDialog(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

