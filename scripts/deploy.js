/**
 * STARS Protocol - Deployment Script
 *
 * Deploys all STARS contracts to Starknet
 *
 * Usage:
 *   node scripts/deploy.js <network>
 *
 * Networks:
 *   - sepolia: Testnet deployment
 *   - mainnet: Mainnet deployment
 */

import { Contract, Account, Provider, json, constants } from 'starknet'
import * as fs from 'fs'
import * as path from 'path'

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

async function deployContract(
  provider,
  account,
  contractPath,
  constructorCalldata = []
) {
  console.log(`Deploying ${contractPath}...`)

  // Read compiled contract
  const compiledContract = json.parse(
    fs.readFileSync(contractPath, 'utf8')
  )

  // Declare contract
  const declareTx = await account.declare({
    contract: compiledContract,
  })
  console.log(`Declare transaction: ${declareTx.transaction_hash}`)
  await provider.waitForTransaction(declareTx.transaction_hash)
  console.log(`Declared: ${declareTx.class_hash}`)

  // Deploy contract
  const deployTx = await account.deployContract({
    classHash: declareTx.class_hash,
    constructorCalldata,
  })

  await provider.waitForTransaction(deployTx.transaction_hash)

  const address = deployTx.contract_address?.[0]

  return {
    name: path.basename(contractPath).replace('.contract_class.json', ''),
    address,
    txHash: deployTx.transaction_hash,
    classHash: declareTx.class_hash,
  }
}

async function main() {
  const network = process.argv[2] || 'sepolia'

  if (!NETWORKS[network]) {
    console.error(`Unknown network: ${network}`)
    console.error(`Available networks: ${Object.keys(NETWORKS).join(', ')}`)
    process.exit(1)
  }

  const networkConfig = NETWORKS[network]
  const provider = new Provider({ rpc: { nodeUrl: networkConfig.rpc } })

  console.log(`\n🚀 STARS Protocol Deployment`)
  console.log(`📡 Network: ${network}`)
  console.log(`🔍 Explorer: ${networkConfig.explorer}\n`)

  // Get account from environment
  const privateKey = process.env.STARKNET_PRIVATE_KEY
  const accountAddress = process.env.STARKNET_ADDRESS

  if (!privateKey || !accountAddress) {
    console.error('Missing environment variables:')
    console.error('  STARKNET_PRIVATE_KEY: Your private key (0x...)')
    console.error('  STARKNET_ADDRESS: Your deployer address (0x...)')
    console.error('\nExample:')
    console.error('  STARKNET_PRIVATE_KEY=0x... STARKNET_ADDRESS=0x... node scripts/deploy.js sepolia')
    process.exit(1)
  }

  const account = new Account(provider, accountAddress, privateKey)
  console.log(`✅ Account: ${accountAddress}\n`)

  const results = []

  // Configuration
  const initialILI = '1000000000000000000' // 1 ILI (18 decimals)
  const epochDuration = 604800 // 7 days

  // 1. Deploy ARU-SN Token
  console.log('📜 Deploying ARU-SN Token...')
  const aruResult = await deployContract(
    provider,
    account,
    CONTRACTS.aruSn,
    [accountAddress, initialILI]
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
    [accountAddress, initialILI]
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
    [
      {
        type: 'function',
        name: 'set_aru_token',
        inputs: [{ name: 'token', type: 'core::starknet::contract_address::ContractAddress' }],
        outputs: [],
        state_mutability: 'external',
      },
      {
        type: 'function',
        name: 'set_vault',
        inputs: [{ name: 'vault', type: 'core::starknet::contract_address::ContractAddress' }],
        outputs: [],
        state_mutability: 'external',
      },
      {
        type: 'function',
        name: 'set_oracle',
        inputs: [{ name: 'oracle', type: 'core::starknet::contract_address::ContractAddress' }],
        outputs: [],
        state_mutability: 'external',
      },
      {
        type: 'function',
        name: 'set_epoch_duration',
        inputs: [{ name: 'duration', type: 'core::u64' }],
        outputs: [],
        state_mutability: 'external',
      },
    ],
    coreResult.address,
    account
  )

  await coreContract.set_aru_token(aruResult.address)
  await coreContract.set_vault(vaultResult.address)
  await coreContract.set_oracle(oracleResult.address)
  await coreContract.set_epoch_duration(epochDuration)

  console.log('✅ Core configured\n')

  // 7. Set ARU minter to Core
  console.log('⚙️ Configuring ARU-SN...')
  const aruContract = new Contract(
    [
      {
        type: 'function',
        name: 'set_minter',
        inputs: [{ name: 'minter', type: 'core::starknet::contract_address::ContractAddress' }],
        outputs: [],
        state_mutability: 'external',
      },
    ],
    aruResult.address,
    account
  )

  await aruContract.set_minter(coreResult.address)
  console.log('✅ ARU-SN minter set to Core\n')

  // Print summary
  console.log('='.repeat(60))
  console.log('🎉 DEPLOYMENT COMPLETE')
  console.log('='.repeat(60) + '\n')

  console.log('Contract Addresses:\n')
  results.forEach((r) => {
    console.log(`  ${r.name.padEnd(20)}: ${r.address}`)
    console.log(`  ${''.padEnd(20)}  ${networkConfig.explorer}/contract/${r.address}\n`)
  })

  // Save deployment info
  const deploymentDir = './deployments'
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true })
  }

  const deploymentInfo = {
    network,
    timestamp: new Date().toISOString(),
    contracts: Object.fromEntries(
      results.map((r) => [r.name, { address: r.address, classHash: r.classHash }])
    ),
  }

  const deploymentFile = `${deploymentDir}/${network}-${Date.now()}.json`
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2))

  console.log(`\n💾 Deployment saved to: ${deploymentFile}`)
}

main().catch(console.error)
