//! StarsCore: Policy Engine for STARS System
//! Manages monetary policy epochs and coordinates between modules
//!
//! Epoch Duration: 7 days (configurable)

use starknet::ContractAddress;
use core::num::traits::Zero;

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

/// Epoch status
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum EpochStatus {
    Active,
    Ended,
    Emergency,
}

#[starknet::interface]
trait IStarsCore<TState> {
    /// Get current epoch number
    fn get_current_epoch(self: @TState) -> u256;

    /// Get epoch start time
    fn get_epoch_start(self: @TState) -> u64;

    /// Get epoch duration
    fn get_epoch_duration(self: @TState) -> u64;

    /// Get epoch status
    fn get_epoch_status(self: @TState) -> EpochStatus;

    /// Start a new epoch
    fn start_epoch(ref self: TState);

    /// Execute policy based on current ILI
    fn execute_policy(ref self: TState);

    /// Set ARU-SN token address
    fn set_aru_token(ref self: TState, token: ContractAddress);

    /// Set vault address
    fn set_vault(ref self: TState, vault: ContractAddress);

    /// Set oracle address
    fn set_oracle(ref self: TState, oracle: ContractAddress);

    /// Set epoch duration
    fn set_epoch_duration(ref self: TState, duration: u64);

    /// Get recommended policy action
    fn get_recommended_policy(self: @TState) -> PolicyAction;

    /// Get policy execution history
    fn get_policy_history(self: @TState, epoch: u256) -> PolicyAction;

    /// Emergency pause
    fn emergency_pause(ref self: TState);

    /// Resume normal operations
    fn resume_operations(ref self: TState);

    /// Get governor
    fn get_governor(self: @TState) -> ContractAddress;
}

#[starknet::interface]
trait IStarsCoreCamelOnly<TState> {
    fn is_epoch_complete(self: @TState) -> bool;
}

#[starknet::contract]
mod StarsCore {
    use super::{PolicyAction, EpochStatus};

    #[storage]
    struct Storage {
        governor: ContractAddress,
        current_epoch: u256,
        epoch_start: u64,
        epoch_duration: u64,
        epoch_status: EpochStatus,
        aru_token: ContractAddress,
        vault: ContractAddress,
        oracle: ContractAddress,
        // Policy tracking
        last_ili_threshold: u256,
        policy_history: LegacyMap::<u256, PolicyAction>,
        paused: bool,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        EpochStarted: EpochStarted,
        EpochEnded: EpochEnded,
        PolicyExecuted: PolicyExecuted,
        ContractUpdated: ContractUpdated,
        EmergencyPaused: EmergencyPaused,
        OperationsResumed: OperationsResumed,
        EpochDurationUpdated: EpochDurationUpdated,
    }

    #[derive(Drop, starknet::Event)]
    struct EpochStarted {
        epoch: u256,
        timestamp: u64,
    }

    #[derive(Drop, starknet::Event)]
    struct EpochEnded {
        epoch: u256,
        duration: u64,
    }

