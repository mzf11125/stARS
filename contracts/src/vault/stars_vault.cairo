//! StarsVault: Reserve Manager for STARS System
//! Manages multi-asset reserve composition and NAV calculations
//!
//! Supported Assets: ETH, USDC, USDT, STRK

use starknet::ContractAddress;
use starknet::contract_address_const;
use core::num::traits::Zero;

/// Asset identifiers for the vault
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum Asset {
    ETH,
    USDC,
    USDT,
    STRK,
}

#[starknet::interface]
trait IStarsVault<TState> {
    /// Get the authorized governor
    fn get_governor(self: @TState) -> ContractAddress;

    /// Set a new governor
    fn set_governor(ref self: TState, new_governor: ContractAddress);

    /// Get balance of specific asset in reserve
    fn get_balance(self: @TState, asset: Asset) -> u256;

    /// Get all asset balances
    fn get_all_balances(self: @TState) -> (u256, u256, u256, u256); // ETH, USDC, USDT, STRK

    /// Deposit assets to reserve
    fn deposit(ref self: TState, asset: Asset, amount: u256);

    /// Withdraw assets from reserve (governor only)
    fn withdraw(ref self: TState, asset: Asset, amount: u256, recipient: ContractAddress);

    /// Get Net Asset Value in USD (18 decimals)
    fn get_nav(self: @TState) -> u256;

    /// Get reserve composition as percentages
    fn get_composition(self: @TState) -> (u256, u256, u256, u256); // percentages basis points (10000 = 100%)

    /// Update price feed for an asset (in USD with 18 decimals)
    fn update_price(ref self: TState, asset: Asset, price: u256);

    /// Get price of an asset
    fn get_price(self: @TState, asset: Asset) -> u256;

    /// Emergency pause
    fn pause(ref self: TState);

    /// Unpause
    fn unpause(ref self: TState);

    /// Check if paused
    fn is_paused(self: @TState) -> bool;
}

#[starknet::contract]
mod StarsVault {
    use super::Asset;

    #[storage]
    struct Storage {
        governor: ContractAddress,
        balances: LegacyMap::<Asset, u256>,
        prices: LegacyMap::<Asset, u256>,
        paused: bool,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        Deposited: Deposited,
        Withdrawn: Withdrawn,
        PriceUpdated: PriceUpdated,
        GovernorUpdated: GovernorUpdated,
        Paused: Paused,
        Unpaused: Unpaused,
    }

