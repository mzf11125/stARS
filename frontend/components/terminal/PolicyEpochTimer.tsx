'use client'

import { Clock, Play, Pause } from 'lucide-react'
import { useState, useEffect } from 'react'

export function PolicyEpochTimer() {
  const epochDuration = 7 * 24 * 60 * 60 * 1000 // 7 days
  const [elapsed, setElapsed] = useState(2 * 24 * 60 * 60 * 1000) // 2 days elapsed

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed((prev) => Math.min(prev + 1000, epochDuration))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const remaining = epochDuration - elapsed
  const progress = (elapsed / epochDuration) * 100

  const days = Math.floor(remaining / (24 * 60 * 60 * 1000))
  const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000))
  const seconds = Math.floor((remaining % (60 * 1000)) / 1000)

  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <h2 className="terminal-title">Policy Epoch</h2>
        <Play className="w-4 h-4 text-terminal-primary" />
      </div>

      <div className="text-center mb-4">
        <p className="text-sm text-gray-500 mb-1">EPOCH 47</p>
        <p className="terminal-value">T-{days}D {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</p>
        <p className="text-xs text-gray-600 mt-1">until next policy cycle</p>
      </div>

      {/* Progress Bar */}
      <div className="relative">
        <div className="h-2 bg-terminal-dim border border-terminal-border">
          <div
            className="h-full bg-terminal-primary transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-600 font-mono">
          <span>STARTED</span>
          <span>{progress.toFixed(1)}%</span>
          <span>COMPLETE</span>
        </div>
      </div>

      {/* Next Policy */}
      <div className="mt-4 p-2 bg-terminal-dim border border-terminal-border">
        <p className="text-xs text-gray-500 mb-1">PROJECTED POLICY</p>
        <p className="text-sm text-terminal-secondary font-mono">
          → MINT @ ILI &gt; 2000
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Max mint: 200,000 ARU-SN (2%)
        </p>
      </div>

      {/* Epoch Stats */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="p-2 bg-terminal-dim border border-terminal-border">
          <p className="text-gray-500">MINTED</p>
          <p className="text-terminal-primary">45,000 ARU</p>
        </div>
        <div className="p-2 bg-terminal-dim border border-terminal-border">
          <p className="text-gray-500">BURNED</p>
          <p className="text-terminal-alert">2,500 ARU</p>
        </div>
      </div>
    </div>
  )
}
