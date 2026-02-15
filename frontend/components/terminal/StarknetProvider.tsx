'use client'

import { ReactNode } from 'react'
import { StarknetConfig as StarknetCoreConfig } from '@starknet-react/core'
import { sepolia, mainnet } from '@starknet-react/chains'

export function StarknetConfig({ children }: { children: ReactNode }) {
  const connectors = [
    // Argent X will be automatically detected
  ]

  return (
    <StarknetCoreConfig
      chains={[mainnet, sepolia]}
      provider={() => {
        // Provider configuration
        return null
      }}
      connectors={connectors}
      autoConnect
    >
      {children}
    </StarknetCoreConfig>
  )
}
