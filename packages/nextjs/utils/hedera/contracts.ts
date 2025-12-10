import {
  Client,
  ContractExecuteTransaction,
  ContractFunctionParameters,
  TransactionReceipt,
  TransactionResponse,
  TransactionReceiptQuery,
  Hbar,
} from "@hashgraph/sdk";
import { Address, Hex } from "viem";

/**
 * Executes a contract function call on Hedera
 * @param client - Hedera client instance
 * @param contractAddress - Contract address (EVM format: 0x...)
 * @param functionName - Function name to call
 * @param params - Function parameters
 * @param value - HBAR value to send (optional)
 * @param gasLimit - Gas limit for the transaction (optional)
 * @returns Transaction receipt
 */
export async function executeContractFunction(
  client: Client,
  contractAddress: Address,
  functionName: string,
  params: ContractFunctionParameters,
  value?: bigint,
  gasLimit?: number,
): Promise<TransactionReceipt> {
  const transaction = new ContractExecuteTransaction()
    .setContractId(contractAddress)
    .setFunction(functionName, params);

  if (value && value > 0n) {
    transaction.setPayableAmount(Hbar.fromTinybars(value.toString()));
  }

  if (gasLimit) {
    transaction.setGas(gasLimit);
  }

  const response: TransactionResponse = await transaction.execute(client);
  const receipt: TransactionReceipt = await response.getReceipt(client);

  return receipt;
}

/**
 * Encodes function call data for Hedera contract execution
 * Note: Hedera HSCS uses the same ABI encoding as EVM
 * @param functionName - Function name
 * @param params - Function parameters
 * @returns Encoded call data
 */
export function encodeFunctionCall(
  functionName: string,
  params: ContractFunctionParameters,
): Hex {
  // Hedera uses the same ABI encoding as EVM
  // The ContractFunctionParameters handles encoding internally
  // This is a placeholder - actual encoding happens in ContractExecuteTransaction
  return "0x" as Hex;
}

/**
 * Estimates gas for a contract function call
 * @param client - Hedera client instance
 * @param contractAddress - Contract address
 * @param functionName - Function name
 * @param params - Function parameters
 * @returns Estimated gas limit
 */
export async function estimateGas(
  client: Client,
  contractAddress: Address,
  functionName: string,
  params: ContractFunctionParameters,
): Promise<number> {
  // Hedera doesn't use gas estimation the same way as EVM
  // Instead, it uses fee estimation
  // For now, return a default gas limit
  // In production, you'd query the network for fee estimates
  return 1_500_000; // Default gas limit
}

/**
 * Reads contract state (view function)
 * @param client - Hedera client instance
 * @param contractAddress - Contract address
 * @param functionName - Function name
 * @param params - Function parameters
 * @returns Function return value
 */
export async function readContract(
  client: Client,
  contractAddress: Address,
  functionName: string,
  params: ContractFunctionParameters,
): Promise<Uint8Array> {
  const transaction = new ContractExecuteTransaction()
    .setContractId(contractAddress)
    .setFunction(functionName, params);

  const response: TransactionResponse = await transaction.execute(client);
  const receipt: TransactionReceipt = await response.getReceipt(client);

  // Extract return value from receipt
  // Note: This is simplified - actual return value extraction depends on the function
  return new Uint8Array();
}

/**
 * Waits for a transaction receipt
 * @param client - Hedera client instance
 * @param transactionId - Transaction ID string
 * @returns Transaction receipt
 */
export async function waitForTransactionReceipt(
  client: Client,
  transactionId: string,
): Promise<TransactionReceipt> {
  // Parse transaction ID and get receipt
  // Hedera transaction IDs are in format: 0.0.1234@1234567890.123456789
  const receipt = await new TransactionReceiptQuery()
    .setTransactionId(transactionId)
    .execute(client);

  return receipt;
}

