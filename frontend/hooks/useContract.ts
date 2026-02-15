'use client'

import { useCallback } from 'react'
import { useContract, useProvider } from '@starknet-react/core'
import { Contract } from 'starknet'

// Contract ABIs (simplified - in production, load from files)
const ARU_SN_ABI = [
  {
    type: 'function',
    name: 'get_ili',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'get_mint_rate',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'get_total_supply',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'balance_of',
    inputs: [{ name: 'account', type: 'core::starknet::contract_address::ContractAddress' }],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
]

const VAULT_ABI = [
  {
    type: 'function',
    name: 'get_nav',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'get_composition',
    inputs: [],
    outputs: [
      { type: 'core::felt252' },
      { type: 'core::felt252' },
      { type: 'core::felt252' },
      { type: 'core::felt252' },
    ],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'deposit',
    inputs: [
      { name: 'asset', type: 'core::felt252' },
      { name: 'amount', type: 'core::felt252' },
    ],
    outputs: [],
    state_mutability: 'external',
  },
]

const ORACLE_ABI = [
  {
    type: 'function',
    name: 'get_ili',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'get_components',
    inputs: [],
    outputs: [
      { type: 'core::felt252' },
      { type: 'core::felt252' },
      { type: 'core::felt252' },
    ],
    state_mutability: 'view',
  },
]

const GOV_ABI = [
  {
    type: 'function',
    name: 'get_total_markets',
    inputs: [],
    outputs: [{ type: 'core::felt252' }],
    state_mutability: 'view',
  },
  {
    type: 'function',
    name: 'get_votes',
    inputs: [{ name: 'market_id', type: 'core::felt252' }],
    outputs: [
      { type: 'core::felt252' },
      { type: 'core::felt252' },
    ],
    state_mutability: 'view',
  },
]

// Contract addresses (replace with deployed addresses)
const CONTRACT_ADDRESSES = {
  aruSn: '0x0000000000000000000000000000000000000000000000000000000000000000',
  vault: '0x0000000000000000000000000000000000000000000000000000000000000000',
  oracle: '0x0000000000000000000000000000000000000000000000000000000000000000',
  gov: '0x0000000000000000000000000000000000000000000000000000000000000000',
  core: '0x0000000000000000000000000000000000000000000000000000000000000000',
}

export function useARUToken() {
  const { contract } = useContract({
    abi: ARU_SN_ABI,
    address: CONTRACT_ADDRESS.aruSn,
  })

  const getILI = useCallback(async () => {
    if (!contract) return 0n
    try {
      const result = await contract.get_ili()
      return result as bigint
    } catch (error) {
      console.error('Error getting ILI:', error)
      return 0n
    }
  }, [contract])

  const getTotalSupply = useCallback(async () => {
    if (!contract) return 0n
    try {
      const result = await contract.get_total_supply()
      return result as bigint
    } catch (error) {
      console.error('Error getting total supply:', error)
      return 0n
    }
  }, [contract])

  const getBalanceOf = useCallback(async (address: string) => {
    if (!contract) return 0n
    try {
      const result = await contract.balance_of(address)
      return result as bigint
    } catch (error) {
      console.error('Error getting balance:', error)
      return 0n
    }
  }, [contract])

  return {
    contract,
    getILI,
    getTotalSupply,
    getBalanceOf,
  }
}

export function useVault() {
  const { contract } = useContract({
    abi: VAULT_ABI,
    address: CONTRACT_ADDRESSES.vault,
  })

  const getNAV = useCallback(async () => {
    if (!contract) return 0n
    try {
      const result = await contract.get_nav()
      return result as bigint
    } catch (error) {
      console.error('Error getting NAV:', error)
      return 0n
    }
  }, [contract])

  const getComposition = useCallback(async () => {
    if (!contract) return [0n, 0n, 0n, 0n]
    try {
      const result = await contract.get_composition()
      return result as [bigint, bigint, bigint, bigint]
    } catch (error) {
      console.error('Error getting composition:', error)
      return [0n, 0n, 0n, 0n]
    }
  }, [contract])

  return {
    contract,
    getNAV,
    getComposition,
  }
}

export function useOracle() {
  const { contract } = useContract({
    abi: ORACLE_ABI,
    address: CONTRACT_ADDRESSES.oracle,
  })

  const getILI = useCallback(async () => {
    if (!contract) return 0n
    try {
      const result = await contract.get_ili()
      return result as bigint
    } catch (error) {
      console.error('Error getting ILI:', error)
      return 0n
    }
  }, [contract])

  const getComponents = useCallback(async () => {
    if (!contract) return [0n, 0n, 0n]
    try {
      const result = await contract.get_components()
      return result as [bigint, bigint, bigint]
    } catch (error) {
      console.error('Error getting components:', error)
      return [0n, 0n, 0n]
    }
  }, [contract])

  return {
    contract,
    getILI,
    getComponents,
  }
}

export function useGov() {
  const { contract } = useContract({
    abi: GOV_ABI,
    address: CONTRACT_ADDRESSES.gov,
  })

  const getTotalMarkets = useCallback(async () => {
    if (!contract) return 0n
    try {
      const result = await contract.get_total_markets()
      return result as bigint
    } catch (error) {
      console.error('Error getting total markets:', error)
      return 0n
    }
  }, [contract])

  const getVotes = useCallback(async (marketId: bigint) => {
    if (!contract) return [0n, 0n]
    try {
      const result = await contract.get_votes(marketId)
      return result as [bigint, bigint]
    } catch (error) {
      console.error('Error getting votes:', error)
      return [0n, 0n]
    }
  }, [contract])

  return {
    contract,
    getTotalMarkets,
    getVotes,
  }
}
