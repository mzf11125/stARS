/**
 * STARS Protocol - Deployment Script
 *
 * Deploys all STARS contracts to Starknet
 *
 * Usage:
 *   npx tsx scripts/deploy.ts <network>
 *
 * Networks:
 *   - sepolia: Testnet deployment
 *   - mainnet: Mainnet deployment
 */

import { deployAccount, Account, Contract, Provider, ec, json } from 'starknet'

// Network configurations
const NETWORKS = {
  sepolia: {
    rpc: 'https://starknet-sepolia.public.blastapi.io/rpc/v0_7',
    explorer: 'https://sepolia.starkscan.co',
  },
  mainnet: {
    rpc: 'https://starknet-mainnet.public.blastapi.io/rpc/v0_7',
    explorer: 'https://starkscan.co',
  },
}

// Contract compilation artifacts
const CONTRACTS = {
  aruSn: './build/aru_sn_ArusN.contract_class.json',
  vault: './build/stars_vault_StarsVault.contract_class.json',
  oracle: './build/stars_oracle_StarsOracle.contract_class.json',
  core: './build/stars_core_StarsCore.contract_class.json',
  gov: './build/stars_gov_StarsGov.contract_class.json',
}

interface DeploymentConfig {
  network: keyof typeof NETWORKS
  privateKey: string
  initialILI: number
  epochDuration: number
  governorAddress: string
}

interface DeploymentResult {
  name: string
  address: string
  txHash: string
}

async function deployContract(
  provider: Provider,
  account: Account,
  contractPath: string,
  constructorCalldata: any[] = []
): Promise<DeploymentResult> {
  console.log(`Deploying ${contractPath}...`)

  // Read compiled contract
  const compiledContract = json.parse(
    await Deno.readTextFile(contractPath)
  )

  // Declare contract (if needed)
  const declareTx = await account.declare({
    contract: compiledContract,
  })
  await provider.waitForTransaction(declareTx.transaction_hash)
  console.log(`Declared: ${declareTx.class_hash}`)

  // Deploy contract
  const deployTx = await account.deployContract({
    classHash: declareTx.class_hash,
    constructorCalldata,
  })

  await provider.waitForTransaction(deployTx.transaction_hash)

  const address = deployTx.contract_address?.[0] || ''

  return {
    name: contractPath.split('/').pop()?.replace('.contract_class.json', '') || 'unknown',
    address,
    txHash: deployTx.transaction_hash,
  }
}

async function deploy(config: DeploymentConfig): Promise<void> {
  const network = NETWORKS[config.network]
  const provider = new Provider({ rpc: { nodeUrl: network.rpc } })

  console.log(`\n🚀 STARS Protocol Deployment`)
  console.log(`📡 Network: ${config.network}`)
  console.log(`🔍 Explorer: ${network.explorer}\n`)

  // Deploy or use existing account
  const privateKey = config.privateKey
  const publicKey = ec.starkCurve.getStarkKey(privateKey)

  console.log(`🔐 Account Public Key: ${publicKey}`)

  // In production, use an existing deployed account
  // For now, we'll assume the account is already deployed
  const accountAddress = config.governorAddress

  const account = new Account(provider, accountAddress, privateKey)

  console.log(`✅ Account: ${accountAddress}\n`)

  const results: DeploymentResult[] = []

  // 1. Deploy ARU-SN Token
  console.log('📜 Deploying ARU-SN Token...')
  const aruResult = await deployContract(
    provider,
    account,
    CONTRACTS.aruSn,
    [accountAddress, config.initialILI]
  )
  results.push(aruResult)
  console.log(`✅ ARU-SN: ${aruResult.address}\n`)

  // 2. Deploy StarsVault
  console.log('🏦 Deploying StarsVault...')
  const vaultResult = await deployContract(
    provider,
    account,
    CONTRACTS.vault,
    [accountAddress]
  )
  results.push(vaultResult)
  console.log(`✅ Vault: ${vaultResult.address}\n`)

  // 3. Deploy StarsOracle
  console.log('📊 Deploying StarsOracle...')
  const oracleResult = await deployContract(
    provider,
    account,
    CONTRACTS.oracle,
    [accountAddress, config.initialILI]
  )
  results.push(oracleResult)
  console.log(`✅ Oracle: ${oracleResult.address}\n`)

  // 4. Deploy StarsCore
  console.log('⚙️ Deploying StarsCore...')
  const coreResult = await deployContract(
    provider,
    account,
    CONTRACTS.core,
    [accountAddress]
  )
  results.push(coreResult)
  console.log(`✅ Core: ${coreResult.address}\n`)

  // 5. Deploy StarsGov
  console.log('🗳️ Deploying StarsGov...')
  const govResult = await deployContract(
    provider,
    account,
    CONTRACTS.gov,
    [accountAddress]
  )
  results.push(govResult)
  console.log(`✅ Gov: ${govResult.address}\n`)

  // 6. Configure Core with contract addresses
  console.log('⚙️ Configuring StarsCore...')
  const coreContract = new Contract(
    CORE_ABI,
    coreResult.address,
    account
  )

  await coreContract.set_aru_token(aruResult.address)
  await coreContract.set_vault(vaultResult.address)
  await coreContract.set_oracle(oracleResult.address)
  await coreContract.set_epoch_duration(config.epochDuration)

  console.log('✅ Core configured\n')

  // 7. Set ARU minter to Core
  console.log('⚙️ Configuring ARU-SN...')
  const aruContract = new Contract(
    ARU_ABI,
    aruResult.address,
    account
  )

  await aruContract.set_minter(coreResult.address)
  console.log('✅ ARU-SN minter set to Core\n')

  // Print summary
  console.log('\n' + '='.repeat(60))
  console.log('🎉 DEPLOYMENT COMPLETE')
  console.log('='.repeat(60) + '\n')

  console.log('Contract Addresses:\n')
  results.forEach((r) => {
    console.log(`  ${r.name.padEnd(20)}: ${r.address}`)
    console.log(`  ${''.padEnd(20)}  ${network.explorer}/contract/${r.address}\n`)
  })

  // Save deployment info
  const deploymentInfo = {
    network: config.network,
    timestamp: new Date().toISOString(),
    contracts: Object.fromEntries(
      results.map((r) => [r.name, r.address])
    ),
  }

  await Deno.writeTextFile(
    `./deployments/${config.network}-${Date.now()}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  )

  console.log(`\n💾 Deployment saved to: ./deployments/${config.network}-${Date.now()}.json`)
}

// CLI interface
const network = Deno.args[0] as keyof typeof NETWORKS || 'sepolia'

if (!NETWORKS[network]) {
  console.error(`Unknown network: ${network}`)
  console.error(`Available networks: ${Object.keys(NETWORKS).join(', ')}`)
  Deno.exit(1)
}

// Configuration
const config: DeploymentConfig = {
  network,
  privateKey: Deno.env.get('STARKNET_PRIVATE_KEY') || '',
  initialILI: 1000000000000000000, // 1 ILI (18 decimals)
  epochDuration: 604800, // 7 days
  governorAddress: Deno.env.get('STARKNET_ADDRESS') || '',
}

if (!config.privateKey || !config.governorAddress) {
  console.error('Missing environment variables:')
  console.error('  STARKNET_PRIVATE_KEY: Your private key')
  console.error('  STARKNET_ADDRESS: Your deployer address')
  console.error('\nExample:')
  console.error('  STARKNET_PRIVATE_KEY=0x... STARKNET_ADDRESS=0x... npx tsx scripts/deploy.ts')
  Deno.exit(1)
}

await deploy(config)
