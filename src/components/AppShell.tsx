'use client'
import { useState, useEffect } from 'react'
import { StoreProvider } from '@/lib/StoreContext'
import Sidebar from './Sidebar'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('wil_sidebar_open')
    if (saved !== null) setSidebarOpen(saved === 'true')
  }, [])

  const toggle = () => {
    setSidebarOpen(prev => {
      const next = !prev
      localStorage.setItem('wil_sidebar_open', String(next))
      return next
    })
  }

  return (
    <StoreProvider>
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <Sidebar open={sidebarOpen} onToggle={toggle} />
        <main
          className={`flex-1 overflow-y-auto transition-all duration-300 ${
            sidebarOpen ? 'ml-64' : 'ml-14'
          }`}
        >
          {children}
        </main>
      </div>
    </StoreProvider>
  )
}
