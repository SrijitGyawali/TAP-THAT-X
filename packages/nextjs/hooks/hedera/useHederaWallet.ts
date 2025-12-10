"use client";

import { useState, useEffect, useCallback } from "react";
import { AccountId } from "@hashgraph/sdk";

export interface HederaWallet {
  accountId: AccountId | null;
  address: string | null;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

/**
 * Hook for connecting to Hedera wallets (HashPack, Blade, etc.)
 * Note: This is a simplified implementation. In production, you'd integrate
 * with actual wallet connectors like @hashgraph/hedera-wallet-connector
 */
export function useHederaWallet(): HederaWallet {
  const [accountId, setAccountId] = useState<AccountId | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Check if wallet is already connected (e.g., from previous session)
    const storedAccountId = typeof window !== "undefined" ? localStorage.getItem("hedera_account_id") : null;
    if (storedAccountId) {
      try {
        const account = AccountId.fromString(storedAccountId);
        setAccountId(account);
        setAddress(account.toSolidityAddress());
        setIsConnected(true);
      } catch (error) {
        console.error("Failed to restore Hedera wallet connection:", error);
      }
    }
  }, []);

  const connect = useCallback(async () => {
    try {
      // Check if HashPack is available
      if (typeof window !== "undefined" && (window as any).hashpack) {
        const hashpack = (window as any).hashpack;
        const result = await hashpack.request({
          method: "connect",
        });

        if (result?.accountId) {
          const account = AccountId.fromString(result.accountId);
          const evmAddress = account.toSolidityAddress();

          setAccountId(account);
          setAddress(evmAddress);
          setIsConnected(true);

          localStorage.setItem("hedera_account_id", result.accountId);
        }
      } else {
        // Fallback: prompt for account ID (for development/testing)
        const accountIdString = prompt("Enter Hedera Account ID (e.g., 0.0.1234):");
        if (accountIdString) {
          const account = AccountId.fromString(accountIdString);
          const evmAddress = account.toSolidityAddress();

          setAccountId(account);
          setAddress(evmAddress);
          setIsConnected(true);

          localStorage.setItem("hedera_account_id", accountIdString);
        }
      }
    } catch (error) {
      console.error("Failed to connect Hedera wallet:", error);
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccountId(null);
    setAddress(null);
    setIsConnected(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("hedera_account_id");
    }
  }, []);

  return {
    accountId,
    address,
    isConnected,
    connect,
    disconnect,
  };
}





