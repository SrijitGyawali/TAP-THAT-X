# Hedera Deployment Guide

## Prerequisites

1. **Hedera Account**: You need a Hedera account with HBAR for deployment fees
2. **Private Key**: Your Hedera account private key (DER or hex format)
3. **Environment Setup**: Foundry installed and configured

## Hedera Network Information

- **Testnet Chain ID**: 296
- **Mainnet Chain ID**: 295
- **RPC Endpoints**:
  - Testnet: `https://testnet.hashio.io/api`
  - Mainnet: `https://mainnet.hashio.io/api`

## Deployment Steps

### 1. Configure Foundry for Hedera

The `foundry.toml` has been updated with Hedera RPC endpoints. You can use:
- `hedera-testnet` for testnet
- `hedera-mainnet` for mainnet

### 2. Set Up Your Deployer Account

Hedera uses account-based authentication. You'll need to:

1. **Get your Hedera account ID** (format: `0.0.1234`)
2. **Get your private key** (DER format starting with `302e...` or hex format)

### 3. Configure Foundry Wallet

You can use Foundry's wallet management with Hedera. However, note that Hedera uses a different key format than EVM chains.

**Option A: Use Foundry's default wallet (if compatible)**
```bash
# Import your Hedera private key
cast wallet import --private-key <YOUR_PRIVATE_KEY> --unsafe-password <PASSWORD> hedera-deployer
```

**Option B: Use environment variable**
```bash
export HEDERA_PRIVATE_KEY=<YOUR_PRIVATE_KEY>
export HEDERA_ACCOUNT_ID=<YOUR_ACCOUNT_ID>
```

### 4. Deploy to Hedera Testnet

```bash
cd packages/foundry

# Deploy to Hedera testnet
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi
```

### 5. Deploy to Hedera Mainnet

```bash
# Deploy to Hedera mainnet (use with caution!)
forge script script/Deploy.s.sol \
  --rpc-url hedera-mainnet \
  --broadcast \
  --legacy \
  --ffi
```

## Important Notes

### Hedera-Specific Considerations

1. **Account-Based Authentication**: Hedera uses account IDs (`0.0.1234`) instead of just addresses. The deployer account must be funded with HBAR.

2. **Transaction Fees**: Hedera uses HBAR fees instead of gas. Make sure your deployer account has sufficient HBAR balance.

3. **EVM Compatibility**: Hedera Smart Contract Service (HSCS) is EVM-compatible, so:
   - Solidity contracts work as-is
   - Address format is `0x...` (same as EVM)
   - EIP-712 signatures work
   - Gas limits still apply (but fees are in HBAR)

4. **Contract Addresses**: Deployed contracts will have EVM-compatible addresses (`0x...` format) that work with the frontend.

### Deployment Output

After deployment, the script will:
1. Log all deployed contract addresses
2. Export deployments to `packages/foundry/deployments/296.json` (testnet) or `packages/foundry/deployments/295.json` (mainnet)
3. Generate TypeScript ABIs for the frontend

### Updating Frontend Contracts

After deployment, run:

```bash
# Generate TypeScript ABIs and update deployedContracts.ts
cd packages/foundry
node scripts-js/generateTsAbis.js
```

This will update `packages/nextjs/contracts/deployedContracts.ts` with the new Hedera contract addresses.

## Troubleshooting

### "Insufficient balance" error
- Ensure your Hedera account has sufficient HBAR for deployment fees
- Testnet HBAR can be obtained from: https://portal.hedera.com/

### "Invalid private key" error
- Verify your private key format (DER or hex)
- Ensure the private key matches your account ID

### "Network not supported" error
- Verify you're using the correct chain ID (296 for testnet, 295 for mainnet)
- Check that the RPC endpoint is accessible

### Contract deployment fails
- Check Hedera network status: https://status.hedera.com/
- Verify your account has sufficient HBAR
- Check transaction fees are reasonable

## Verification

After deployment, verify contracts on HashScan:
- **Testnet**: https://hashscan.io/testnet
- **Mainnet**: https://hashscan.io

Search for your contract addresses to view deployment details.

## Next Steps

1. **Update Environment Variables**: Add deployed contract addresses to your `.env.local`
2. **Test Registration**: Test chip registration on Hedera testnet
3. **Test Execution**: Test gasless execution flow
4. **Update Frontend**: Ensure frontend points to Hedera network

## Support

For Hedera-specific issues:
- Hedera Documentation: https://docs.hedera.com
- Hedera Discord: https://hedera.com/discord
- HashScan Explorer: https://hashscan.io










