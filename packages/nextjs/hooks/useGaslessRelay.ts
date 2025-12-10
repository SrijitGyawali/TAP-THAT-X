import { getHederaNetwork } from "~~/utils/hedera/client";

/**
 * Hook for gasless relay execution on Hedera
 * Note: For Hedera, we use network from environment, not chainId from wallet
 */
export function useGaslessRelay() {
  const relayExecuteTap = async (executeData: {
    owner: string;
    chip: string;
    chipSignature: string;
    timestamp: number;
    nonce: string;
    value?: bigint;
  }) => {
    // For Hedera, we don't need chainId from wallet
    // The network is determined by HEDERA_NETWORK environment variable
    const response = await fetch("/api/relay-execute-tap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...executeData,
        value: executeData.value?.toString(),
        // chainId is optional for Hedera - backend will use HEDERA_NETWORK env var
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Execution relay failed");
    }

    return await response.json();
  };

  return { relayExecuteTap };
}
