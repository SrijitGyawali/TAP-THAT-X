"use client";

import { useState, useCallback } from "react";
import {
  Client,
  ContractExecuteTransaction,
  ContractFunctionParameters,
  TransactionReceipt,
  TransactionResponse,
  Hbar,
} from "@hashgraph/sdk";
import { Address } from "viem";
import { getHederaClient } from "~~/utils/hedera/client";
import { useHederaWallet } from "./useHederaWallet";

export interface ContractReadResult<T = any> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export interface ContractWriteResult {
  write: (functionName: string, params: ContractFunctionParameters, value?: bigint) => Promise<TransactionReceipt>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for interacting with Hedera smart contracts
 * @param contractAddress - Contract address in EVM format (0x...)
 */
export function useHederaContract(contractAddress: Address | null) {
  const { isConnected, accountId } = useHederaWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = useCallback(
    async <T = any>(
      functionName: string,
      params: ContractFunctionParameters,
    ): Promise<ContractReadResult<T>> => {
      const result: ContractReadResult<T> = {
        data: null,
        isLoading: true,
        error: null,
        refetch: async () => {},
      };

      if (!contractAddress) {
        result.error = "Contract address is not set";
        result.isLoading = false;
        return result;
      }

      try {
        const client = getHederaClient();
        const transaction = new ContractExecuteTransaction()
          .setContractId(contractAddress)
          .setFunction(functionName, params);

        const response: TransactionResponse = await transaction.execute(client);
        const receipt: TransactionReceipt = await response.getReceipt(client);

        // Extract return value from receipt
        // Note: This is simplified - actual return value extraction depends on the function
        result.data = receipt as unknown as T;
        result.isLoading = false;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Contract read failed";
        result.error = errorMessage;
        result.isLoading = false;
        console.error("Error reading contract:", err);
      }

      return result;
    },
    [contractAddress],
  );

  const write = useCallback(
    async (
      functionName: string,
      params: ContractFunctionParameters,
      value?: bigint,
      gasLimit?: number,
    ): Promise<TransactionReceipt> => {
      if (!contractAddress) {
        throw new Error("Contract address is not set");
      }

      if (!isConnected || !accountId) {
        throw new Error("Wallet is not connected");
      }

      setIsLoading(true);
      setError(null);

      try {
        const client = getHederaClient();
        const transaction = new ContractExecuteTransaction()
          .setContractId(contractAddress)
          .setFunction(functionName, params);

        if (value && value > 0n) {
          transaction.setPayableAmount(Hbar.fromTinybars(value.toString()));
        }

        if (gasLimit) {
          transaction.setGas(gasLimit);
        }

        // Sign with wallet (in production, this would use wallet connector)
        // For now, this is a placeholder - actual signing requires wallet integration
        const response: TransactionResponse = await transaction.execute(client);
        const receipt: TransactionReceipt = await response.getReceipt(client);

        setIsLoading(false);
        return receipt;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Contract write failed";
        setError(errorMessage);
        setIsLoading(false);
        console.error("Error writing to contract:", err);
        throw err;
      }
    },
    [contractAddress, isConnected, accountId],
  );

  return {
    read,
    write,
    isLoading,
    error,
    isConnected,
  };
}





