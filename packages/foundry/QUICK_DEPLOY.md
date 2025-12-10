# Quick Hedera Deployment Guide

## The Issue You're Seeing

```
Error: No associated wallet for addresses: [0x782ef9ee9dac68a2328d61b47a64f8d5dd7c4c3a]. Unlocked wallets: []
```

This means Foundry doesn't have access to the private key for that address.

## Quick Fix - Use Private Key Directly

The easiest solution is to provide your private key directly:

```bash
cd packages/foundry

forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --private-key <YOUR_PRIVATE_KEY>
```

Replace `<YOUR_PRIVATE_KEY>` with your actual Hedera private key.

## Private Key Formats

Your Hedera private key can be in either format:

1. **Hex format** (recommended): `0x1234567890abcdef...` (64 hex chars after 0x)
2. **DER format**: `302e020100300506032b657004220420...` (Hedera native format)

Both work with Foundry, but hex format is more standard.

## Example

```bash
# If your private key is in hex format:
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --private-key 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# If your private key is in DER format (no 0x prefix):
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --private-key 302e020100300506032b657004220420...
```

## Security Note

⚠️ **Never commit your private key to git or share it publicly!**

For production, use:
- Environment variables: `export PRIVATE_KEY=...`
- Or `--interactive` flag to enter it securely

## After Successful Deployment

Once deployment succeeds (you'll see transaction hashes), run:

```bash
# Generate TypeScript ABIs for frontend
node scripts-js/generateTsAbis.js
```

This updates `packages/nextjs/contracts/deployedContracts.ts` with your Hedera contract addresses.

## Verify on HashScan

After deployment, verify your contracts on:
- **Testnet**: https://hashscan.io/testnet
- Search for your contract addresses to see them on-chain










