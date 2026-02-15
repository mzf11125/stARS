'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface TerminalContextType {
  ili: number
  setIli: (value: number) => void
  lastUpdate: number
  isConnected: boolean
  setIsConnected: (value: boolean) => void
}

const TerminalContext = createContext<TerminalContextType | undefined>(undefined)

export function TerminalProvider({ children }: { children: ReactNode }) {
  const [ili, setIli] = useState(1247.53)
  const [lastUpdate, setLastUpdate] = useState(Date.now())
  const [isConnected, setIsConnected] = useState(false)

  // Simulate ILI updates
  useEffect(() => {
    const interval = setInterval(() => {
      const change = (Math.random() - 0.5) * 10
      setIli((prev) => Math.max(0, prev + change))
      setLastUpdate(Date.now())
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <TerminalContext.Provider value={{ ili, setIli, lastUpdate, isConnected, setIsConnected }}>
      {children}
    </TerminalContext.Provider>
  )
}

export function useTerminal() {
  const context = useContext(TerminalContext)
  if (!context) {
    throw new Error('useTerminal must be used within TerminalProvider')
  }
  return context
}
