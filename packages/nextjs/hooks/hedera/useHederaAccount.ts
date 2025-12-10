"use client";

import { useState, useEffect } from "react";
import { Client, AccountBalanceQuery, AccountId, Hbar } from "@hashgraph/sdk";
import { getHederaClient } from "~~/utils/hedera/client";
import { useHederaWallet } from "./useHederaWallet";

export interface HederaAccountInfo {
  balance: Hbar | null;
  balanceInHbar: string | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for fetching Hedera account information
 */
export function useHederaAccount(): HederaAccountInfo {
  const { accountId, isConnected } = useHederaWallet();
  const [balance, setBalance] = useState<Hbar | null>(null);
  const [balanceInHbar, setBalanceInHbar] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected || !accountId) {
      setBalance(null);
      setBalanceInHbar(null);
      return;
    }

    const fetchBalance = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const client = getHederaClient();
        const accountBalance = await new AccountBalanceQuery()
          .setAccountId(accountId)
          .execute(client);

        setBalance(accountBalance.hbars);
        setBalanceInHbar(accountBalance.hbars.toString());
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch account balance";
        setError(errorMessage);
        console.error("Error fetching Hedera account balance:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBalance();

    // Poll for balance updates every 30 seconds
    const interval = setInterval(fetchBalance, 30000);

    return () => clearInterval(interval);
  }, [accountId, isConnected]);

  return {
    balance,
    balanceInHbar,
    isLoading,
    error,
  };
}










