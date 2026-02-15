'use client'

import { TerminalHeader } from '@/components/terminal/TerminalHeader'
import Link from 'next/link'
import { useState } from 'react'

interface Market {
  id: number
  question: string
  description: string
  yesVotes: string
  noVotes: string
  endTime: number
  status: 'active' | 'resolved' | 'closed'
  outcome?: 'yes' | 'no' | 'invalid'
}

const mockMarkets: Market[] = [
  {
    id: 1,
    question: 'Increase mint rate to 0.0015',
    description: 'Raise the ILI-to-ARU mint rate from 0.001 to 0.0015 to increase token supply during high liquidity periods.',
    yesVotes: '45,000',
    noVotes: '32,000',
    endTime: Date.now() + 86400000,
    status: 'active',
  },
  {
    id: 2,
    question: 'Add USDT as reserve asset',
    description: 'Include USDT as an officially supported reserve asset in StarsVault.',
    yesVotes: '28,500',
    noVotes: '41,000',
    endTime: Date.now() + 172800000,
    status: 'active',
  },
  {
    id: 3,
    question: 'Reduce epoch duration to 5 days',
    description: 'Decrease the policy epoch duration from 7 days to 5 days for more responsive policy adjustments.',
    yesVotes: '15,000',
    noVotes: '55,000',
    endTime: Date.now() - 3600000,
    status: 'resolved',
    outcome: 'no',
  },
  {
    id: 4,
    question: 'Adjust DEX weight to 55%',
    description: 'Increase the DEX liquidity weight in ILI calculation from 50% to 55%.',
    yesVotes: '62,000',
    noVotes: '18,000',
    endTime: Date.now() - 43200000,
    status: 'resolved',
    outcome: 'yes',
  },
]

export default function GovernancePage() {
  const [markets] = useState(mockMarkets)
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null)

  const activeMarkets = markets.filter(m => m.status === 'active')
  const resolvedMarkets = markets.filter(m => m.status === 'resolved')

  return (
    <div className="min-h-screen bg-terminal-bg p-4 md:p-6">
      <TerminalHeader />

      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <Link href="/" className="text-xs text-gray-500 hover:text-terminal-primary">
            ← BACK TO DASHBOARD
          </Link>
          <button className="terminal-btn">+ CREATE MARKET</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Markets List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Active Markets */}
            <div className="terminal-box">
              <div className="terminal-header">
                <h2 className="terminal-title">Active Markets</h2>
                <span className="text-xs text-gray-500">{activeMarkets.length} active</span>
              </div>

              <div className="space-y-3">
                {activeMarkets.map((market) => {
                  const yes = parseInt(market.yesVotes.replace(/,/g, ''))
                  const no = parseInt(market.noVotes.replace(/,/g, ''))
                  const total = yes + no
                  const yesPct = total > 0 ? (yes / total) * 100 : 0
                  const timeLeft = market.endTime - Date.now()

                  return (
                    <div
                      key={market.id}
                      className="p-3 bg-terminal-dim border border-terminal-border cursor-pointer hover:border-terminal-primary transition-colors"
                      onClick={() => setSelectedMarket(market)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-sm font-bold text-terminal-primary">{market.question}</h3>
                        <span className="text-xs text-terminal-warning">
                          {Math.ceil(timeLeft / 3600000)}h left
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-terminal-primary">YES</span>
                            <span>{market.yesVotes} ARU</span>
                          </div>
                          <div className="h-1 bg-terminal-bg">
                            <div className="h-full bg-terminal-primary" style={{ width: `${yesPct}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-terminal-alert">NO</span>
                            <span>{market.noVotes} ARU</span>
                          </div>
                          <div className="h-1 bg-terminal-bg">
                            <div className="h-full bg-terminal-alert" style={{ width: `${100 - yesPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}

                {activeMarkets.length === 0 && (
                  <p className="text-center text-gray-500 text-sm py-4">No active markets</p>
                )}
              </div>
            </div>

            {/* Resolved Markets */}
            <div className="terminal-box">
              <div className="terminal-header">
                <h2 className="terminal-title">Resolved Markets</h2>
                <span className="text-xs text-gray-500">{resolvedMarkets.length} resolved</span>
              </div>

              <div className="space-y-2">
                {resolvedMarkets.map((market) => (
                  <div
                    key={market.id}
                    className="flex items-center justify-between p-2 bg-terminal-dim border border-terminal-border text-sm"
                  >
                    <span className="text-gray-400">{market.question}</span>
                    <span className={`px-2 py-1 text-xs ${
                      market.outcome === 'yes' ? 'bg-terminal-primary/20 text-terminal-primary' :
                      market.outcome === 'no' ? 'bg-terminal-alert/20 text-terminal-alert' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {market.outcome?.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Market Details */}
          <div className="lg:col-span-1">
            {selectedMarket ? (
              <div className="terminal-box sticky top-4">
                <div className="terminal-header">
                  <h2 className="terminal-title">Market Details</h2>
                  <span className="text-xs text-gray-500">#{selectedMarket.id}</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="terminal-label">QUESTION</p>
                    <p className="text-sm text-terminal-primary">{selectedMarket.question}</p>
                  </div>

                  <div>
                    <p className="terminal-label">DESCRIPTION</p>
                    <p className="text-xs text-gray-400">{selectedMarket.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-terminal-dim border border-terminal-border">
                      <p className="terminal-label">YES VOTES</p>
                      <p className="text-sm text-terminal-primary">{selectedMarket.yesVotes}</p>
                    </div>
                    <div className="p-2 bg-terminal-dim border border-terminal-border">
                      <p className="terminal-label">NO VOTES</p>
                      <p className="text-sm text-terminal-alert">{selectedMarket.noVotes}</p>
                    </div>
                  </div>

                  {selectedMarket.status === 'active' && (
                    <div className="space-y-2">
                      <p className="terminal-label">YOUR POSITION</p>
                      <div className="flex gap-2">
                        <button className="terminal-btn flex-1 text-xs py-2">
                          VOTE YES
                        </button>
                        <button className="terminal-btn terminal-btn-alert flex-1 text-xs py-2">
                          VOTE NO
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Stake ARU-SN to vote. Winners share the losing side's stake.
                      </div>
                    </div>
                  )}

                  {selectedMarket.status === 'resolved' && (
                    <div className="p-2 bg-terminal-dim border border-terminal-border">
                      <p className="terminal-label">OUTCOME</p>
                      <p className={`text-lg font-bold ${
                        selectedMarket.outcome === 'yes' ? 'text-terminal-primary' : 'text-terminal-alert'
                      }`}>
                        {selectedMarket.outcome?.toUpperCase()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="terminal-box text-center py-8">
                <p className="text-gray-500 text-sm">Select a market to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
