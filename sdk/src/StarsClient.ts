/**
 * STARS Protocol SDK - Main Client
 *
 * Provides an easy-to-use interface for AI agents to interact
 * with the STARS reserve system on Starknet.
 */

import type {
  StarsConfig,
  ILIComponents,
  VaultComposition,
  Market,
  UserPosition,
  PolicyAction,
  Epoch,
  Asset,
  Outcome,
  TxOptions,
  MintParams,
  DepositParams,
  VoteParams,
  CreateMarketParams,
  ILIWithWeights,
} from './types.js'
import { Contract, Account, Provider, CallData, uint256 } from 'starknet'

export class StarsClient {
  private config: StarsConfig
  private provider: Provider
  private contracts: Map<string, Contract>

  /**
   * Create a new STARS client
   * @param config - STARS system configuration
   */
  constructor(config: StarsConfig) {
    this.config = config
    this.provider = new Provider({ rpc: { nodeUrl: config.rpcUrl } })
    this.contracts = new Map()

    // Initialize contract instances
    this.initContracts()
  }

  private initContracts() {
    const { aruToken, vault, oracle, core, gov } = this.config.contracts

    // ARU-SN Token
    this.contracts.set('aruToken', new Contract(ARU_TOKEN_ABI, aruToken, this.provider))
    // Vault
    this.contracts.set('vault', new Contract(VAULT_ABI, vault, this.provider))
    // Oracle
    this.contracts.set('oracle', new Contract(ORACLE_ABI, oracle, this.provider))
    // Core
    this.contracts.set('core', new Contract(CORE_ABI, core, this.provider))
    // Gov
    this.contracts.set('gov', new Contract(GOV_ABI, gov, this.provider))
  }

  // ==================== ILI Queries ====================

  /**
   * Get the current ILI (Internet Liquidity Index)
   */
  async getILI(): Promise<ILIWithWeights> {
    const oracle = this.contracts.get('oracle')!

    const [ili, timestamp, weights, components] = await Promise.all([
      oracle.get_ili(),
      oracle.get_ili_timestamp(),
      oracle.get_weights(),
      oracle.get_components(),
    ])

    return {
      ili: ili as bigint,
      timestamp: Number(timestamp),
      weights: {
        dex: Number(weights[0]),
        bridge: Number(weights[1]),
        yield: Number(weights[2]),
      },
      components: {
        dexLiquidity: components[0] as bigint,
        bridgeLiquidity: components[1] as bigint,
        yieldTVL: components[2] as bigint,
      },
    }
  }

  /**
   * Get ILI components individually
   */
  async getILIComponents(): Promise<ILIComponents> {
    const oracle = this.contracts.get('oracle')!
    const components = await oracle.get_components()

    return {
      dexLiquidity: components[0] as bigint,
      bridgeLiquidity: components[1] as bigint,
      yieldTVL: components[2] as bigint,
    }
  }

  // ==================== Token Queries ====================

  /**
   * Get ARU-SN total supply
   */
  async getTotalSupply(): Promise<bigint> {
    const token = this.contracts.get('aruToken')!
    const supply = await token.get_total_supply()
    return supply as bigint
  }

  /**
   * Get ARU-SN balance of an address
   */
  async getBalance(address: string): Promise<bigint> {
    const token = this.contracts.get('aruToken')!
    const balance = await token.balance_of(address)
    return balance as bigint
  }

  /**
   * Get current ILI from token contract
   */
  async getTokenILI(): Promise<bigint> {
    const token = this.contracts.get('aruToken')!
    const ili = await token.get_ili()
    return ili as bigint
  }

  /**
   * Calculate mint amount from ILI
   */
  async calculateMint(ili: bigint): Promise<bigint> {
    const token = this.contracts.get('aruToken')!
    const amount = await token.calculate_mint(ili)
    return amount as bigint
  }

  // ==================== Vault Queries ====================

  /**
   * Get Net Asset Value of the reserve
   */
  async getNAV(): Promise<bigint> {
    const vault = this.contracts.get('vault')!
    const nav = await vault.get_nav()
    return nav as bigint
  }

  /**
   * Get vault composition (percentages)
   */
  async getComposition(): Promise<[bigint, bigint, bigint, bigint]> {
    const vault = this.contracts.get('vault')!
    const composition = await vault.get_composition()
    return composition as [bigint, bigint, bigint, bigint]
  }

  /**
   * Get all vault balances
   */
  async getAllBalances(): Promise<VaultComposition> {
    const vault = this.contracts.get('vault')!
    const balances = await vault.get_all_balances()

    return {
      eth: balances[0] as bigint,
      usdc: balances[1] as bigint,
      usdt: balances[2] as bigint,
      strk: balances[3] as bigint,
    }
  }

