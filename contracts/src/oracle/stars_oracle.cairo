//! StarsOracle: ILI (Internet Liquidity Index) Aggregator
//! Aggregates liquidity data from DEXs, bridges, and yield protocols
//!
//! ILI = w1 × dex_liquidity + w2 × bridge_liquidity + w3 × yield_tvl

use starknet::ContractAddress;
use core::num::traits::Zero;

/// Oracle source identifiers
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum OracleSource {
    Pragma,
    Chainlink,
    Pyth,
    Redstone,
}

/// Data source types for ILI calculation
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum ILISource {
    Ekubo,
    MySwap,
    SithSwap,
    OrbiterBridge,
    OfficialBridge,
    NostraLending,
   zkLend,
}

#[starknet::interface]
trait IStarsOracle<TState> {
    /// Get current ILI value
    fn get_ili(self: @TState) -> u256;

    /// Get ILI timestamp
    fn get_ili_timestamp(self: @TState) -> u64;

    /// Update ILI with new values
    fn update_ili(
        ref self: TState,
        dex_liquidity: u256,
        bridge_liquidity: u256,
        yield_tvl: u256
    );

    /// Get individual components
    fn get_components(self: @TState) -> (u256, u256, u256);

    /// Set weights for ILI calculation (basis points, must sum to 10000)
    fn set_weights(ref self: TState, w1: u256, w2: u256, w3: u256);

    /// Get current weights
    fn get_weights(self: @TState) -> (u256, u256, u256);

    /// Fetch price from external oracle
    fn fetch_price(self: @TState, source: OracleSource, asset: ContractAddress) -> u256;

    /// Update oracle feeder address
    fn set_feeder(ref self: TState, feeder: ContractAddress);

    /// Get oracle feeder
    fn get_feeder(self: @TState) -> ContractAddress;

    /// Get data from specific source
    fn get_source_value(self: @TState, source: ILISource) -> u256;

    /// Update specific source value
    fn update_source_value(ref self: TState, source: ILISource, value: u256);

    /// Calculate ILI from components
    fn calculate_ili(self: @TState, dex: u256, bridge: u256, yield_val: u256) -> u256;
}

#[starknet::contract]
mod StarsOracle {
    use super::{OracleSource, ILISource};

    #[storage]
    struct Storage {
        ili_value: u256,
        ili_timestamp: u64,
        dex_liquidity: u256,
        bridge_liquidity: u256,
        yield_tvl: u256,
        weight_dex: u256,
        weight_bridge: u256,
        weight_yield: u256,
        feeder: ContractAddress,
        // Individual source values
        source_values: LegacyMap::<ILISource, u256>,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        ILIUpdated: ILIUpdated,
        WeightsUpdated: WeightsUpdated,
        FeederUpdated: FeederUpdated,
        SourceValueUpdated: SourceValueUpdated,
    }

