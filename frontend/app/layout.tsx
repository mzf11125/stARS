import type { Metadata } from 'next'
import './globals.css'
import { TerminalProvider } from '@/components/terminal/TerminalContext'
import { StarknetConfig } from '@/components/terminal/StarknetProvider'

export const metadata: Metadata = {
  title: 'STARS | Starknet Agentic Reserve System',
  description: 'The Reserve Layer for Autonomous Economies',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen crt-effect">
        <StarknetConfig>
          <TerminalProvider>
            {children}
          </TerminalProvider>
        </StarknetConfig>
      </body>
    </html>
  )
}
