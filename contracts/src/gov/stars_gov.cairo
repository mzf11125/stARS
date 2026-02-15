//! StarsGov: Futarchy Governance System
//! Implements prediction markets for decentralized decision-making
//!
//! Based on Robin Hanson's Futarchy: "Vote on Values, Bet on Beliefs"

use starknet::ContractAddress;
use core::num::traits::Zero;
use core::dict::Felt252Dict;

/// Market outcome
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum Outcome {
    Pending,
    Yes,
    No,
    Invalid,
}

/// Market status
#[derive(Copy, Drop, Serde, StorageBound, starknet::Store)]
pub enum MarketStatus {
    Active,
    Closed,
    Resolved,
    Cancelled,
}

#[starknet::interface]
trait IStarsGov<TState> {
    /// Create a new prediction market
    fn create_market(
        ref self: TState,
        question: ByteArray,
        description: ByteArray,
        resolution_time: u64,
        aru_bond: u256
    ) -> u256;

    /// Stake/vote on a market outcome
    fn vote(ref self: TState, market_id: u256, support: bool, amount: u256);

    /// Resolve a market
    fn resolve_market(ref self: TState, market_id: u256, outcome: Outcome);

    /// Claim winnings from resolved market
    fn claim_winnings(ref self: TState, market_id: u256);

    /// Get market info
    fn get_market(self: @TState, market_id: u256) -> Market;

    /// Get market vote counts
    fn get_votes(self: @TState, market_id: u256) -> (u256, u256); // (yes_votes, no_votes)

    /// Get user's position in a market
    fn get_user_position(self: @TState, market_id: u256, user: ContractAddress) -> (u256, u256);

    /// Get total markets created
    fn get_total_markets(self: @TState) -> u256;

    /// Set ARU-SN token address
    fn set_aru_token(ref self: TState, token: ContractAddress);

    /// Get ARU-SN token address
    fn get_aru_token(self: @TState) -> ContractAddress;

    /// Get market creator
    fn get_market_creator(self: @TState, market_id: u256) -> ContractAddress;
}

/// Market struct
#[derive(Drop, Serde, StorageBound, starknet::Store)]
pub struct Market {
    id: u256,
    creator: ContractAddress,
    question: ByteArray,
    description: ByteArray,
    created_at: u64,
    resolution_time: u64,
    status: MarketStatus,
    outcome: Outcome,
    yes_votes: u256,
    no_votes: u256,
    total_bond: u256,
    yes_bond: u256,
    no_bond: u256,
}

/// User position struct
#[derive(Drop, Serde, StorageBound, starknet::Store)]
pub struct UserPosition {
    yes_amount: u256,
    no_amount: u256,
    claimed: bool,
}

#[starknet::contract]
mod StarsGov {
    use super::{Market, Outcome, MarketStatus, UserPosition};

    #[storage]
    struct Storage {
        governor: ContractAddress,
        aru_token: ContractAddress,
        next_market_id: u256,
        markets: LegacyMap::<u256, Market>,
        user_positions: LegacyMap::<(u256, ContractAddress), UserPosition>,
        total_markets: u256,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        MarketCreated: MarketCreated,
        Voted: Voted,
        MarketResolved: MarketResolved,
        WinningsClaimed: WinningsClaimed,
        TokenUpdated: TokenUpdated,
        GovernorUpdated: GovernorUpdated,
    }

    #[derive(Drop, starknet::Event)]
    struct MarketCreated {
        market_id: u256,
        creator: ContractAddress,
        question: ByteArray,
        resolution_time: u64,
    }