    #[derive(Drop, starknet::Event)]
    struct ILIUpdated {
        old_value: u256,
        new_value: u256,
        dex_component: u256,
        bridge_component: u256,
        yield_component: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct WeightsUpdated {
        w1: u256,
        w2: u256,
        w3: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct FeederUpdated {
        old_feeder: ContractAddress,
        new_feeder: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct SourceValueUpdated {
        source: ILISource,
        old_value: u256,
        new_value: u256,
    }

    // Default weights (basis points: 10000 = 100%)
    // DEX: 50%, Bridge: 30%, Yield: 20%
    const DEFAULT_W1: u256 = 5000;
    const DEFAULT_W2: u256 = 3000;
    const DEFAULT_W3: u256 = 2000;

    #[constructor]
    fn constructor(ref self: ContractState, feeder: ContractAddress, initial_ili: u256) {
        self.ili_value.write(initial_ili);
        self.ili_timestamp.write(starknet::get_block_timestamp());
        self.dex_liquidity.write(0);
        self.bridge_liquidity.write(0);
        self.yield_tvl.write(0);
        self.weight_dex.write(DEFAULT_W1);
        self.weight_bridge.write(DEFAULT_W2);
        self.weight_yield.write(DEFAULT_W3);
        self.feeder.write(feeder);

        // Initialize source values
        self.source_values.write(ILISource::Ekubo, 0);
        self.source_values.write(ILISource::MySwap, 0);
        self.source_values.write(ILISource::SithSwap, 0);
        self.source_values.write(ILISource::OrbiterBridge, 0);
        self.source_values.write(ILISource::OfficialBridge, 0);
        self.source_values.write(ILISource::NostraLending, 0);
        self.source_values.write(ILISource::zkLend, 0);
    }

    #[external(v0)]
    impl StarsOracleImpl of super::IStarsOracle<ContractState> {
        fn get_ili(self: @ContractState) -> u256 {
            self.ili_value.read()
        }

        fn get_ili_timestamp(self: @ContractState) -> u64 {
            self.ili_timestamp.read()
        }

        fn update_ili(
            ref self: ContractState,
            dex_liquidity: u256,
            bridge_liquidity: u256,
            yield_tvl: u256
        ) {
            let caller = starknet::get_caller_address();
            assert(caller == self.feeder.read(), "Only authorized feeder");

            let old_ili = self.ili_value.read();

            // Store components
            self.dex_liquidity.write(dex_liquidity);
            self.bridge_liquidity.write(bridge_liquidity);
            self.yield_tvl.write(yield_tvl);

            // Calculate new ILI
            let new_ili = self.calculate_ili(dex_liquidity, bridge_liquidity, yield_tvl);

            self.ili_value.write(new_ili);
            self.ili_timestamp.write(starknet::get_block_timestamp());

            self.emit(Event::ILIUpdated(ILIUpdated {
                old_value: old_ili,
                new_value: new_ili,
                dex_component: dex_liquidity * self.weight_dex.read() / 10000,
                bridge_component: bridge_liquidity * self.weight_bridge.read() / 10000,
                yield_component: yield_tvl * self.weight_yield.read() / 10000,
            }));
        }

        fn get_components(self: @ContractState) -> (u256, u256, u256) {
            (
                self.dex_liquidity.read(),
                self.bridge_liquidity.read(),
                self.yield_tvl.read(),
            )
        }

        fn set_weights(ref self: ContractState, w1: u256, w2: u256, w3: u256) {
            let caller = starknet::get_caller_address();
            assert(caller == self.feeder.read(), "Only authorized feeder");

            // Validate weights sum to 100%
            assert(w1 + w2 + w3 == 10000, "Weights must sum to 10000");

            self.weight_dex.write(w1);
            self.weight_bridge.write(w2);
            self.weight_yield.write(w3);

            self.emit(Event::WeightsUpdated(WeightsUpdated { w1, w2, w3 }));
        }

        fn get_weights(self: @ContractState) -> (u256, u256, u256) {
            (
                self.weight_dex.read(),
                self.weight_bridge.read(),
                self.weight_yield.read(),
            )
        }

        fn fetch_price(
            self: @ContractState,
            source: OracleSource,
            asset: ContractAddress
        ) -> u256 {
            // In production, this would interface with actual oracle contracts
            // For now, return a mock price
            match source {
                OracleSource::Pragma => 1_000_000_000_000_000_000, // $1
                OracleSource::Chainlink => 1_000_000_000_000_000_000,
                OracleSource::Pyth => 1_000_000_000_000_000_000,
                OracleSource::Redstone => 1_000_000_000_000_000_000,
            }
        }

        fn set_feeder(ref self: ContractState, feeder: ContractAddress) {
            let caller = starknet::get_caller_address();
            let current_feeder = self.feeder.read();
            assert(caller == current_feeder, "Only current feeder can update");

            let old = self.feeder.read();
            self.feeder.write(feeder);

            self.emit(Event::FeederUpdated(FeederUpdated {
                old_feeder: old,
                new_feeder: feeder,
            }));
        }

        fn get_feeder(self: @ContractState) -> ContractAddress {
            self.feeder.read()
        }

        fn get_source_value(self: @ContractState, source: ILISource) -> u256 {
            self.source_values.read(source)
        }

        fn update_source_value(ref self: ContractState, source: ILISource, value: u256) {
            let caller = starknet::get_caller_address();
            assert(caller == self.feeder.read(), "Only authorized feeder");

            let old_value = self.source_values.read(source);
            self.source_values.write(source, value);

            self.emit(Event::SourceValueUpdated(SourceValueUpdated {
                source,
                old_value,
                new_value: value,
            }));
        }

        fn calculate_ili(
            self: @ContractState,
            dex: u256,
            bridge: u256,
            yield_val: u256
        ) -> u256 {
            let w1 = self.weight_dex.read();
            let w2 = self.weight_bridge.read();
            let w3 = self.weight_yield.read();

            // ILI = w1 × dex_liquidity + w2 × bridge_liquidity + w3 × yield_tvl
            let dex_component = dex * w1 / 10000;
            let bridge_component = bridge * w2 / 10000;
            let yield_component = yield_val * w3 / 10000;

            dex_component + bridge_component + yield_component
        }
    }

    /// Additional view functions
    #[external(v0)]
    impl StarsOracleViews of super::IStarsOracleViews<ContractState> {
        fn get_dex_liquidity(self: @ContractState) -> u256 {
            self.dex_liquidity.read()
        }

        fn get_bridge_liquidity(self: @ContractState) -> u256 {
            self.bridge_liquidity.read()
        }

        fn get_yield_tvl(self: @ContractState) -> u256 {
            self.yield_tvl.read()
        }
    }
}
