'use client'

import { Wallet, Network, Activity } from 'lucide-react'
import { useAccount, useConnect } from '@starknet-react/core'
import { useTerminal } from './TerminalContext'

export function TerminalHeader() {
  const { address, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { ili } = useTerminal()

  const formatAddress = (addr: string | undefined) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <header className="terminal-box">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 border border-terminal-primary flex items-center justify-center">
              <span className="text-terminal-primary font-mono font-bold">★</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-widest text-glow">STARS</h1>
              <p className="text-xs text-gray-500">STARKNET AGENTIC RESERVE SYSTEM</p>
            </div>
          </div>
        </div>

        {/* ILI Display */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-terminal-dim border border-terminal-border">
          <Activity className="w-4 h-4 text-terminal-primary" />
          <span className="text-xs text-gray-500">ILI-SN</span>
          <span className="font-mono text-terminal-primary">{ili.toFixed(2)}</span>
        </div>

        {/* Network and Wallet */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 border border-terminal-secondary">
            <Network className="w-3 h-3 text-terminal-secondary" />
            <span className="text-xs text-terminal-secondary">MAINNET</span>
          </div>

          {isConnected ? (
            <button className="terminal-btn">
              <Wallet className="w-4 h-4 inline mr-2" />
              {formatAddress(address)}
            </button>
          ) : (
            <button
              onClick={() => connect({ connector: connectors[0] })}
              className="terminal-btn"
            >
              <Wallet className="w-4 h-4 inline mr-2" />
              CONNECT
            </button>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-3 flex items-center gap-4 text-xs text-gray-600 font-mono">
        <span className="flex items-center gap-1">
          <span className="status-dot status-dot-online"></span>
          SYSTEM ONLINE
        </span>
        <span>|</span>
        <span>BLOCK: {Math.floor(Date.now() / 2000)}</span>
        <span>|</span>
        <span>EPOCH: 47</span>
        <span className="ml-auto">
          {new Date().toISOString().toUpperCase()}
        </span>
      </div>
    </header>
  )
}
