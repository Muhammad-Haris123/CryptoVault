'use client'

import { useEffect } from 'react'
import { CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react'
import { usePasswordGenerator } from '@/context/PasswordGeneratorContext'

export default function Toast() {
  const { state, showToast } = usePasswordGenerator()

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} className="text-white" />
      case 'error':
        return <XCircle size={20} className="text-white" />
      case 'warning':
        return <AlertTriangle size={20} className="text-gray-900" />
      default:
        return null
    }
  }

  const getToastStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'toast-success'
      case 'error':
        return 'toast-error'
      case 'warning':
        return 'toast-warning'
      default:
        return 'toast-success'
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {state.toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${getToastStyles(toast.type)} animate-slide-up`}
        >
          <div className="flex items-center gap-3">
            {getIcon(toast.type)}
            <span className="font-medium">{toast.message}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

