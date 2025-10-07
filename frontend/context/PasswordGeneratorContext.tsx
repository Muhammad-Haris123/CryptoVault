'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { passwordApi, PasswordRequest, PasswordResponse, Preset } from '@/lib/api'

interface ToastMessage {
  id: string
  message: string
  type: 'success' | 'error' | 'warning'
}

interface State {
  // Password generation
  currentPassword: string
  passwordStrength: {
    level: string
    score: number
    text: string
    suggestions: string[]
  } | null
  isGenerating: boolean
  
  // Settings
  settings: PasswordRequest
  
  // History and presets
  passwordHistory: PasswordResponse[]
  savedPresets: Preset[]
  quickPresets: Record<string, PasswordRequest>
  
  // UI state
  toasts: ToastMessage[]
  isLoading: boolean
}

type Action =
  | { type: 'SET_PASSWORD'; payload: { password: string; strength: any } }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<PasswordRequest> }
  | { type: 'SET_HISTORY'; payload: PasswordResponse[] }
  | { type: 'ADD_TO_HISTORY'; payload: PasswordResponse }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SET_PRESETS'; payload: Preset[] }
  | { type: 'SET_QUICK_PRESETS'; payload: Record<string, PasswordRequest> }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }

const initialState: State = {
  currentPassword: '',
  passwordStrength: null,
  isGenerating: false,
  settings: {
    length: 12,
    include_uppercase: true,
    include_lowercase: true,
    include_numbers: true,
    include_symbols: true,
    exclude_similar: false,
    exclude_ambiguous: false,
    require_all_types: false,
    avoid_repeating: false,
    custom_chars: '',
    exclude_chars: '',
  },
  passwordHistory: [],
  savedPresets: [],
  quickPresets: {},
  toasts: [],
  isLoading: false,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_PASSWORD':
      return {
        ...state,
        currentPassword: action.payload.password,
        passwordStrength: action.payload.strength,
      }
    case 'SET_GENERATING':
      return {
        ...state,
        isGenerating: action.payload,
      }
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      }
    case 'SET_HISTORY':
      return {
        ...state,
        passwordHistory: action.payload,
      }
    case 'ADD_TO_HISTORY':
      return {
        ...state,
        passwordHistory: [action.payload, ...state.passwordHistory.slice(0, 49)],
      }
    case 'CLEAR_HISTORY':
      return {
        ...state,
        passwordHistory: [],
      }
    case 'SET_PRESETS':
      return {
        ...state,
        savedPresets: action.payload,
      }
    case 'SET_QUICK_PRESETS':
      return {
        ...state,
        quickPresets: action.payload,
      }
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts, action.payload],
      }
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter(toast => toast.id !== action.payload),
      }
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      }
    default:
      return state
  }
}

interface ContextType {
  state: State
  generatePassword: () => Promise<void>
  updateSettings: (settings: Partial<PasswordRequest>) => void
  applyPreset: (preset: PasswordRequest) => void
  copyPassword: () => Promise<void>
  clearHistory: () => Promise<void>
  savePreset: (name: string) => Promise<void>
  loadPreset: (name: string) => Promise<void>
  deletePreset: (name: string) => Promise<void>
  showToast: (message: string, type: 'success' | 'error' | 'warning') => void
  loadData: () => Promise<void>
}

const PasswordGeneratorContext = createContext<ContextType | undefined>(undefined)

export function PasswordGeneratorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      const [history, presets, quickPresets] = await Promise.all([
        passwordApi.getHistory(),
        passwordApi.getPresets(),
        passwordApi.getQuickPresets(),
      ])
      
      dispatch({ type: 'SET_HISTORY', payload: history })
      dispatch({ type: 'SET_PRESETS', payload: presets })
      dispatch({ type: 'SET_QUICK_PRESETS', payload: quickPresets })
    } catch (error) {
      console.error('Failed to load data:', error)
      showToast('Failed to load data', 'error')
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const generatePassword = async () => {
    try {
      dispatch({ type: 'SET_GENERATING', payload: true })
      
      const response = await passwordApi.generatePassword(state.settings)
      
      dispatch({ 
        type: 'SET_PASSWORD', 
        payload: { 
          password: response.password, 
          strength: response.strength 
        } 
      })
      
      dispatch({ type: 'ADD_TO_HISTORY', payload: response })
      showToast('Password generated successfully!', 'success')
    } catch (error) {
      console.error('Failed to generate password:', error)
      showToast('Failed to generate password', 'error')
    } finally {
      dispatch({ type: 'SET_GENERATING', payload: false })
    }
  }

  const updateSettings = (settings: Partial<PasswordRequest>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings })
  }

  const applyPreset = (preset: PasswordRequest) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: preset })
    generatePassword()
  }

  const copyPassword = async () => {
    if (!state.currentPassword) {
      showToast('No password to copy', 'warning')
      return
    }

    try {
      await navigator.clipboard.writeText(state.currentPassword)
      showToast('Password copied to clipboard!', 'success')
    } catch (error) {
      console.error('Failed to copy password:', error)
      showToast('Failed to copy password', 'error')
    }
  }

  const clearHistory = async () => {
    try {
      await passwordApi.clearHistory()
      dispatch({ type: 'CLEAR_HISTORY' })
      showToast('History cleared', 'success')
    } catch (error) {
      console.error('Failed to clear history:', error)
      showToast('Failed to clear history', 'error')
    }
  }

  const savePreset = async (name: string) => {
    try {
      const preset: Preset = {
        name,
        settings: state.settings,
      }
      
      await passwordApi.savePreset(preset)
      await loadData() // Reload presets
      showToast(`Preset "${name}" saved`, 'success')
    } catch (error) {
      console.error('Failed to save preset:', error)
      showToast('Failed to save preset', 'error')
    }
  }

  const loadPreset = async (name: string) => {
    try {
      const preset = await passwordApi.getPreset(name)
      dispatch({ type: 'UPDATE_SETTINGS', payload: preset.settings })
      generatePassword()
      showToast(`Preset "${name}" loaded`, 'success')
    } catch (error) {
      console.error('Failed to load preset:', error)
      showToast('Preset not found', 'error')
    }
  }

  const deletePreset = async (name: string) => {
    try {
      await passwordApi.deletePreset(name)
      await loadData() // Reload presets
      showToast(`Preset "${name}" deleted`, 'success')
    } catch (error) {
      console.error('Failed to delete preset:', error)
      showToast('Failed to delete preset', 'error')
    }
  }

  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    const id = Math.random().toString(36).substr(2, 9)
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } })
    
    // Auto-remove toast after 3 seconds
    setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id })
    }, 3000)
  }

  const value: ContextType = {
    state,
    generatePassword,
    updateSettings,
    applyPreset,
    copyPassword,
    clearHistory,
    savePreset,
    loadPreset,
    deletePreset,
    showToast,
    loadData,
  }

  return (
    <PasswordGeneratorContext.Provider value={value}>
      {children}
    </PasswordGeneratorContext.Provider>
  )
}

export function usePasswordGenerator() {
  const context = useContext(PasswordGeneratorContext)
  if (context === undefined) {
    throw new Error('usePasswordGenerator must be used within a PasswordGeneratorProvider')
  }
  return context
}

