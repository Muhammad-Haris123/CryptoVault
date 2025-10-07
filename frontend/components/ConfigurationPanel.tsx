'use client'

import { usePasswordGenerator } from '@/context/PasswordGeneratorContext'

export default function ConfigurationPanel() {
  const { state, updateSettings } = usePasswordGenerator()

  const handleLengthChange = (length: number) => {
    updateSettings({ length })
  }

  const handleCheckboxChange = (key: keyof typeof state.settings, value: boolean) => {
    updateSettings({ [key]: value })
  }

  const handleTextChange = (key: 'custom_chars' | 'exclude_chars', value: string) => {
    updateSettings({ [key]: value })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
      {/* Basic Settings */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          ⚙️ Basic Settings
        </h3>
        
        <div className="space-y-6">
          {/* Length Control */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password Length: {state.settings.length}
            </label>
            <input
              type="range"
              min="4"
              max="128"
              value={state.settings.length}
              onChange={(e) => handleLengthChange(parseInt(e.target.value))}
              className="slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>4</span>
              <span>128</span>
            </div>
          </div>

          {/* Character Set Options */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Character Types</h4>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.include_uppercase}
                onChange={(e) => handleCheckboxChange('include_uppercase', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Include Uppercase Letters (A-Z)</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.include_lowercase}
                onChange={(e) => handleCheckboxChange('include_lowercase', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Include Lowercase Letters (a-z)</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.include_numbers}
                onChange={(e) => handleCheckboxChange('include_numbers', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Include Numbers (0-9)</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.include_symbols}
                onChange={(e) => handleCheckboxChange('include_symbols', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Include Special Characters (!@#$%^&*)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Advanced Options */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          🔧 Advanced Options
        </h3>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Security Options</h4>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.exclude_similar}
                onChange={(e) => handleCheckboxChange('exclude_similar', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Exclude Similar Characters (0, O, l, 1, I)</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.exclude_ambiguous}
                onChange={(e) => handleCheckboxChange('exclude_ambiguous', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Exclude Ambiguous Characters ({ } [ ] ( ) / \ ~ , ; . < >)</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.require_all_types}
                onChange={(e) => handleCheckboxChange('require_all_types', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Require at least one character from each selected type</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={state.settings.avoid_repeating}
                onChange={(e) => handleCheckboxChange('avoid_repeating', e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Avoid repeating characters</span>
            </label>
          </div>

          {/* Custom Character Sets */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Custom Character Sets</h4>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Characters (optional)
              </label>
              <input
                type="text"
                value={state.settings.custom_chars || ''}
                onChange={(e) => handleTextChange('custom_chars', e.target.value)}
                placeholder="Enter custom characters to include"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exclude Characters (optional)
              </label>
              <input
                type="text"
                value={state.settings.exclude_chars || ''}
                onChange={(e) => handleTextChange('exclude_chars', e.target.value)}
                placeholder="Enter characters to exclude"
                className="input"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

