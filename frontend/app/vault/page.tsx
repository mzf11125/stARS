'use client'

import { TerminalHeader } from '@/components/terminal/TerminalHeader'
import Link from 'next/link'
import { useState } from 'react'

export default function VaultPage() {
  const [selectedAsset, setSelectedAsset] = useState('ETH')

  const assets = [
    { symbol: 'ETH', name: 'Ethereum', balance: '4,521.50', value: '$15.82M', percentage: 62, address: '0x000...' },
    { symbol: 'USDC', name: 'USD Coin', balance: '6,200,000', value: '$6.20M', percentage: 24, address: '0x000...' },
    { symbol: 'STRK', name: 'Starknet', balance: '1,850,000', value: '$1.85M', percentage: 7, address: '0x000...' },
    { symbol: 'USDT', name: 'Tether', balance: '1,650,000', value: '$1.65M', percentage: 7, address: '0x000...' },
  ]

  return (
    <div className="min-h-screen bg-terminal-bg p-4 md:p-6">
      <TerminalHeader />

      <div className="mt-6">
        <div className="flex items-center gap-2 mb-4">
          <Link href="/" className="text-xs text-gray-500 hover:text-terminal-primary">
            ← BACK TO DASHBOARD
          </Link>
        </div>

        <div className="terminal-box">
          <div className="terminal-header">
            <h2 className="terminal-title">StarsVault - Reserve Manager</h2>
          </div>

          {/* Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-terminal-dim border border-terminal-border">
              <p className="terminal-label">Total NAV</p>
              <p className="terminal-value text-glow">$25.52M</p>
            </div>
            <div className="p-4 bg-terminal-dim border border-terminal-border">
              <p className="terminal-label">ARU-SN Supply</p>
              <p className="terminal-value">10,000,000</p>
            </div>
            <div className="p-4 bg-terminal-dim border border-terminal-border">
              <p className="terminal-label">Backing Ratio</p>
              <p className="terminal-value text-terminal-secondary">2.55x</p>
            </div>
          </div>

          {/* Asset Details */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-terminal-primary mb-3">Reserve Assets</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b border-terminal-border">
                    <th className="text-left p-2 text-gray-500">ASSET</th>
                    <th className="text-right p-2 text-gray-500">BALANCE</th>
                    <th className="text-right p-2 text-gray-500">VALUE (USD)</th>
                    <th className="text-right p-2 text-gray-500">%</th>
                    <th className="text-left p-2 text-gray-500">ADDRESS</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr
                      key={asset.symbol}
                      className={`border-b border-terminal-border cursor-pointer transition-colors ${
                        selectedAsset === asset.symbol ? 'bg-terminal-primary/10' : ''
                      }`}
                      onClick={() => setSelectedAsset(asset.symbol)}
                    >
                      <td className="p-2 text-terminal-primary">{asset.symbol}</td>
                      <td className="p-2 text-right">{asset.balance}</td>
                      <td className="p-2 text-right">{asset.value}</td>
                      <td className="p-2 text-right">{asset.percentage}%</td>
                      <td className="p-2 text-gray-600">{asset.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Composition Chart */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-terminal-primary mb-3">Composition</h3>
            <div className="flex items-center gap-4">
              <div className="w-48 h-48 border-8 border-terminal-dim rounded-full flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full" style={{
                  background: `conic-gradient(
                    rgb(0, 255, 65) 0% 62%,
                    rgb(0, 143, 17) 62% 86%,
                    rgb(107, 114, 128) 86% 93%,
                    rgb(75, 85, 99) 93% 100%
                  )`
                }}></div>
                <div className="bg-terminal-dim w-full h-full rounded-full flex items-center justify-center z-10">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">4</p>
                    <p className="text-lg font-bold">ASSETS</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {assets.map((asset) => (
                  <div key={asset.symbol} className="flex items-center gap-2 text-sm">
                    <div className={`w-3 h-3 ${
                      asset.symbol === 'ETH' ? 'bg-terminal-primary' :
                      asset.symbol === 'USDC' ? 'bg-terminal-secondary' :
                      asset.symbol === 'STRK' ? 'bg-gray-400' : 'bg-gray-500'
                    }`}></div>
                    <span className="text-gray-400">{asset.symbol}:</span>
                    <span className="text-terminal-primary">{asset.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div>
            <h3 className="text-lg font-bold text-terminal-primary mb-3">Recent Transactions</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-terminal-dim border border-terminal-border text-sm">
                <div>
                  <span className="text-terminal-secondary">DEPOSIT</span>
                  <span className="ml-2 text-gray-400">5,000 USDC</span>
                </div>
                <div className="text-right text-xs text-gray-500">
                  <div>sentient_01</div>
                  <div>2h ago</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-terminal-dim border border-terminal-border text-sm">
                <div>
                  <span className="text-terminal-secondary">DEPOSIT</span>
                  <span className="ml-2 text-gray-400">125.5 ETH</span>
                </div>
                <div className="text-right text-xs text-gray-500">
                  <div>autonexus_alpha</div>
                  <div>5h ago</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-terminal-dim border border-terminal-border text-sm">
                <div>
                  <span className="text-terminal-alert">WITHDRAW</span>
                  <span className="ml-2 text-gray-400">50,000 USDC</span>
                </div>
                <div className="text-right text-xs text-gray-500">
                  <div>Governor</div>
                  <div>1d ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
