'use client'

import { Clock, ArrowUpRight, ArrowDownLeft, GitBranch } from 'lucide-react'
import { useState, useEffect } from 'react'

interface Activity {
  id: string
  type: 'mint' | 'burn' | 'deposit' | 'vote' | 'resolve'
  agent: string
  amount?: string
  market?: string
  timestamp: number
  hash: string
}

const mockActivities: Activity[] = [
  { id: '1', type: 'mint', agent: 'autonexus_alpha', amount: '1,250 ARU-SN', timestamp: Date.now() - 30000, hash: '0x8f3a...2d1b' },
  { id: '2', type: 'deposit', agent: 'sentient_01', amount: '5,000 USDC', timestamp: Date.now() - 120000, hash: '0x2c7e...9f4a' },
  { id: '3', type: 'vote', agent: 'cortex_agent', market: 'Increase Epoch Duration', timestamp: Date.now() - 450000, hash: '0x1b9d...3e7c' },
  { id: '4', type: 'mint', agent: 'agentic_trader', amount: '850 ARU-SN', timestamp: Date.now() - 900000, hash: '0x5a2f...8b1d' },
  { id: '5', type: 'burn', agent: 'yield_optimizer', amount: '420 ARU-SN', timestamp: Date.now() - 1500000, hash: '0x7d4c...6a2e' },
  { id: '6', type: 'resolve', agent: 'governance_bot', market: 'Adjust DEX Weight', timestamp: Date.now() - 2400000, hash: '0x9e1b...4c5f' },
]

const typeConfig = {
  mint: { icon: ArrowDownLeft, color: 'text-terminal-primary', label: 'MINT' },
  burn: { icon: ArrowUpRight, color: 'text-terminal-alert', label: 'BURN' },
  deposit: { icon: ArrowDownLeft, color: 'text-terminal-secondary', label: 'DEPOSIT' },
  vote: { icon: GitBranch, color: 'text-terminal-warning', label: 'VOTE' },
  resolve: { icon: GitBranch, color: 'text-gray-400', label: 'RESOLVE' },
}

export function AgentActivityFeed() {
  const [activities, setActivities] = useState(mockActivities)

  useEffect(() => {
    // Simulate new activities
    const interval = setInterval(() => {
      const types: Activity['type'][] = ['mint', 'deposit', 'vote']
      const randomType = types[Math.floor(Math.random() * types.length)]
      const agents = ['autonexus_alpha', 'sentient_01', 'cortex_agent', 'agentic_trader']
      const amounts = ['500 ARU-SN', '2,500 USDC', '1,000 STRK']
      const markets = ['New Oracle Source', 'Epoch Duration', 'Mint Rate']

      const newActivity: Activity = {
        id: Date.now().toString(),
        type: randomType,
        agent: agents[Math.floor(Math.random() * agents.length)],
        amount: randomType !== 'vote' ? amounts[Math.floor(Math.random() * amounts.length)] : undefined,
        market: randomType === 'vote' ? markets[Math.floor(Math.random() * markets.length)] : undefined,
        timestamp: Date.now(),
        hash: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
      }

      setActivities((prev) => [newActivity, ...prev].slice(0, 8))
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ago`
  }

  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <h2 className="terminal-title">Agent Activity Feed</h2>
        <div className="flex items-center gap-2">
          <span className="status-dot status-dot-online"></span>
          <span className="text-xs text-gray-500">LIVE</span>
        </div>
      </div>

      <div className="space-y-1 max-h-64 overflow-y-auto">
        {activities.map((activity) => {
          const config = typeConfig[activity.type]
          const Icon = config.icon

          return (
            <div key={activity.id} className="flex items-center gap-3 p-2 hover:bg-terminal-dim transition-colors border-b border-terminal-border last:border-0">
              <div className={`p-1 ${config.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 font-mono text-sm">
                <span className="text-terminal-primary">{activity.agent}</span>
                <span className="text-gray-500 ml-2">{config.label}</span>
                {activity.amount && (
                  <span className="ml-2 text-terminal-secondary">{activity.amount}</span>
                )}
                {activity.market && (
                  <span className="ml-2 text-terminal-warning">"{activity.market}"</span>
                )}
              </div>
              <div className="text-right text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTime(activity.timestamp)}
                </div>
                <div className="font-mono mt-1">{activity.hash}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
