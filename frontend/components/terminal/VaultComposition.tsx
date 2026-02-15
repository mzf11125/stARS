'use client'

import { Coins, DollarSign } from 'lucide-react'

interface Asset {
  symbol: string
  name: string
  balance: string
  value: string
  percentage: number
  color: string
}

const assets: Asset[] = [
  { symbol: 'ETH', name: 'Ethereum', balance: '4,521.50', value: '$15.82M', percentage: 62, color: 'bg-terminal-primary' },
  { symbol: 'USDC', name: 'USD Coin', balance: '6,200,000', value: '$6.20M', percentage: 24, color: 'bg-terminal-secondary' },
  { symbol: 'STRK', name: 'Starknet', balance: '1,850,000', value: '$1.85M', percentage: 7, color: 'bg-gray-400' },
  { symbol: 'USDT', name: 'Tether', balance: '1,650,000', value: '$1.65M', percentage: 7, color: 'bg-gray-500' },
]

const totalNAV = 25520000

export function VaultComposition() {
  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <h2 className="terminal-title">Reserve Composition</h2>
        <div className="flex items-center gap-2">
          <Coins className="w-4 h-4 text-terminal-primary" />
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="terminal-label">Net Asset Value</p>
          <p className="terminal-value text-glow">${(totalNAV / 1e6).toFixed(2)}M</p>
        </div>
        <div className="text-right text-xs text-gray-500 font-mono">
          <p>ARU-SN SUPPLY: 10,000,000</p>
          <p>BACKING RATIO: 2.55</p>
        </div>
      </div>

      {/* Asset List */}
      <div className="space-y-2">
        {assets.map((asset) => (
          <div key={asset.symbol} className="flex items-center gap-3 p-2 bg-terminal-dim border border-terminal-border">
            <div className={`w-10 h-10 ${asset.color} opacity-20 flex items-center justify-center`}>
              <span className="font-mono font-bold text-sm">{asset.symbol[0]}</span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <span className="font-mono text-sm">{asset.symbol}</span>
                <span className="font-mono text-sm">{asset.value}</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500">{asset.name}</span>
                <span className="text-xs text-gray-500">{asset.percentage}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Composition Bar */}
      <div className="mt-4">
        <div className="h-2 flex">
          {assets.map((asset) => (
            <div
              key={asset.symbol}
              className={asset.color}
              style={{ width: `${asset.percentage}%` }}
              title={`${asset.symbol}: ${asset.percentage}%`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