    #[derive(Drop, starknet::Event)]
    struct PolicyExecuted {
        epoch: u256,
        action: PolicyAction,
        ili_value: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct ContractUpdated {
        contract_type: ByteArray,
        old_address: ContractAddress,
        new_address: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct EmergencyPaused {}

    #[derive(Drop, starknet::Event)]
    struct OperationsResumed {}

    #[derive(Drop, starknet::Event)]
    struct EpochDurationUpdated {
        old_duration: u64,
        new_duration: u64,
    }

    // Default epoch duration: 7 days in seconds
    const DEFAULT_EPOCH_DURATION: u64 = 604800;

    // ILI thresholds for policy decisions (1e18 scale)
    const ILI_THRESHOLD_LOW: u256 = 500_000_000_000_000_000_000; // Below 500
    const ILI_THRESHOLD_HIGH: u256 = 2_000_000_000_000_000_000_000; // Above 2000

    #[constructor]
    fn constructor(ref self: ContractState, governor: ContractAddress) {
        self.governor.write(governor);
        self.current_epoch.write(1);
        self.epoch_start.write(starknet::get_block_timestamp());
        self.epoch_duration.write(DEFAULT_EPOCH_DURATION);
        self.epoch_status.write(EpochStatus::Active);
        self.paused.write(false);
        self.last_ili_threshold.write(1_000_000_000_000_000_000_000); // Start at 1000
    }

    #[external(v0)]
    impl StarsCoreImpl of super::IStarsCore<ContractState> {
        fn get_current_epoch(self: @ContractState) -> u256 {
            self.current_epoch.read()
        }

        fn get_epoch_start(self: @ContractState) -> u64 {
            self.epoch_start.read()
        }

        fn get_epoch_duration(self: @ContractState) -> u64 {
            self.epoch_duration.read()
        }

        fn get_epoch_status(self: @ContractState) -> EpochStatus {
            self.epoch_status.read()
        }

        fn start_epoch(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor can start epoch");

            // End current epoch if active
            if self.get_epoch_status() == EpochStatus::Active {
                self.end_epoch();
            }

            // Start new epoch
            let new_epoch = self.current_epoch.read() + 1;
            self.current_epoch.write(new_epoch);
            self.epoch_start.write(starknet::get_block_timestamp());
            self.epoch_status.write(EpochStatus::Active);

            self.emit(Event::EpochStarted(EpochStarted {
                epoch: new_epoch,
                timestamp: starknet::get_block_timestamp(),
            }));
        }

        fn execute_policy(ref self: ContractState) {
            assert(!self.paused.read(), "System is paused");
            assert(self.get_epoch_status() == EpochStatus::Active, "Epoch not active");

            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor can execute policy");

            // Get current ILI from oracle (in production, call oracle contract)
            // For now, use stored threshold
            let current_ili = self.last_ili_threshold.read();

            // Determine policy action
            let action = self.get_recommended_policy();

            // Execute policy based on action
            match action {
                PolicyAction::Mint => {
                    // In production, call ARU-SN mint
                    let mint_amount = self.calculate_mint_amount(current_ili);
                    // self.aru_token.mint(vault, current_ili);
                },
                PolicyAction::Burn => {
                    // In production, call ARU-SN burn
                    // Burn would be from fees or excess
                },
                PolicyAction::PauseMinting => {
                    // Temporarily pause minting
                },
                PolicyAction::ResumeMinting => {
                    // Resume minting
                },
                PolicyAction::None => {},
                PolicyAction::AdjustWeights => {
                    // Adjust ILI weights
                },
            }

            // Record policy
            let current_epoch = self.current_epoch.read();
            self.policy_history.write(current_epoch, action);

            self.emit(Event::PolicyExecuted(PolicyExecuted {
                epoch: current_epoch,
                action,
                ili_value: current_ili,
            }));
        }

        fn set_aru_token(ref self: ContractState, token: ContractAddress) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.aru_token.read();
            self.aru_token.write(token);

            self.emit(Event::ContractUpdated(ContractUpdated {
                contract_type: "ARU_TOKEN",
                old_address: old,
                new_address: token,
            }));
        }

        fn set_vault(ref self: ContractState, vault: ContractAddress) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.vault.read();
            self.vault.write(vault);

            self.emit(Event::ContractUpdated(ContractUpdated {
                contract_type: "VAULT",
                old_address: old,
                new_address: vault,
            }));
        }

        fn set_oracle(ref self: ContractState, oracle: ContractAddress) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.oracle.read();
            self.oracle.write(oracle);

            self.emit(Event::ContractUpdated(ContractUpdated {
                contract_type: "ORACLE",
                old_address: old,
                new_address: oracle,
            }));
        }

        fn set_epoch_duration(ref self: ContractState, duration: u64) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.epoch_duration.read();
            self.epoch_duration.write(duration);

            self.emit(Event::EpochDurationUpdated(EpochDurationUpdated {
                old_duration: old,
                new_duration: duration,
            }));
        }

        fn get_recommended_policy(self: @ContractState) -> PolicyAction {
            let ili = self.last_ili_threshold.read();

            if ili < ILI_THRESHOLD_LOW {
                PolicyAction::PauseMinting
            } else if ili > ILI_THRESHOLD_HIGH {
                PolicyAction::Mint
            } else {
                PolicyAction::None
            }
        }

        fn get_policy_history(self: @ContractState, epoch: u256) -> PolicyAction {
            self.policy_history.read(epoch)
        }

        fn emergency_pause(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            self.paused.write(true);
            self.epoch_status.write(EpochStatus::Emergency);

            self.emit(Event::EmergencyPaused(EmergencyPaused {}));
        }

        fn resume_operations(ref self: ContractState) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            self.paused.write(false);
            self.epoch_status.write(EpochStatus::Active);

            self.emit(Event::OperationsResumed(OperationsResumed {}));
        }

        fn get_governor(self: @ContractState) -> ContractAddress {
            self.governor.read()
        }
    }

    #[external(v0)]
    impl StarsCoreCamelImpl of super::IStarsCoreCamelOnly<ContractState> {
        fn is_epoch_complete(self: @ContractState) -> bool {
            let now = starknet::get_block_timestamp();
            let epoch_start = self.epoch_start.read();
            let duration = self.epoch_duration.read();

            now >= epoch_start + duration
        }
    }

    // Internal functions
    #[generate_trait]
    impl InternalImpl of Internal {
        fn end_epoch(ref self: ContractState) {
            let current_epoch = self.current_epoch.read();
            self.epoch_status.write(EpochStatus::Ended);

            self.emit(Event::EpochEnded(EpochEnded {
                epoch: current_epoch,
                duration: starknet::get_block_timestamp() - self.epoch_start.read(),
            }));
        }

        fn calculate_mint_amount(self: @ContractState, ili: u256) -> u256 {
            // Mint amount = ILI × mint_rate / 1e18
            // Using simple calculation
            ili / 1000
        }
    }
}
