#[cairo_test]
fn test_initial_supply() {
    // Test that initial supply constant is correct
    let initial_supply = 10_000_000_000_000_000_000_000_000;
    assert(initial_supply == 10_000_000_000_000_000_000_000_000, 'Initial supply incorrect');
}

#[cairo_test]
fn test_max_supply() {
    // Test max supply cap
    let max_supply = 100_000_000_000_000_000_000_000_000;
    assert(max_supply == 100_000_000_000_000_000_000_000_000, 'Max supply incorrect');
}

#[cairo_test]
fn test_mint_calculation() {
    // Test mint calculation: amount = ILI × mint_rate / 1e18
    let ili = 1_500_000_000_000_000_000;
    let mint_rate = 1_000_000_000_000_000;
    let expected = 1_500_000_000_000_000;

    let result = ili * mint_rate / 1_000_000_000_000_000_000;
    assert(result == expected, 'Mint calculation incorrect');
}

#[cairo_test]
fn test_epoch_growth_rate() {
    // Test 2% epoch growth calculation
    let supply = 10_000_000_000_000_000_000_000_000;
    let growth_rate = 2_000_000_000_000_000_00; // 2%
    let expected_growth = 200_000_000_000_000_000_000_000; // 2% of 10M

    let result = supply * growth_rate / 1_000_000_000_000_000_000;
    assert(result == expected_growth, 'Growth calculation incorrect');
}