  /**
   * Get balance of specific asset
   */
  async getAssetBalance(asset: Asset): Promise<bigint> {
    const vault = this.contracts.get('vault')!
    const balance = await vault.get_balance(asset)
    return balance as bigint
  }

  /**
   * Get price of an asset in USD (18 decimals)
   */
  async getAssetPrice(asset: Asset): Promise<bigint> {
    const vault = this.contracts.get('vault')!
    const price = await vault.get_price(asset)
    return price as bigint
  }

  // ==================== Governance Queries ====================

  /**
   * Get total number of markets
   */
  async getTotalMarkets(): Promise<bigint> {
    const gov = this.contracts.get('gov')!
    const total = await gov.get_total_markets()
    return total as bigint
  }

  /**
   * Get market details
   */
  async getMarket(marketId: bigint): Promise<Market> {
    const gov = this.contracts.get('gov')!
    const market = await gov.get_market(marketId)

    return {
      id: marketId,
      creator: market.creator as string,
      question: market.question as string,
      description: market.description as string,
      createdAt: Number(market.created_at),
      resolutionTime: Number(market.resolution_time),
      status: market.status as unknown as MarketStatus,
      outcome: market.outcome as unknown as Outcome,
      yesVotes: market.yes_votes as bigint,
      noVotes: market.no_votes as bigint,
      totalBond: market.total_bond as bigint,
    }
  }

  /**
   * Get vote counts for a market
   */
  async getVotes(marketId: bigint): Promise<[bigint, bigint]> {
    const gov = this.contracts.get('gov')!
    const votes = await gov.get_votes(marketId)
    return [votes[0] as bigint, votes[1] as bigint]
  }

  /**
   * Get user's position in a market
   */
  async getUserPosition(marketId: bigint, user: string): Promise<UserPosition> {
    const gov = this.contracts.get('gov')!
    const position = await gov.get_user_position(marketId, user)

    return {
      yesAmount: position[0] as bigint,
      noAmount: position[1] as bigint,
      claimed: false, // Would need separate call
    }
  }

  // ==================== Core Queries ====================

  /**
   * Get current epoch info
   */
  async getCurrentEpoch(): Promise<bigint> {
    const core = this.contracts.get('core')!
    const epoch = await core.get_current_epoch()
    return epoch as bigint
  }

  /**
   * Get epoch duration
   */
  async getEpochDuration(): Promise<number> {
    const core = this.contracts.get('core')!
    const duration = await core.get_epoch_duration()
    return Number(duration)
  }

  /**
   * Get epoch status
   */
  async getEpochStatus(): Promise<EpochStatus> {
    const core = this.contracts.get('core')!
    const status = await core.get_epoch_status()
    return status as unknown as EpochStatus
  }

  /**
   * Check if current epoch is complete
   */
  async isEpochComplete(): Promise<boolean> {
    const core = this.contracts.get('core')!
    const complete = await core.is_epoch_complete()
    return complete as boolean
  }

  /**
   * Get recommended policy action
   */
  async getRecommendedPolicy(): Promise<PolicyAction> {
    const core = this.contracts.get('core')!
    const action = await core.get_recommended_policy()
    return action as unknown as PolicyAction
  }

  // ==================== Write Operations (require account) ====================

  /**
   * Mint ARU-SN tokens (requires authorized account)
   */
  async mint(account: Account, params: MintParams, options?: TxOptions): Promise<string> {
    const token = this.contracts.get('aruToken')!
    token.connect(account)

    const tx = await token.mint(params.to, params.ili, {
      maxFee: options?.maxFee,
    })

    return tx.transaction_hash
  }

  /**
   * Burn ARU-SN tokens
   */
  async burn(account: Account, amount: bigint, options?: TxOptions): Promise<string> {
    const token = this.contracts.get('aruToken')!
    token.connect(account)

    const tx = await token.burn(amount, {
      maxFee: options?.maxFee,
    })

    return tx.transaction_hash
  }

  /**
   * Deposit assets to vault
   */
  async deposit(account: Account, params: DepositParams, options?: TxOptions): Promise<string> {
    const vault = this.contracts.get('vault')!
    vault.connect(account)

    const tx = await vault.deposit(params.asset, params.amount, {
      maxFee: options?.maxFee,
    })

    return tx.transaction_hash
  }

  /**
   * Vote on a futarchy market
   */
  async vote(account: Account, params: VoteParams, options?: TxOptions): Promise<string> {
    const gov = this.contracts.get('gov')!
    gov.connect(account)

    const tx = await gov.vote(params.marketId, params.support, params.amount, {
      maxFee: options?.maxFee,
    })

    return tx.transaction_hash
  }

