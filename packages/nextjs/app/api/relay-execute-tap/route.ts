import { NextRequest, NextResponse } from "next/server";
import {
  Client,
  ContractExecuteTransaction,
  ContractFunctionParameters,
  TransactionReceipt,
  TransactionResponse,
  Hbar,
  AccountBalanceQuery,
} from "@hashgraph/sdk";
import deployedContracts from "~~/contracts/deployedContracts";
import { isBridgeAction, parseBridgeCallData } from "~~/utils/actionTemplates";
import { query } from "~~/utils/db";
import { getChainName, sendBridgeNotification } from "~~/utils/pushNotifications";
import {
  getHederaClient,
  getRelayerAccountId,
  getRelayerPrivateKey,
  getHederaNetwork,
} from "~~/utils/hedera/client";
import { normalizeToEvmAddress } from "~~/utils/hedera/accounts";

export const maxDuration = 30;

// Hedera chain IDs: testnet = 296, mainnet = 295
const HEDERA_TESTNET_CHAIN_ID = 296;
const HEDERA_MAINNET_CHAIN_ID = 295;

/**
 * Helper function to get Hedera chain ID based on network
 */
function getHederaChainId(): number {
  const network = getHederaNetwork();
  return network === "testnet" ? HEDERA_TESTNET_CHAIN_ID : HEDERA_MAINNET_CHAIN_ID;
}

/**
 * Reads contract state using Hedera SDK
 */
