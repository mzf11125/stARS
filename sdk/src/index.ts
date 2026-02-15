/**
 * STARS Protocol SDK
 *
 * The Reserve Layer for Autonomous Economies
 *
 * @example
 * ```typescript
 * import { createStarsClient } from '@stars/sdk'
 *
 * const client = createStarsClient({
 *   chainId: '0x534e5f4d41494e4e4554',
 *   rpcUrl: 'https://starknet-mainnet.public.blastapi.io/rpc/v0_7',
 *   contracts: {
 *     aruToken: '0x...',
 *     vault: '0x...',
 *     oracle: '0x...',
 *     core: '0x...',
 *     gov: '0x...',
 *   },
 * })
 *
 * const ili = await client.getILI()
 * console.log('Current ILI:', ili.ili)
 * ```
 */

// Re-export main client
export { StarsClient, createStarsClient } from './StarsClient.js'

// Re-export all types
export type {
  Asset,
  PolicyAction,
  Outcome,
  MarketStatus,
  EpochStatus,
  ILIComponents,
  VaultComposition,
  AssetInfo,
  Market,
  UserPosition,
  PolicyResult,
  ILIWithWeights,
  Epoch,
  StarsConfig,
  TxOptions,
  SessionKey,
  MintParams,
  DepositParams,
  VoteParams,
  CreateMarketParams,
} from './types.js'

// Re-export enums
export {
  Asset,
  PolicyAction,
  Outcome,
  MarketStatus,
  EpochStatus,
} from './types.js'
