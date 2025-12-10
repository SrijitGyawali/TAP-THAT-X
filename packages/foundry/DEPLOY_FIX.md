# Fixing Hedera Deployment - Sender Account Issue

## Problem
The deployment script ran but didn't actually broadcast transactions because Foundry used a default sender account. The error message was:
```
Error: You seem to be using Foundry's default sender. Be sure to set your own --sender.
```

## Solution

You need to provide Foundry with your Hedera private key to sign transactions. Here are the options:

### Option 1: Use --private-key flag directly (Easiest)

```bash
cd packages/foundry

# Deploy with private key directly
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --private-key <YOUR_HEDERA_PRIVATE_KEY>
```

**Note**: Your Hedera private key can be in:
- **Hex format**: `0x...` (64 hex characters after 0x)
- **DER format**: Starts with `302e...` (Hedera's native format)

### Option 2: Import wallet first, then use --account

```bash
# First, import your Hedera private key
cast wallet import \
  --private-key <YOUR_HEDERA_PRIVATE_KEY> \
  --unsafe-password <PASSWORD> \
  hedera-deployer

# Then deploy using the account name
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --account hedera-deployer
```

### Option 3: Use environment variable

Set the private key in your environment:

```bash
export PRIVATE_KEY=<YOUR_HEDERA_PRIVATE_KEY>

forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi
```

### Option 4: Use --interactive flag (for security)

If you don't want to put the private key in the command line:

```bash
forge script script/Deploy.s.sol \
  --rpc-url hedera-testnet \
  --broadcast \
  --legacy \
  --ffi \
  --interactive
```

This will prompt you to enter the private key securely.

## Getting Your Hedera EVM Address

If you have a Hedera account ID (e.g., `0.0.1234`), you need to convert it to an EVM address:

1. **Using Hedera SDK** (Node.js):
```javascript
const { AccountId } = require("@hashgraph/sdk");
const accountId = AccountId.fromString("0.0.1234");
const evmAddress = accountId.toSolidityAddress();
console.log(evmAddress); // 0x...
```

2. **Using HashScan**: 
   - Go to https://hashscan.io/testnet
   - Search for your account ID
   - The EVM address is shown in the account details

3. **Using cast** (if you have the private key):
```bash
cast wallet address --private-key <YOUR_PRIVATE_KEY>
```

## Important Notes

1. **HBAR Balance**: Your Hedera account must have sufficient HBAR for deployment fees
   - Get testnet HBAR from: https://portal.hedera.com/
   - You'll need approximately 3-5 HBAR for deploying all contracts

2. **Private Key Format**: 
   - **Hex format** (recommended): `0x` followed by 64 hex characters (e.g., `0x1234...abcd`)
   - **DER format**: Starts with `302e...` (Hedera's native format)
   - Foundry works best with hex format
   - If you have DER format, you can use it directly or convert to hex

3. **Security**: 
   - Never commit private keys to git
   - Use environment variables or `--interactive` flag for production
   - Consider using a dedicated deployment account (not your main account)

4. **Account Setup**: Make sure your account is properly funded:
   - Check balance on HashScan: https://hashscan.io/testnet
   - Search for your account ID or EVM address

## After Successful Deployment

Once deployment succeeds, you should see:
- Transaction hashes (not null)
- Contracts verified on HashScan
- Deployment file updated with actual addresses

Then run:
```bash
# Generate TypeScript ABIs for frontend
node scripts-js/generateTsAbis.js
```

This will update `packages/nextjs/contracts/deployedContracts.ts` with the Hedera contract addresses.

