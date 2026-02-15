'use client'

import { TrendingUp, TrendingDown, Activity } from 'lucide-react'
import { useTerminal } from './TerminalContext'

// Mock sparkline data
const generateSparkline = (base: number) => {
  const data = []
  let value = base * 0.95
  for (let i = 0; i < 24; i++) {
    value += (Math.random() - 0.45) * 10
    data.push(Math.max(0, value))
  }
  return data
}

export function ILIDisplay() {
  const { ili } = useTerminal()
  const sparkline = generateSparkline(ili)
  const previous = sparkline[sparkline.length - 2] || ili
  const change = ili - previous
  const changePercent = (change / previous) * 100

  const max = Math.max(...sparkline)
  const min = Math.min(...sparkline)
  const range = max - min

  return (
    <div className="terminal-box terminal-glow">
      <div className="terminal-header">
        <h2 className="terminal-title">Internet Liquidity Index - Starknet</h2>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-terminal-primary animate-pulse" />
          <span className="text-xs text-gray-500">LIVE</span>
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="terminal-value-lg text-glow">
              {ili.toFixed(2)}
            </span>
            <div className={`flex items-center gap-1 text-sm ${change >= 0 ? 'text-terminal-primary' : 'text-terminal-alert'}`}>
              {change >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%</span>
            </div>
          </div>
          <p className="terminal-label mt-1">AGGREGATED LIQUIDITY INDEX</p>
        </div>

        <div className="text-right text-xs text-gray-500 font-mono">
          <p>DEX TVL: ${(ili * 0.52 * 1e6).toFixed(0)}</p>
          <p>BRIDGE: ${(ili * 0.28 * 1e6).toFixed(0)}</p>
          <p>YIELD: ${(ili * 0.20 * 1e6).toFixed(0)}</p>
        </div>
      </div>

      {/* Sparkline Chart */}
      <div className="mt-4 h-24 flex items-end gap-1">
        {sparkline.map((value, i) => {
          const height = ((value - min) / range) * 100
          const isLast = i === sparkline.length - 1
          return (
            <div
              key={i}
              className={`flex-1 ${isLast ? 'bg-terminal-primary' : 'bg-terminal-secondary'} opacity-80 hover:opacity-100 transition-opacity`}
              style={{ height: `${height}%` }}
            />
          )
        })}
      </div>

      {/* Component Bars */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-gray-500">DEX (52%)</span>
            <span className="text-terminal-primary">52%</span>
          </div>
          <div className="h-1 bg-terminal-dim">
            <div className="h-full bg-terminal-primary" style={{ width: '52%' }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-gray-500">BRIDGE (28%)</span>
            <span className="text-terminal-secondary">28%</span>
          </div>
          <div className="h-1 bg-terminal-dim">
            <div className="h-full bg-terminal-secondary" style={{ width: '28%' }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-gray-500">YIELD (20%)</span>
            <span className="text-gray-400">20%</span>
          </div>
          <div className="h-1 bg-terminal-dim">
            <div className="h-full bg-gray-500" style={{ width: '20%' }}></div>
          </div>
        </div>
      </div>
    </div>
  )
}
