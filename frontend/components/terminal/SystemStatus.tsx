'use client'

import { Server, Database, Zap, Shield } from 'lucide-react'

interface SystemModule {
  name: string
  status: 'online' | 'warning' | 'offline'
  address: string
}

const modules: SystemModule[] = [
  { name: 'StarsCore', status: 'online', address: '0x4a2...8f1d' },
  { name: 'StarsVault', status: 'online', address: '0x7b3...2e9c' },
  { name: 'StarsOracle', status: 'online', address: '0x1c8...5d4a' },
  { name: 'StarsMint', status: 'online', address: '0x9e5...3b2f' },
]

const statusConfig = {
  online: { color: 'text-terminal-primary', dot: 'status-dot-online' },
  warning: { color: 'text-terminal-warning', dot: 'bg-terminal-warning' },
  offline: { color: 'text-terminal-alert', dot: 'status-dot-offline' },
}

export function SystemStatus() {
  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <h2 className="terminal-title">System Status</h2>
        <Server className="w-4 h-4 text-terminal-primary" />
      </div>

      {/* Overall Status */}
      <div className="flex items-center justify-between p-2 bg-terminal-dim border border-terminal-border mb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-terminal-primary" />
          <span className="text-sm">SYSTEM</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="status-dot status-dot-online"></span>
          <span className="text-xs text-terminal-primary">OPERATIONAL</span>
        </div>
      </div>

      {/* Module List */}
      <div className="space-y-2">
        {modules.map((module) => {
          const config = statusConfig[module.status]

          return (
            <div key={module.name} className="flex items-center justify-between p-2 hover:bg-terminal-dim transition-colors">
              <div>
                <p className="text-sm font-mono">{module.name}</p>
                <p className="text-xs text-gray-600 font-mono">{module.address}</p>
              </div>
              <div className={`status-dot ${config.dot}`}></div>
            </div>
          )
        })}
      </div>

      {/* Metrics */}
      <div className="mt-3 pt-3 border-t border-terminal-border space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Gas Price</span>
          <span className="font-mono">0.01 gwei</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Block Time</span>
          <span className="font-mono">~2.1s</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">TPS</span>
          <span className="font-mono text-terminal-primary">87</span>
        </div>
      </div>
    </div>
  )
}
