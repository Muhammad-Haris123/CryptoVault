'use client'

import { Copy, Trash2, Clock } from 'lucide-react'
import { usePasswordGenerator } from '@/context/PasswordGeneratorContext'

export default function PasswordHistory() {
  const { state, copyPassword, clearHistory } = usePasswordGenerator()

  const copyFromHistory = async (password: string) => {
    try {
      await navigator.clipboard.writeText(password)
      copyPassword() // This will show the success toast
    } catch (error) {
      console.error('Failed to copy password:', error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'weak': return 'text-red-600 bg-red-50'
      case 'fair': return 'text-yellow-600 bg-yellow-50'
      case 'good': return 'text-blue-600 bg-blue-50'
      case 'strong': return 'text-green-600 bg-green-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <div className="card max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <Clock size={20} />
          Password History
        </h3>
        {state.passwordHistory.length > 0 && (
          <button
            onClick={clearHistory}
            className="btn btn-danger text-sm flex items-center gap-2"
          >
            <Trash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      {state.passwordHistory.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Clock size={48} className="mx-auto mb-4 opacity-50" />
          <p>No passwords generated yet</p>
          <p className="text-sm">Generate your first password to see it here</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {state.passwordHistory.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <code className="font-mono text-sm bg-white px-2 py-1 rounded border flex-1 truncate">
                    {item.password}
                  </code>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStrengthColor(item.strength.level)}`}>
                    {item.strength.text}
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <span>Length: {item.password.length}</span>
                  <span>Score: {item.strength.score}</span>
                  <span>Generated: {formatDate(item.generated_at)}</span>
                </div>
                
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                  <span>Types:</span>
                  {item.settings.include_uppercase && <span className="px-1 py-0.5 bg-blue-100 text-blue-700 rounded">A-Z</span>}
                  {item.settings.include_lowercase && <span className="px-1 py-0.5 bg-green-100 text-green-700 rounded">a-z</span>}
                  {item.settings.include_numbers && <span className="px-1 py-0.5 bg-yellow-100 text-yellow-700 rounded">0-9</span>}
                  {item.settings.include_symbols && <span className="px-1 py-0.5 bg-purple-100 text-purple-700 rounded">!@#</span>}
                  {item.settings.exclude_similar && <span className="px-1 py-0.5 bg-orange-100 text-orange-700 rounded">No Similar</span>}
                  {item.settings.avoid_repeating && <span className="px-1 py-0.5 bg-red-100 text-red-700 rounded">No Repeat</span>}
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => copyFromHistory(item.password)}
                  className="btn btn-primary text-sm px-3 py-1 flex items-center gap-1"
                  title="Copy password"
                >
                  <Copy size={14} />
                  Copy
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