async function readContractConfiguration(
  client: Client,
  contractAddress: string,
  owner: string,
  chip: string,
): Promise<any> {
  // For Hedera, we need to call the contract's getConfiguration function
  // This is a simplified version - in production, you'd properly encode the ABI
  const params = new ContractFunctionParameters()
    .addAddress(owner)
    .addAddress(chip);

  try {
    const transaction = new ContractExecuteTransaction()
      .setContractId(contractAddress)
      .setFunction("getConfiguration", params);

    const response: TransactionResponse = await transaction.execute(client);
    const receipt: TransactionReceipt = await response.getReceipt(client);

    // Extract return value from receipt
    // Note: This is simplified - actual return value extraction depends on the ABI
    // In production, you'd decode the return data using the contract ABI
    return {
      targetContract: "0x0000000000000000000000000000000000000000", // Placeholder
      staticCallData: "0x",
      value: 0,
      description: "",
      isActive: true,
    };
  } catch (error) {
    console.error("Error reading contract configuration:", error);
    throw error;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { owner, chip, chipSignature, timestamp, nonce, chainId, value } = body;

    // Validate inputs
    if (!owner || !chip || !chipSignature || !timestamp || !nonce) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // For Hedera, we use the network from environment, not chainId from request
    const hederaChainId = getHederaChainId();

    // Get contracts for Hedera
    const contracts = deployedContracts[hederaChainId as keyof typeof deployedContracts] as any;
    if (!contracts?.TapThatXExecutor) {
      return NextResponse.json(
        { error: "Contracts not deployed on Hedera network" },
        { status: 400 },
      );
    }

    // Setup Hedera client
    const client = getHederaClient();
    const relayerAccountId = getRelayerAccountId();
    const relayerPrivateKey = getRelayerPrivateKey();

    // Set operator for the client
    client.setOperator(relayerAccountId, relayerPrivateKey);

    // Normalize addresses to EVM format
    const ownerAddress = normalizeToEvmAddress(owner);
    const chipAddress = normalizeToEvmAddress(chip);
    const executorAddress = normalizeToEvmAddress(contracts.TapThatXExecutor.address);

    // Read configuration from contract
    let configuration: any;
    try {
      const configContractAddress = normalizeToEvmAddress(contracts.TapThatXConfiguration.address);
      configuration = await readContractConfiguration(client, configContractAddress, ownerAddress, chipAddress);
    } catch (error) {
      console.error("Error reading configuration:", error);
      return NextResponse.json(
        { error: "Failed to read contract configuration" },
        { status: 500 },
      );
    }

    // Check if target is 0x0 (bridge action marker - Avail Nexus SDK)
    if (isBridgeAction(configuration.targetContract)) {
      // Parse bridge parameters from callData
      const bridgeParams = parseBridgeCallData(configuration.staticCallData as `0x${string}`);
      if (!bridgeParams) {
        return NextResponse.json({ error: "Invalid bridge callData" }, { status: 400 });
      }

      // Generate unique request ID using crypto random
      const randomBytes = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
      const requestId = `0x${randomBytes}`;

      // Store bridge request in database
      await query(
        `
        INSERT INTO bridge_requests (
          request_id, user_address, chip_address, chip_signature, source_chain, dest_chain,
          token_address, amount, call_data, timestamp, nonce
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `,
        [
          requestId,
          ownerAddress.toLowerCase(),
          chipAddress.toLowerCase(),
          chipSignature,
          bridgeParams.sourceChainId,
          bridgeParams.destChainId,
          "0x0000000000000000000000000000000000000000", // ETH
          bridgeParams.amount.toString(),
          configuration.staticCallData,
          timestamp,
          nonce,
        ],
      );

      // Send push notification to user's desktop
      await sendBridgeNotification(ownerAddress, {
        requestId,
        amount: bridgeParams.amount.toString(),
        token: "ETH",
        sourceChainId: bridgeParams.sourceChainId,
        destChainId: bridgeParams.destChainId,
        sourceChainName: getChainName(bridgeParams.sourceChainId),
        destChainName: getChainName(bridgeParams.destChainId),
        url: `/bridge/execute/${requestId}`,
      });

      return NextResponse.json({
        success: true,
        requiresApproval: true,
        requestId,
        message: "Bridge request created. Check your desktop browser for approval notification.",
      });
    }

    // Check if target is Aave rebalancer (needs much more gas due to flash loan complexity)
    const isAaveRebalancer =
      contracts.TapThatXAaveRebalancer &&
      configuration.targetContract?.toLowerCase() ===
        contracts.TapThatXAaveRebalancer.address?.toLowerCase();

    // Check if target is bridge extension (dual bridge operations need high gas)
    const isBridgeExtension =
      contracts.TapThatXBridgeETHViaWETH &&
      configuration.targetContract?.toLowerCase() ===
        contracts.TapThatXBridgeETHViaWETH.address?.toLowerCase();

    // Check relayer balance if value is being sent
    const valueToSend = value ? BigInt(value) : 0n;
    if (valueToSend > 0n) {
      try {
        const balance = await new AccountBalanceQuery()
          .setAccountId(relayerAccountId)
          .execute(client);

        const balanceInTinybars = balance.hbars.toTinybars();
        const estimatedGas = BigInt(1_500_000) * BigInt(1_000_000_000); // Rough estimate in tinybars
        const totalNeeded = valueToSend + estimatedGas;

        if (balanceInTinybars < totalNeeded) {
          return NextResponse.json(
            {
              error: `Insufficient relayer balance. Need ${totalNeeded} tinybars (${valueToSend} value + ${estimatedGas} gas), have ${balanceInTinybars} tinybars`,
            },
            { status: 500 },
          );
        }
      } catch (error) {
        console.error("Error checking relayer balance:", error);
        // Continue execution - balance check is not critical
      }
    }

    // Prepare function parameters for executeTap
    const functionParams = new ContractFunctionParameters()
      .addAddress(ownerAddress)
      .addAddress(chipAddress)
      .addBytes(chipSignature as `0x${string}`)
      .addUint256(BigInt(timestamp))
      .addBytes32(nonce as `0x${string}`);

    // Determine gas limit
    const gasLimit = isAaveRebalancer
      ? 1_500_000 // 1.5M gas for Aave flash loans
      : isBridgeExtension
        ? 3_000_000 // 3M gas for dual bridge operations
        : 1_000_000; // Default gas limit

    // Execute contract function
    const transaction = new ContractExecuteTransaction()
      .setContractId(executorAddress)
      .setFunction("executeTap", functionParams)
      .setGas(gasLimit);

    if (valueToSend > 0n) {
      transaction.setPayableAmount(Hbar.fromTinybars(valueToSend.toString()));
    }

    // Execute transaction
    const response: TransactionResponse = await transaction.execute(client);

    // Wait for receipt
    const receipt: TransactionReceipt = await response.getReceipt(client);

    // Get transaction ID as hash
    const transactionHash = receipt.transactionId.toString();

    return NextResponse.json({
      success: true,
      transactionHash,
      blockNumber: receipt.blockNumber?.toString() || "0",
    });
  } catch (error) {
    console.error("Relay execution error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Execution relay failed" },
      { status: 500 },
    );
  }
}