  /**
   * Create a new prediction market
   */
  async createMarket(account: Account, params: CreateMarketParams, options?: TxOptions): Promise<bigint> {
    const gov = this.contracts.get('gov')!
    gov.connect(account)

    const tx = await gov.create_market(
      params.question,
      params.description,
      params.resolutionTime,
      params.bond,
      {
        maxFee: options?.maxFee,
      }
    )

    return BigInt(tx.transaction_hash)
  }

  // ==================== Utility Methods ====================

  /**
   * Get a contract instance directly for advanced usage
   */
  getContract(name: keyof StarsConfig['contracts']): Contract | undefined {
    return this.contracts.get(name)
  }

  /**
   * Get the provider
   */
  getProvider(): Provider {
    return this.provider
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<StarsConfig>) {
    this.config = { ...this.config, ...config }
    if (config.rpcUrl) {
      this.provider = new Provider({ rpc: { nodeUrl: config.rpcUrl } })
    }
    if (config.contracts) {
      this.config.contracts = { ...this.config.contracts, ...config.contracts }
      this.initContracts()
    }
  }
}

// ABI definitions (simplified for type safety)
const ARU_TOKEN_ABI = [
  { type: 'function', name: 'get_ili', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_total_supply', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'balance_of', inputs: [{ name: 'account', type: 'core::starknet::contract_address::ContractAddress' }], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'calculate_mint', inputs: [{ name: 'ili', type: 'core::felt252' }], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'mint', inputs: [{ name: 'to', type: 'core::starknet::contract_address::ContractAddress' }, { name: 'ili', type: 'core::felt252' }], outputs: [], state_mutability: 'external' },
  { type: 'function', name: 'burn', inputs: [{ name: 'amount', type: 'core::felt252' }], outputs: [], state_mutability: 'external' },
]

const VAULT_ABI = [
  { type: 'function', name: 'get_nav', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_composition', inputs: [], outputs: [{ type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_all_balances', inputs: [], outputs: [{ type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_balance', inputs: [{ name: 'asset', type: 'core::felt252' }], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_price', inputs: [{ name: 'asset', type: 'core::felt252' }], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'deposit', inputs: [{ name: 'asset', type: 'core::felt252' }, { name: 'amount', type: 'core::felt252' }], outputs: [], state_mutability: 'external' },
]

const ORACLE_ABI = [
  { type: 'function', name: 'get_ili', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_ili_timestamp', inputs: [], outputs: [{ type: 'core::u64' }], state_mutability: 'view' },
  { type: 'function', name: 'get_weights', inputs: [], outputs: [{ type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_components', inputs: [], outputs: [{ type: 'core::felt252' }, { type: 'core::felt252' }, { type: 'core::felt252' }], state_mutability: 'view' },
]

const CORE_ABI = [
  { type: 'function', name: 'get_current_epoch', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_epoch_duration', inputs: [], outputs: [{ type: 'core::u64' }], state_mutability: 'view' },
  { type: 'function', name: 'get_epoch_status', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'is_epoch_complete', inputs: [], outputs: [{ type: 'core::bool' }], state_mutability: 'view' },
  { type: 'function', name: 'get_recommended_policy', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
]

const GOV_ABI = [
  { type: 'function', name: 'get_total_markets', inputs: [], outputs: [{ type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_market', inputs: [{ name: 'market_id', type: 'core::felt252' }], outputs: [{ type: 'Market' }], state_mutability: 'view' },
  { type: 'function', name: 'get_votes', inputs: [{ name: 'market_id', type: 'core::felt252' }], outputs: [{ type: 'core::felt252' }, { type: 'core::felt252' }], state_mutability: 'view' },
  { type: 'function', name: 'get_user_position', inputs: [{ name: 'market_id', type: 'core::felt252' }, { name: 'user', type: 'core::starknet::contract_address::ContractAddress' }], outputs: [{ type: 'UserPosition' }], state_mutability: 'view' },
  { type: 'function', name: 'vote', inputs: [{ name: 'market_id', type: 'core::felt252' }, { name: 'support', type: 'core::bool' }, { name: 'amount', type: 'core::felt252' }], outputs: [], state_mutability: 'external' },
  { type: 'function', name: 'create_market', inputs: [{ name: 'question', type: 'core::byte_array::ByteArray' }, { name: 'description', type: 'core::byte_array::ByteArray' }, { name: 'resolution_time', type: 'core::u64' }, { name: 'aru_bond', type: 'core::felt252' }], outputs: [{ type: 'core::felt252' }], state_mutability: 'external' },
]

// Export factory function
export function createStarsClient(config: StarsConfig): StarsClient {
  return new StarsClient(config)
}
