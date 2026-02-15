//! STARS System - Shared Interfaces
//! Common interfaces used across all STARS modules

use starknet::ContractAddress;

/// IStarsCore: Policy Engine Interface
#[starknet::interface]
trait IStarsCoreTrait<TState> {
    fn get_current_epoch(self: @TState) -> u256;
    fn get_epoch_start(self: @TState) -> u64;
    fn get_epoch_duration(self: @TState) -> u64;
    fn get_epoch_status(self: @TState) -> u256; // EpochStatus as u256
    fn start_epoch(ref self: TState);
    fn execute_policy(ref self: TState);
    fn get_governor(self: @TState) -> ContractAddress;
}

/// IStarsVault: Reserve Manager Interface
#[starknet::interface]
trait IStarsVaultTrait<TState> {
    fn get_governor(self: @TState) -> ContractAddress;
    fn get_nav(self: @TState) -> u256;
    fn get_composition(self: @TState) -> (u256, u256, u256, u256);
    fn get_balance(self: @TState, asset: u256) -> u256; // Asset as u256
    fn get_all_balances(self: @TState) -> (u256, u256, u256, u256);
}

/// IStarsOracle: ILI Aggregator Interface
#[starknet::interface]
trait IStarsOracleTrait<TState> {
    fn get_ili(self: @TState) -> u256;
    fn get_ili_timestamp(self: @TState) -> u64;
    fn get_components(self: @TState) -> (u256, u256, u256);
    fn get_weights(self: @TState) -> (u256, u256, u256);
    fn get_feeder(self: @TState) -> ContractAddress;
}

/// IARUSN: ARU-SN Token Interface
#[starknet::interface]
trait IARUSNTrait<TState> {
    fn get_ili(self: @TState) -> u256;
    fn get_mint_rate(self: @TState) -> u256;
    fn get_max_epoch_mint(self: @TState) -> u256;
    fn get_minter(self: @TState) -> ContractAddress;
    fn get_epoch_minted(self: @TState) -> u256;
    fn get_total_supply(self: @TState) -> u256;
}

/// IStarsGov: Governance Interface
#[starknet::interface]
trait IStarsGovTrait<TState> {
    fn get_total_markets(self: @TState) -> u256;
    fn get_market(self: @TState, market_id: u256) -> (u256, ContractAddress, u64, u64, u256, u256, u256);
    fn get_votes(self: @TState, market_id: u256) -> (u256, u256);
    fn get_aru_token(self: @TState) -> ContractAddress;
    fn get_governor(self: @TState) -> ContractAddress;
}

/// System-wide events for indexers
#[starknet::interface]
trait IStarsEvents<TState> {
    #[event]
    fn EpochStarted(epoch: u256, timestamp: u64);

    #[event]
    fn ILIUpdated(old_value: u256, new_value: u256);

    #[event]
    fn Minted(to: ContractAddress, amount: u256, ili_used: u256);

    #[event]
    fn Deposited(asset: u256, amount: u256, from: ContractAddress);

    #[event]
    fn MarketCreated(market_id: u256, creator: ContractAddress, question: ByteArray);
}

/// Asset type for vault
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum Asset {
    ETH,
    USDC,
    USDT,
    STRK,
}

/// Policy action types
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum PolicyAction {
    None,
    Mint,
    Burn,
    AdjustWeights,
    PauseMinting,
    ResumeMinting,
}
