# Fixing Hedera WRONG_NONCE Error

## The Problem

Hedera requires **sequential nonces** and **transaction confirmation** before sending the next transaction. When Foundry sends multiple transactions simultaneously, they all try to use sequential nonces (0, 1, 2, 3...) at the same time, causing conflicts.

**What happened in your deployment:**
- ✅ Transaction 1 (nonce 0) - SUCCESS - TapThatXRegistry
- ✅ Transaction 2 (nonce 1) - SUCCESS - TapThatXProtocol  
- ❌ Transaction 3 (nonce 2) - FAILED - WRONG_NONCE - TapThatXConfiguration
- ❌ Transaction 4 (nonce 3) - FAILED - WRONG_NONCE - TapThatXExecutor
- ❌ Transaction 5 (nonce 4) - FAILED - WRONG_NONCE - TapThatXPaymentTerminal

## Solution: Use --slow Flag

Add the `--slow` flag to make Foundry wait for each transaction to confirm before sending the next:

```bash
cd packages/foundry

forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --private-key <YOUR_PRIVATE_KEY> \
  --slow
```

The `--slow` flag adds delays between transactions, ensuring each one is confirmed before the next is sent.

## Alternative: Deploy Contracts One at a Time

If `--slow` doesn't work, you can deploy contracts individually by modifying the deployment script temporarily, or use a custom script that waits for confirmations.

## What to Expect

With `--slow`:
- Transaction 1 (nonce 0) → Wait for confirmation → 
- Transaction 2 (nonce 1) → Wait for confirmation →
- Transaction 3 (nonce 2) → Wait for confirmation →
- And so on...

This ensures each transaction uses the correct sequential nonce.

## After Successful Deployment

Once all transactions succeed, run:

```bash
# Generate TypeScript ABIs for frontend
node scripts-js/generateTsAbis.js
```

This will update `packages/nextjs/contracts/deployedContracts.ts` with your Hedera contract addresses.

## Verify on HashScan

Check your deployed contracts:
- **Testnet**: https://hashscan.io/testnet
- Search for your contract addresses

