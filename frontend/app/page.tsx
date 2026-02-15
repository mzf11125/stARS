'use client'

import { TerminalHeader } from '@/components/terminal/TerminalHeader'
import { ILIDisplay } from '@/components/terminal/ILIDisplay'
import { VaultComposition } from '@/components/terminal/VaultComposition'
import { AgentActivityFeed } from '@/components/terminal/AgentActivityFeed'
import { PolicyEpochTimer } from '@/components/terminal/PolicyEpochTimer'
import { MarketOverview } from '@/components/terminal/MarketOverview'
import { SystemStatus } from '@/components/terminal/SystemStatus'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-terminal-bg p-4 md:p-6">
      {/* Header */}
      <TerminalHeader />

      {/* Main Content */}
      <div className="mt-6 grid grid-cols-12 gap-4">
        {/* Top Row - ILI and Timer */}
        <div className="col-span-12 lg:col-span-8">
          <ILIDisplay />
        </div>
        <div className="col-span-12 lg:col-span-4">
          <PolicyEpochTimer />
        </div>

        {/* Second Row - Vault and System Status */}
        <div className="col-span-12 lg:col-span-6">
          <VaultComposition />
        </div>
        <div className="col-span-12 lg:col-span-3">
          <SystemStatus />
        </div>
        <div className="col-span-12 lg:col-span-3">
          <MarketOverview />
        </div>

        {/* Bottom Row - Activity Feed */}
        <div className="col-span-12">
          <AgentActivityFeed />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-8 border-t border-terminal-border pt-4 text-center text-xs text-gray-600 font-mono">
        <p>STARS PROTOCOL v0.1.0 | STARKNET MAINNET</p>
        <p className="mt-1">The Reserve Layer for Autonomous Economies</p>
      </footer>
    </div>
  )
}
