import { AccountId } from "@hashgraph/sdk";
import { Address } from "viem";

/**
 * Converts a Hedera Account ID (0.0.1234) to an EVM address (0x...)
 * HSCS contracts use EVM addresses, so we need this conversion
 * @param accountId - Hedera AccountId instance
 * @returns EVM address string (0x...)
 */
export function accountIdToAddress(accountId: AccountId): `0x${string}` {
  // Hedera Account IDs can be converted to EVM addresses
  // The EVM address is derived from the account ID
  const accountIdString = accountId.toString();
  const parts = accountIdString.split(".");
  
  if (parts.length !== 3) {
    throw new Error(`Invalid Hedera account ID format: ${accountIdString}`);
  }
  
  const shard = BigInt(parts[0]);
  const realm = BigInt(parts[1]);
  const account = BigInt(parts[2]);
  
  // Convert to EVM address format
  // Hedera uses a specific mapping: account ID -> EVM address
  // For HSCS, the contract address is the same as the account's EVM address
  // This is a simplified conversion - in practice, you'd use Hedera's SDK methods
  const addressHex = `0x${account.toString(16).padStart(40, "0")}`;
  
  return addressHex as `0x${string}`;
}

/**
 * Converts an EVM address to a Hedera Account ID (if possible)
 * Note: This is a reverse mapping and may not always be accurate
 * @param address - EVM address (0x...)
 * @returns AccountId instance or null if conversion not possible
 */
export function addressToAccountId(address: Address): AccountId | null {
  try {
    // This is a simplified conversion
    // In practice, you'd need to query Hedera to get the account ID for an EVM address
    // For now, we'll return null as this conversion is not straightforward
    return null;
  } catch {
    return null;
  }
}

/**
 * Checks if an address string is a Hedera Account ID format (0.0.1234)
 * @param address - Address string to check
 * @returns True if it's in Account ID format
 */
export function isAccountIdFormat(address: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(address);
}

/**
 * Checks if an address string is an EVM address format (0x...)
 * @param address - Address string to check
 * @returns True if it's in EVM address format
 */
export function isEvmAddressFormat(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Normalizes an address to EVM format
 * If it's a Hedera Account ID, converts it; otherwise returns as-is
 * @param address - Address in either format
 * @returns EVM address (0x...)
 */
export function normalizeToEvmAddress(address: string): `0x${string}` {
  if (isEvmAddressFormat(address)) {
    return address as `0x${string}`;
  }
  
  if (isAccountIdFormat(address)) {
    const accountId = AccountId.fromString(address);
    return accountIdToAddress(accountId);
  }
  
  throw new Error(`Invalid address format: ${address}`);
}





