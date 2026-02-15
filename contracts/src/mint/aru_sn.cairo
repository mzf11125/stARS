//! ARU-SN: Agentic Reserve Unit - Starknet
//! The native token of the STARS reserve system
//!
//! Features:
//! - ILI-based minting mechanism
//! - Configurable mint rate
//! - Supply caps with epoch-based growth limits
//! - Burn capability for deflationary pressure

use starknet::ContractAddress;
use starknet::contract_address_const;
use openzeppelin::token::erc20::{
    ERC20Component,
    ERC20MetadataComponent,
};

/// ILI-SN: Internet Liquidity Index for Starknet
/// Used to calculate mint amounts based on ecosystem liquidity
const ILI_DECIMALS: u256 = 1_000_000_000_000_000_000; // 1e18

/// Mint rate multiplier: amount of ARU-SN per ILI unit
const MINT_RATE: u256 = 1_000_000_000_000_000; // 0.001 per ILI unit

/// Maximum supply cap
const MAX_SUPPLY: u256 = 100_000_000_000_000_000_000_000_000; // 100M ARU-SN

/// Maximum growth per epoch (2% of current supply)
const MAX_EPOCH_Growth_RATE: u256 = 2_000_000_000_000_000_00; // 2%

/// Initial supply at deployment
const INITIAL_SUPPLY: u256 = 10_000_000_000_000_000_000_000_000; // 10M ARU-SN

#[starknet::interface]
trait IARUSN<TState> {
    /// Get the current ILI-SN value
    fn get_ili(self: @TState) -> u256;

    /// Get the current mint rate
    fn get_mint_rate(self: @TState) -> u256;

    /// Get the maximum epoch growth (2% of current supply)
    fn get_max_epoch_mint(self: @TState) -> u256;

    /// Mint ARU-SN based on ILI value
    /// Only callable by authorized minter (StarsCore)
    fn mint(ref self: TState, to: ContractAddress, ili: u256);

    /// Burn ARU-SN tokens
    fn burn(ref self: TState, amount: u256);

    /// Calculate mint amount from ILI
    fn calculate_mint(self: @TState, ili: u256) -> u256;

    /// Set authorized minter
    fn set_minter(ref self: TState, minter: ContractAddress);

    /// Get authorized minter
    fn get_minter(self: @TState) -> ContractAddress;

    /// Get current epoch minted amount
    fn get_epoch_minted(self: @TState) -> u256;

    /// Reset epoch minted amount (called on new epoch)
    fn reset_epoch_minted(ref self: TState);
}

#[starknet::contract]
mod ARUSN {
    use super::*;

    component(
        path token,
        storage::Token,
        event::EmptyEvent,
    ) ERC20Component;
    component(
        path metadata,
        storage::Metadata,
        event::EmptyEvent,
    ) ERC20MetadataComponent;

    #[storage]
    struct Storage {
        #[substorage(v0)]
        token: Token::Storage,
        #[substorage(v0)]
        metadata: Metadata::Storage,
        ili_value: u256,
        minter: ContractAddress,
        epoch_minted: u256,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        ILIUpdated: ILIUpdated,
        MinterUpdated: MinterUpdated,
        Minted: Minted,
        Burned: Burned,
        EpochReset: EpochReset,
    }