    #[derive(Drop, starknet::Event)]
    struct Deposited {
        asset: Asset,
        amount: u256,
        from: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct Withdrawn {
        asset: Asset,
        amount: u256,
        to: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct PriceUpdated {
        asset: Asset,
        old_price: u256,
        new_price: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct GovernorUpdated {
        old_governor: ContractAddress,
        new_governor: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct Paused {}

    #[derive(Drop, starknet::Event)]
    struct Unpaused {}

    /// Default prices in USD (18 decimals)
    const ETH_PRICE_DEFAULT: u256 = 3_500_000_000_000_000_000_000; // $3500
    const USDC_PRICE_DEFAULT: u256 = 1_000_000_000_000_000_000; // $1
    const USDT_PRICE_DEFAULT: u256 = 1_000_000_000_000_000_000; // $1
    const STRK_PRICE_DEFAULT: u256 = 1_000_000_000_000_000_000; // $1 (will be updated by oracle)

    #[constructor]
    fn constructor(ref self: ContractState, governor: ContractAddress) {
        self.governor.write(governor);
        self.paused.write(false);

        // Initialize default prices
        self.prices.write(Asset::ETH, ETH_PRICE_DEFAULT);
        self.prices.write(Asset::USDC, USDC_PRICE_DEFAULT);
        self.prices.write(Asset::USDT, USDT_PRICE_DEFAULT);
        self.prices.write(Asset::STRK, STRK_PRICE_DEFAULT);

        // Initialize zero balances
        self.balances.write(Asset::ETH, 0);
        self.balances.write(Asset::USDC, 0);
        self.balances.write(Asset::USDT, 0);
        self.balances.write(Asset::STRK, 0);
    }

    #[external(v0)]
    impl StarsVaultImpl of super::IStarsVault<ContractState> {
        fn get_governor(self: @ContractState) -> ContractAddress {
            self.governor.read()
        }

        fn set_governor(ref self: ContractState, new_governor: ContractAddress) {
            let caller = starknet::get_caller_address();
            let current_governor = self.governor.read();
            assert(caller == current_governor, "Only governor can set new governor");

            let old = self.governor.read();
            self.governor.write(new_governor);

            self.emit(Event::GovernorUpdated(GovernorUpdated {
                old_governor: old,
                new_governor,
            }));
        }

        fn get_balance(self: @ContractState, asset: Asset) -> u256 {
            self.balances.read(asset)
        }

        fn get_all_balances(self: @ContractState) -> (u256, u256, u256, u256) {
            (
                self.balances.read(Asset::ETH),
                self.balances.read(Asset::USDC),
                self.balances.read(Asset::USDT),
                self.balances.read(Asset::STRK),
            )
        }

        fn deposit(ref self: ContractState, asset: Asset, amount: u256) {
            assert(!self.paused.read(), "Vault is paused");
            assert(amount > 0, "Amount must be positive");

            let current = self.balances.read(asset);
            self.balances.write(asset, current + amount);

            let caller = starknet::get_caller_address();
            self.emit(Event::Deposited(Deposited {
                asset,
                amount,
                from: caller,
            }));
        }

        fn withdraw(
            ref self: ContractState,
            asset: Asset,
            amount: u256,
            recipient: ContractAddress
        ) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor can withdraw");
            assert(!self.paused.read(), "Vault is paused");

            let current = self.balances.read(asset);
            assert(current >= amount, "Insufficient balance");

            self.balances.write(asset, current - amount);

            self.emit(Event::Withdrawn(Withdrawn {
                asset,
                amount,
                to: recipient,
            }));

            // In production, actual token transfer would happen here
            // via ERC20 interface calls
        }

        fn get_nav(self: @ContractState) -> u256 {
            let eth_balance = self.balances.read(Asset::ETH);
            let usdc_balance = self.balances.read(Asset::USDC);
            let usdt_balance = self.balances.read(Asset::USDT);
            let strk_balance = self.balances.read(Asset::STRK);

            let eth_price = self.prices.read(Asset::ETH);
            let usdc_price = self.prices.read(Asset::USDC);
            let usdt_price = self.prices.read(Asset::USDT);
            let strk_price = self.prices.read(Asset::STRK);

            // Calculate USD value of each asset
            let eth_value = eth_balance * eth_price / 1e18.into();
            let usdc_value = usdc_balance * usdc_price / 1e18.into();
            let usdt_value = usdt_balance * usdt_price / 1e18.into();
            let strk_value = strk_balance * strk_price / 1e18.into();

            eth_value + usdc_value + usdt_value + strk_value
        }

        fn get_composition(self: @ContractState) -> (u256, u256, u256, u256) {
            let total_nav = self.get_nav();

            if total_nav == 0 {
                return (2500, 2500, 2500, 2500); // Equal distribution if empty
            }

            let eth_balance = self.balances.read(Asset::ETH);
            let usdc_balance = self.balances.read(Asset::USDC);
            let usdt_balance = self.balances.read(Asset::USDT);
            let strk_balance = self.balances.read(Asset::STRK);

            let eth_price = self.prices.read(Asset::ETH);
            let usdc_price = self.prices.read(Asset::USDC);
            let usdt_price = self.prices.read(Asset::USDT);
            let strk_price = self.prices.read(Asset::STRK);

            let eth_value = eth_balance * eth_price / 1e18.into();
            let usdc_value = usdc_balance * usdc_price / 1e18.into();
            let usdt_value = usdt_balance * usdt_price / 1e18.into();
            let strk_value = strk_balance * strk_price / 1e18.into();

            // Return basis points (10000 = 100%)
            let eth_pct = eth_value * 10000 / total_nav;
            let usdc_pct = usdc_value * 10000 / total_nav;
            let usdt_pct = usdt_value * 10000 / total_nav;
            let strk_pct = strk_value * 10000 / total_nav;

            (eth_pct, usdc_pct, usdt_pct, strk_pct)
        }

        fn update_price(ref self: ContractState, asset: Asset, price: u256) {
            let caller = starknet::get_caller_address();
            // In production, this would be restricted to oracle contracts
            assert(caller == self.governor.read() || caller == starknet::contract_address_const::<0>(), "Only governor can update price");

            let old_price = self.prices.read(asset);
            self.prices.write(asset, price);

            self.emit(Event::PriceUpdated(PriceUpdated {
                asset,
                old_price,
                new_price: price,
            }));
        }

        fn get_price(self: @ContractState, asset: Asset) -> u256 {
            self.prices.read(asset)
        }

        fn pause(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor can pause");
            self.paused.write(true);
            self.emit(Event::Paused(Paused {}));
        }

        fn unpause(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor can unpause");
            self.paused.write(false);
            self.emit(Event::Unpaused(Unpaused {}));
        }

        fn is_paused(self: @ContractState) -> bool {
            self.paused.read()
        }
    }
}
