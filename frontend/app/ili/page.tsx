'use client'

import { TerminalHeader } from '@/components/terminal/TerminalHeader'
import Link from 'next/link'

export default function ILIPage() {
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
            <h2 className="terminal-title">Internet Liquidity Index - Starknet</h2>
          </div>

          <div className="space-y-4">
            <section>
              <h3 className="text-lg font-bold text-terminal-primary mb-2">What is ILI-SN?</h3>
              <p className="text-sm text-gray-400 mb-2">
                The Internet Liquidity Index for Starknet (ILI-SN) is a composite metric that tracks
                the aggregate liquidity across the Starknet ecosystem.
              </p>
            </section>

            <section className="p-3 bg-terminal-dim border border-terminal-border">
              <h4 className="text-sm font-bold text-terminal-secondary mb-2">Formula</h4>
              <code className="text-xs text-terminal-primary">
                ILI = w₁ × dex_liquidity + w₂ × bridge_liquidity + w₃ × yield_tvl
              </code>
            </section>

            <section>
              <h3 className="text-lg font-bold text-terminal-primary mb-2">Components</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-terminal-dim border border-terminal-border">
                  <h4 className="text-sm font-bold text-terminal-secondary mb-1">DEX Liquidity (52%)</h4>
                  <p className="text-xs text-gray-500">
                    Total Value Locked across Ekubo, MySwap, and SithSwap
                  </p>
                </div>
                <div className="p-3 bg-terminal-dim border border-terminal-border">
                  <h4 className="text-sm font-bold text-terminal-secondary mb-1">Bridge Liquidity (28%)</h4>
                  <p className="text-xs text-gray-500">
                    Assets locked in official bridges and Orbiter
                  </p>
                </div>
                <div className="p-3 bg-terminal-dim border border-terminal-border">
                  <h4 className="text-sm font-bold text-terminal-secondary mb-1">Yield TVL (20%)</h4>
                  <p className="text-xs text-gray-500">
                    TVL in lending protocols like Nostra and zkLend
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-terminal-primary mb-2">Data Sources</h3>
              <ul className="text-xs text-gray-500 space-y-1 font-mono">
                <li>• Ekubo Protocol - Ekubo API</li>
                <li>• MySwap - MySwap Subgraph</li>
                <li>• SithSwap - SithSwap API</li>
                <li>• Starknet Bridge - Official bridge contracts</li>
                <li>• Orbiter Finance - Orbiter API</li>
                <li>• Nostra Lending - Protocol contracts</li>
                <li>• zkLend - Protocol contracts</li>
              </ul>
            </section>

            <section className="p-3 bg-terminal-dim border border-terminal-border">
              <h4 className="text-sm font-bold text-terminal-secondary mb-2">Current Weights</h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-terminal-bg">
                  <div className="h-full bg-terminal-primary" style={{ width: '52%' }}></div>
                </div>
                <span className="text-xs">52%</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-2 bg-terminal-bg">
                  <div className="h-full bg-terminal-secondary" style={{ width: '28%' }}></div>
                </div>
                <span className="text-xs">28%</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-2 bg-terminal-bg">
                  <div className="h-full bg-gray-500" style={{ width: '20%' }}></div>
                </div>
                <span className="text-xs">20%</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