    #[derive(Drop, starknet::Event)]
    struct ILIUpdated {
        old_value: u256,
        new_value: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct MinterUpdated {
        old_minter: ContractAddress,
        new_minter: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct Minted {
        to: ContractAddress,
        amount: u256,
        ili_used: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct Burned {
        from: ContractAddress,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct EpochReset {
        previous_minted: u256,
    }

    /// Constructor initializes the token with initial supply
    #[constructor]
    fn constructor(
        ref self: ContractState,
        recipient: ContractAddress,
        initial_ili: u256,
    ) {
        let mut metadata = self.metadatainitializer();
        metadata initializer_name("Agentic Reserve Unit - Starknet");
        metadata initializer_symbol("ARU-SN");
        metadata initializer_decimals(18);

        let mut token = self.tokeninitializer();
        token initializer_erc20();
        token.mint(recipient, INITIAL_SUPPLY);

        self.ili_value.write(initial_ili);
        self.minter.write(recipient); // Initially deployer is minter
        self.epoch_minted.write(0);

        self
            .emit(Event::ILIUpdated(ILIUpdated {
                old_value: 0,
                new_value: initial_ili,
            }));
    }

    /// External interface implementation
    #[external(v0)]
    impl ARUSNImpl of super::IARUSN<ContractState> {
        fn get_ili(self: @ContractState) -> u256 {
            self.ili_value.read()
        }

        fn get_mint_rate(self: @ContractState) -> u256 {
            MINT_RATE
        }

        fn get_max_epoch_mint(self: @ContractState) -> u256 {
            let current_supply = self.token.total_supply();
            current_supply * MAX_EPOCH_Growth_Rate / ILI_DECIMALS
        }

        fn mint(ref self: ContractState, to: ContractAddress, ili: u256) {
            let caller = starknet::get_caller_address();
            assert(caller == self.minter.read(), "Only authorized minter");

            let amount = self.calculate_mint(ili);

            // Check max supply
            let current_supply = self.token.total_supply();
            assert(current_supply + amount <= MAX_SUPPLY, "Max supply exceeded");

            // Check epoch limit
            let epoch_minted = self.epoch_minted.read();
            let max_epoch_mint = self.get_max_epoch_mint();
            assert(
                epoch_minted + amount <= max_epoch_mint,
                "Epoch mint limit exceeded"
            );

            self.ili_value.write(ili);
            self.token.mint(to, amount);
            self.epoch_minted.write(epoch_minted + amount);

            self.emit(Event::Minted(Minted {
                to,
                amount,
                ili_used: ili,
            }));
            self
                .emit(Event::ILIUpdated(ILIUpdated {
                    old_value: self.ili_value.read(),
                    new_value: ili,
                }));
        }

        fn burn(ref self: ContractState, amount: u256) {
            let caller = starknet::get_caller_address();
            self.token.burn(caller, amount);

            self.emit(Event::Burned(Burned { from: caller, amount }));
        }

        fn calculate_mint(self: @ContractState, ili: u256) -> u256 {
            ili * MINT_RATE / ILI_DECIMALS
        }

        fn set_minter(ref self: ContractState, minter: ContractAddress) {
            let caller = starknet::get_caller_address();
            // Only self or current minter can set new minter
            let current_minter = self.minter.read();
            assert(
                caller == current_minter || caller == starknet::contract_address_const::<0>(),
                "Only minter can update"
            );

            let old_minter = self.minter.read();
            self.minter.write(minter);

            self.emit(Event::MinterUpdated(MinterUpdated { old_minter, new_minter: minter }));
        }

        fn get_minter(self: @ContractState) -> ContractAddress {
            self.minter.read()
        }

        fn get_epoch_minted(self: @ContractState) -> u256 {
            self.epoch_minted.read()
        }

        fn reset_epoch_minted(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.minter.read(), "Only minter can reset epoch");

            let previous = self.epoch_minted.read();
            self.epoch_minted.write(0);

            self.emit(Event::EpochReset(EpochReset { previous_minted: previous }));
        }
    }

    /// Additional public functions for ERC20 compatibility
    #[external(v0)]
    impl ARUSNErc20 of openzeppelin::token::erc20::interface::IERC20<ContractState> {
        fn total_supply(self: @ContractState) -> u256 {
            self.token.total_supply()
        }

        fn balance_of(self: @ContractState, account: ContractAddress) -> u256 {
            self.token.balance_of(account)
        }

        fn allowance(self: @ContractState, owner: ContractAddress, spender: ContractAddress) -> u256 {
            self.token.allowance(owner, spender)
        }

        fn transfer(ref self: ContractState, recipient: ContractAddress, amount: u256) -> bool {
            self.token.transfer(recipient, amount)
        }

        fn transfer_from(
            ref self: ContractState,
            sender: ContractAddress,
            recipient: ContractAddress,
            amount: u256
        ) -> bool {
            self.token.transfer_from(sender, recipient, amount)
        }

        fn approve(ref self: ContractState, spender: ContractAddress, amount: u256) -> bool {
            self.token.approve(spender, amount)
        }
    }

    #[external(v0)]
    impl ARUSNMetadata of openzeppelin::token::erc20::interface::IERC20Metadata<ContractState> {
        fn name(self: @ContractState) -> ByteArray {
            self.metadata.name()
        }

        fn symbol(self: @ContractState) -> ByteArray {
            self.metadata.symbol()
        }

        fn decimals(self: @ContractState) -> u8 {
            self.metadata.decimals()
        }
    }
}
