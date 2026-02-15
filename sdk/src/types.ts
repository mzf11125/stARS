/**
 * STARS Protocol SDK - Type Definitions
 *
 * Types for interacting with the STARS reserve system
 */

/**
 * Asset types supported by the vault
 */
export enum Asset {
  ETH = 0,
  USDC = 1,
  USDT = 2,
  STRK = 3,
}

/**
 * Policy actions that can be executed
 */
export enum PolicyAction {
  None = 0,
  Mint = 1,
  Burn = 2,
  AdjustWeights = 3,
  PauseMinting = 4,
  ResumeMinting = 5,
}

/**
 * Market outcome for futarchy
 */
export enum Outcome {
  Pending = 0,
  Yes = 1,
  No = 2,
  Invalid = 3,
}

/**
 * Market status
 */
export enum MarketStatus {
  Active = 0,
  Closed = 1,
  Resolved = 2,
  Cancelled = 3,
}

/**
 * Epoch status
 */
export enum EpochStatus {
  Active = 0,
  Ended = 1,
  Emergency = 2,
}

/**
 * ILI (Internet Liquidity Index) components
 */
export interface ILIComponents {
  dexLiquidity: bigint
  bridgeLiquidity: bigint
  yieldTVL: bigint
}

/**
 * Vault composition
 */
export interface VaultComposition {
  eth: bigint
  usdc: bigint
  usdt: bigint
  strk: bigint
}

/**
 * Reserve asset info
 */
export interface AssetInfo {
  asset: Asset
  balance: bigint
  price: bigint // USD with 18 decimals
  value: bigint // USD with 18 decimals
}

/**
 * Market data
 */
export interface Market {
  id: bigint
  creator: string
  question: string
  description: string
  createdAt: number
  resolutionTime: number
  status: MarketStatus
  outcome: Outcome
  yesVotes: bigint
  noVotes: bigint
  totalBond: bigint
}

/**
 * User position in a market
 */
export interface UserPosition {
  yesAmount: bigint
  noAmount: bigint
  claimed: boolean
}

/**
 * Policy execution result
 */
export interface PolicyResult {
  action: PolicyAction
  epoch: bigint
  iliValue: bigint
  amount?: bigint
  timestamp: number
}

/**
 * ILI data with weights
 */
export interface ILIWithWeights {
  ili: bigint
  timestamp: number
  weights: {
    dex: number // basis points
    bridge: number
    yield: number
  }
  components: ILIComponents
}

/**
 * Epoch info
 */
export interface Epoch {
  number: bigint
  start: number
  duration: number
  status: EpochStatus
  policyAction?: PolicyAction
}

/**
 * STARS system configuration
 */
export interface StarsConfig {
  chainId: string
  rpcUrl: string
  contracts: {
    aruToken: string
    vault: string
    oracle: string
    core: string
    gov: string
  }
}

/**
 * Transaction options
 */
export interface TxOptions {
  maxFee?: bigint
  nonce?: bigint
}

/**
 * Agent session key info
 */
export interface SessionKey {
  publicKey: string
  expiresAt: number
  permissions: string[]
}

/**
 * Mint parameters
 */
export interface MintParams {
  to: string
  ili: bigint
}

/**
 * Deposit parameters
 */
export interface DepositParams {
  asset: Asset
  amount: bigint
}

/**
 * Vote parameters
 */
export interface VoteParams {
  marketId: bigint
  support: boolean
  amount: bigint
}

/**
 * Market creation parameters
 */
export interface CreateMarketParams {
  question: string
  description: string
  resolutionTime: number
  bond: bigint
}