    #[derive(Drop, starknet::Event)]
    struct Voted {
        market_id: u256,
        voter: ContractAddress,
        support: bool,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct MarketResolved {
        market_id: u256,
        outcome: Outcome,
        resolver: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct WinningsClaimed {
        market_id: u256,
        user: ContractAddress,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct TokenUpdated {
        old_token: ContractAddress,
        new_token: ContractAddress,
    }

    #[derive(Drop, starknet::Event)]
    struct GovernorUpdated {
        old_governor: ContractAddress,
        new_governor: ContractAddress,
    }

    // Minimum bond to create a market (100 ARU-SN)
    const MIN_BOND: u256 = 100_000_000_000_000_000_000;

    // Minimum resolution time (1 day)
    const MIN_RESOLUTION_TIME: u64 = 86400;

    #[constructor]
    fn constructor(ref self: ContractState, governor: ContractAddress) {
        self.governor.write(governor);
        self.next_market_id.write(1);
        self.total_markets.write(0);
    }

    #[external(v0)]
    impl StarsGovImpl of super::IStarsGov<ContractState> {
        fn create_market(
            ref self: ContractState,
            question: ByteArray,
            description: ByteArray,
            resolution_time: u64,
            aru_bond: u256
        ) -> u256 {
            assert(aru_bond >= MIN_BOND, "Bond below minimum");

            let now = starknet::get_block_timestamp();
            assert(resolution_time >= now + MIN_RESOLUTION_TIME, "Resolution too soon");

            let creator = starknet::get_caller_address();
            let market_id = self.next_market_id.read();

            let market = Market {
                id: market_id,
                creator,
                question,
                description,
                created_at: now,
                resolution_time,
                status: MarketStatus::Active,
                outcome: Outcome::Pending,
                yes_votes: 0,
                no_votes: 0,
                total_bond: aru_bond,
                yes_bond: 0,
                no_bond: 0,
            };

            self.markets.write(market_id, market);
            self.next_market_id.write(market_id + 1);
            self.total_markets.write(self.total_markets.read() + 1);

            self.emit(Event::MarketCreated(MarketCreated {
                market_id,
                creator,
                question,
                resolution_time,
            }));

            market_id
        }

        fn vote(ref self: ContractState, market_id: u256, support: bool, amount: u256) {
            assert(amount > 0, "Amount must be positive");

            let mut market = self.markets.read(market_id);
            assert(market.status == MarketStatus::Active, "Market not active");

            let voter = starknet::get_caller_address();
            let position_key = (market_id, voter);

            // Update or create user position
            let mut position = self.user_positions.read(position_key);

            if support {
                position.yes_amount = position.yes_amount + amount;
                market.yes_votes = market.yes_votes + amount;
                market.yes_bond = market.yes_bond + amount;
            } else {
                position.no_amount = position.no_amount + amount;
                market.no_votes = market.no_votes + amount;
                market.no_bond = market.no_bond + amount;
            }

            self.user_positions.write(position_key, position);
            self.markets.write(market_id, market);

            self.emit(Event::Voted(Voted {
                market_id,
                voter,
                support,
                amount,
            }));
        }

        fn resolve_market(ref self: ContractState, market_id: u256, outcome: Outcome) {
            let caller = starknet::get_caller_address();
            let governor = self.governor.read();
            assert(caller == governor, "Only governor can resolve");

            let mut market = self.markets.read(market_id);
            assert(market.status == MarketStatus::Active, "Market not active");

            let now = starknet::get_block_timestamp();
            assert(now >= market.resolution_time, "Resolution time not reached");

            market.status = MarketStatus::Resolved;
            market.outcome = outcome;

            self.markets.write(market_id, market);

            self.emit(Event::MarketResolved(MarketResolved {
                market_id,
                outcome,
                resolver: caller,
            }));
        }

        fn claim_winnings(ref self: ContractState, market_id: u256) {
            let caller = starknet::get_caller_address();
            let position_key = (market_id, caller);

            let mut position = self.user_positions.read(position_key);
            assert(!position.claimed, "Already claimed");

            let market = self.markets.read(market_id);
            assert(market.status == MarketStatus::Resolved, "Market not resolved");

            let winnings = self.calculate_winnings(position, market);

            position.claimed = true;
            self.user_positions.write(position_key, position);

            // In production, transfer ARU-SN to caller
            // self.aru_token.transfer(caller, winnings);

            self.emit(Event::WinningsClaimed(WinningsClaimed {
                market_id,
                user: caller,
                amount: winnings,
            }));
        }

        fn get_market(self: @ContractState, market_id: u256) -> Market {
            self.markets.read(market_id)
        }

        fn get_votes(self: @ContractState, market_id: u256) -> (u256, u256) {
            let market = self.markets.read(market_id);
            (market.yes_votes, market.no_votes)
        }

        fn get_user_position(
            self: @ContractState,
            market_id: u256,
            user: ContractAddress
        ) -> (u256, u256) {
            let position = self.user_positions.read((market_id, user));
            (position.yes_amount, position.no_amount)
        }

        fn get_total_markets(self: @ContractState) -> u256 {
            self.total_markets.read()
        }

        fn set_aru_token(ref self: ContractState, token: ContractAddress) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.aru_token.read();
            self.aru_token.write(token);

            self.emit(Event::TokenUpdated(TokenUpdated {
                old_token: old,
                new_token: token,
            }));
        }

        fn get_aru_token(self: @ContractState) -> ContractAddress {
            self.aru_token.read()
        }

        fn get_market_creator(self: @ContractState, market_id: u256) -> ContractAddress {
            let market = self.markets.read(market_id);
            market.creator
        }
    }

    // Additional view functions
    #[external(v0)]
    impl StarsGovViews of super::IStarsGovViews<ContractState> {
        fn get_governor(self: @ContractState) -> ContractAddress {
            self.governor.read()
        }

        fn set_governor(ref self: ContractState, new_governor: ContractAddress) {
            let caller = starknet::get_caller_address();
            assert(caller == self.governor.read(), "Only governor");

            let old = self.governor.read();
            self.governor.write(new_governor);

            self.emit(Event::GovernorUpdated(GovernorUpdated {
                old_governor: old,
                new_governor,
            }));
        }

        fn is_resolvable(self: @ContractState, market_id: u256) -> bool {
            let market = self.markets.read(market_id);
            let now = starknet::get_block_timestamp();
            market.status == MarketStatus::Active && now >= market.resolution_time
        }
    }

    // Internal functions
    #[generate_trait]
    impl InternalImpl of Internal {
        fn calculate_winnings(self: @ContractState, position: UserPosition, market: Market) -> u256 {
            match market.outcome {
                Outcome::Yes => {
                    // Winner gets their stake + proportional share of losing side
                    let total_yes = market.yes_votes;
                    if total_yes == 0 {
                        0
                    } else {
                        position.yes_amount + position.yes_amount * market.no_votes / total_yes
                    }
                },
                Outcome::No => {
                    let total_no = market.no_votes;
                    if total_no == 0 {
                        0
                    } else {
                        position.no_amount + position.no_amount * market.yes_votes / total_no
                    }
                },
                Outcome::Invalid => {
                    // Return both stakes
                    position.yes_amount + position.no_amount
                },
                Outcome::Pending => {
                    0
                },
            }
        }
    }
}
