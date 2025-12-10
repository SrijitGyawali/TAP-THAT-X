import { ContractFunctionParameters } from "@hashgraph/sdk";
import { encodeFunctionData, Address } from "viem";
import { Abi } from "viem";

/**
 * Converts function arguments to Hedera ContractFunctionParameters
 * This is a simplified version - in production, you'd parse the ABI to determine types
 */
export function createContractFunctionParameters(
  functionName: string,
  args: any[],
): ContractFunctionParameters {
  const params = new ContractFunctionParameters();

  // Add arguments based on their types
  // This is simplified - in production, you'd parse the ABI to determine types
  for (const arg of args) {
    if (typeof arg === "string" && arg.startsWith("0x") && arg.length === 42) {
      // Address type
      params.addAddress(arg as Address);
    } else if (typeof arg === "string" && arg.startsWith("0x") && arg.length === 66) {
      // bytes32 type
      params.addBytes32(arg as `0x${string}`);
    } else if (typeof arg === "string" && arg.startsWith("0x")) {
      // bytes type
      params.addBytes(arg as `0x${string}`);
    } else if (typeof arg === "bigint" || typeof arg === "number") {
      // uint256 or int256 type
      params.addUint256(BigInt(arg));
    } else if (Array.isArray(arg)) {
      // Array type - handle based on first element type
      if (arg.length > 0 && typeof arg[0] === "string" && arg[0].startsWith("0x") && arg[0].length === 42) {
        params.addAddressArray(arg as Address[]);
      } else {
        params.addUint256Array(arg.map(a => BigInt(a)));
      }
    } else {
      // Default to string
      params.addString(String(arg));
    }
  }

  return params;
}

/**
 * Encodes function call using viem (for EVM-compatible encoding)
 * Then converts to Hedera format if needed
 */
export function encodeFunctionCallForHedera(
  abi: Abi,
  functionName: string,
  args: any[],
): `0x${string}` {
  // Hedera HSCS uses the same ABI encoding as EVM
  return encodeFunctionData({
    abi,
    functionName,
    args,
  });
}










