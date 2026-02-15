'use client'

import { Scale, TrendingUp, Clock } from 'lucide-react'

interface Market {
  id: number
  question: string
  yesVotes: string
  noVotes: string
  endTime: number
  status: 'active' | 'resolved'
}

const markets: Market[] = [
  {
    id: 1,
    question: 'Increase mint rate to 0.0015',
    yesVotes: '45,000',
    noVotes: '32,000',
    endTime: Date.now() + 86400000,
    status: 'active',
  },
  {
    id: 2,
    question: 'Add USDT as reserve asset',
    yesVotes: '28,500',
    noVotes: '41,000',
    endTime: Date.now() + 172800000,
    status: 'active',
  },
  {
    id: 3,
    question: 'Reduce epoch to 5 days',
    yesVotes: '15,000',
    noVotes: '55,000',
    endTime: Date.now() - 3600000,
    status: 'resolved',
  },
]

export function MarketOverview() {
  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <h2 className="terminal-title">Futarchy Markets</h2>
        <Scale className="w-4 h-4 text-terminal-warning" />
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {markets.map((market) => {
          const yes = parseInt(market.yesVotes.replace(/,/g, ''))
          const no = parseInt(market.noVotes.replace(/,/g, ''))
          const total = yes + no
          const yesPct = total > 0 ? (yes / total) * 100 : 0
          const noPct = total > 0 ? (no / total) * 100 : 0

          const timeLeft = market.endTime - Date.now()
          const isResolved = market.status === 'resolved'

          return (
            <div key={market.id} className="p-2 bg-terminal-dim border border-terminal-border">
              <div className="flex items-start justify-between mb-2">
                <p className="text-xs flex-1 pr-2 line-clamp-2">{market.question}</p>
                {isResolved ? (
                  <span className="text-xs text-gray-500 whitespace-nowrap">RESOLVED</span>
                ) : (
                  <div className="flex items-center gap-1 text-xs text-terminal-warning whitespace-nowrap">
                    <Clock className="w-3 h-3" />
                    {Math.ceil(timeLeft / 3600000)}h
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-terminal-primary">YES</span>
                    <span>{market.yesVotes}</span>
                  </div>
                  <div className="h-1 bg-terminal-bg">
                    <div className="h-full bg-terminal-primary" style={{ width: `${yesPct}%` }} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-terminal-alert">NO</span>
                    <span>{market.noVotes}</span>
                  </div>
                  <div className="h-1 bg-terminal-bg">
                    <div className="h-full bg-terminal-alert" style={{ width: `${noPct}%` }} />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Market Button */}
      <button className="terminal-btn w-full mt-3 text-xs">
        + CREATE MARKET
      </button>
    </div>
  )
}
