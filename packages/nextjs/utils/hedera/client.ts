import { Client, AccountId, PrivateKey } from "@hashgraph/sdk";

export type HederaNetwork = "testnet" | "mainnet";

/**
 * Creates a Hedera client for the specified network
 * @param network - "testnet" or "mainnet"
 * @returns Configured Hedera Client instance
 */
export function createHederaClient(network: HederaNetwork = "testnet"): Client {
  if (network === "testnet") {
    return Client.forTestnet();
  } else {
    return Client.forMainnet();
  }
}

/**
 * Gets the current Hedera network from environment or defaults to testnet
 * @returns Hedera network string
 */
export function getHederaNetwork(): HederaNetwork {
  const network = process.env.HEDERA_NETWORK || process.env.NEXT_PUBLIC_HEDERA_NETWORK || "testnet";
  return network === "mainnet" ? "mainnet" : "testnet";
}

/**
 * Gets the Hedera chain ID based on network
 * @returns Chain ID (296 for testnet, 295 for mainnet)
 */
export function getHederaChainId(): number {
  const network = getHederaNetwork();
  return network === "testnet" ? 296 : 295;
}

/**
 * Creates a Hedera client using environment configuration
 * @returns Configured Hedera Client instance
 */
export function getHederaClient(): Client {
  const network = getHederaNetwork();
  return createHederaClient(network);
}

/**
 * Parses a Hedera account ID from string format (0.0.1234)
 * @param accountIdString - Account ID in string format
 * @returns AccountId instance
 */
export function parseAccountId(accountIdString: string): AccountId {
  try {
    return AccountId.fromString(accountIdString);
  } catch (error) {
    throw new Error(`Invalid Hedera account ID format: ${accountIdString}`);
  }
}

/**
 * Parses a Hedera private key from string format
 * @param privateKeyString - Private key in string format (DER or hex)
 * @returns PrivateKey instance
 */
export function parsePrivateKey(privateKeyString: string): PrivateKey {
  try {
    // Try DER format first (common Hedera format)
    if (privateKeyString.startsWith("302e")) {
      return PrivateKey.fromString(privateKeyString);
    }
    // Try hex format
    return PrivateKey.fromString(privateKeyString);
  } catch (error) {
    throw new Error(`Invalid Hedera private key format: ${privateKeyString}`);
  }
}

/**
 * Gets the relayer account ID from environment
 * @returns AccountId instance
 */
export function getRelayerAccountId(): AccountId {
  const accountIdString = process.env.HEDERA_RELAYER_ACCOUNT_ID;
  if (!accountIdString) {
    throw new Error("HEDERA_RELAYER_ACCOUNT_ID environment variable is not set");
  }
  return parseAccountId(accountIdString);
}

/**
 * Gets the relayer private key from environment
 * @returns PrivateKey instance
 */
export function getRelayerPrivateKey(): PrivateKey {
  const privateKeyString = process.env.HEDERA_RELAYER_PRIVATE_KEY;
  if (!privateKeyString) {
    throw new Error("HEDERA_RELAYER_PRIVATE_KEY environment variable is not set");
  }
  return parsePrivateKey(privateKeyString);
}

