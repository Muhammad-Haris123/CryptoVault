'use client'

import { useState, useEffect } from 'react'
import PasswordDisplay from '@/components/PasswordDisplay'
import ConfigurationPanel from '@/components/ConfigurationPanel'
import PasswordHistory from '@/components/PasswordHistory'
import Presets from '@/components/Presets'
import Toast from '@/components/Toast'
import { PasswordGeneratorProvider } from '@/context/PasswordGeneratorContext'

export default function Home() {
  return (
    <PasswordGeneratorProvider>
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-purple-600">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 text-gradient">
              🔐 Advanced Password Generator
            </h1>
            <p className="text-xl text-white/90">
              Create secure, customizable passwords with advanced options
            </p>
          </header>

          {/* Main Content */}
          <main className="space-y-8">
            {/* Password Display */}
            <PasswordDisplay />

            {/* Configuration Panel */}
            <ConfigurationPanel />

            {/* Presets */}
            <Presets />

            {/* Password History */}
            <PasswordHistory />
          </main>
        </div>

        {/* Toast Notifications */}
        <Toast />
      </div>
    </PasswordGeneratorProvider>
  )
}

