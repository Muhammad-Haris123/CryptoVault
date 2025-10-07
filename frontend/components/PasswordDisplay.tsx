'use client'

import { useState } from 'react'
import { Copy, RefreshCw, Eye, EyeOff } from 'lucide-react'
import { usePasswordGenerator } from '@/context/PasswordGeneratorContext'

export default function PasswordDisplay() {
  const { state, generatePassword, copyPassword } = usePasswordGenerator()
  const [showPassword, setShowPassword] = useState(false)

  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'weak': return 'strength-weak'
      case 'fair': return 'strength-fair'
      case 'good': return 'strength-good'
      case 'strong': return 'strength-strong'
      default: return 'strength-weak'
    }
  }

  return (
    <div className="card max-w-4xl mx-auto">
      <div className="space-y-6">
        {/* Password Input */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={state.currentPassword}
              readOnly
              className="input text-lg font-mono pr-20"
              placeholder="Your generated password will appear here"
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-12 top-1/2 transform -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          
          <button
            onClick={copyPassword}
            className="btn btn-primary px-4 py-3"
            title="Copy to clipboard"
          >
            <Copy size={20} />
          </button>
          
          <button
            onClick={generatePassword}
            disabled={state.isGenerating}
            className="btn btn-primary px-4 py-3"
            title="Generate new password"
          >
            {state.isGenerating ? (
              <RefreshCw size={20} className="animate-spin" />
            ) : (
              <RefreshCw size={20} />
            )}
          </button>
        </div>

        {/* Password Strength Indicator */}
        {state.passwordStrength && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">
                Password Strength
              </span>
              <span className={`text-sm font-semibold ${
                state.passwordStrength.level === 'weak' ? 'text-red-600' :
                state.passwordStrength.level === 'fair' ? 'text-yellow-600' :
                state.passwordStrength.level === 'good' ? 'text-blue-600' :
                'text-green-600'
              }`}>
                {state.passwordStrength.text}
              </span>
            </div>
            
            <div className="strength-bar">
              <div className={`strength-fill ${getStrengthColor(state.passwordStrength.level)}`} />
            </div>
            
            {state.passwordStrength.suggestions.length > 0 && (
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-1">Suggestions:</p>
                <ul className="list-disc list-inside space-y-1">
                  {state.passwordStrength.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Password Info */}
        {state.currentPassword && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="font-semibold text-gray-900">{state.currentPassword.length}</div>
              <div className="text-gray-600">Characters</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="font-semibold text-gray-900">
                {new Set(state.currentPassword).size}
              </div>
              <div className="text-gray-600">Unique</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="font-semibold text-gray-900">
                {state.passwordStrength?.score || 0}
              </div>
              <div className="text-gray-600">Score</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="font-semibold text-gray-900">
                {state.settings.length}
              </div>
              <div className="text-gray-600">Target</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

