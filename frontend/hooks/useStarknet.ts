'use client'

import { useMemo } from 'react'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useNetwork,
  useBalance,
} from '@starknet-react/core'

export function useStarknet() {
  const { address, isConnected, status } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { chain } = useNetwork()
  const { data: balance } = useBalance({
    address,
    watch: true,
  })

  const formatAddress = (addr: string | undefined) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const formatBalance = (balance: bigint | undefined) => {
    if (!balance) return '0'
    return (Number(balance) / 1e18).toFixed(4)
  }

  return {
    address,
    shortAddress: formatAddress(address),
    isConnected,
    status,
    balance: formatBalance(balance?.value),
    symbol: balance?.symbol || 'ETH',
    chain,
    connect,
    disconnect,
    connectors,
    isConnecting: isPending,
  }
}

export function useStarknetAccount() {
  const { address, isConnected } = useAccount()

  return {
    address,
    isConnected,
  }
}
