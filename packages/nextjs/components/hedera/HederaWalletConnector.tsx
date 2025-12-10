"use client";

import { Wallet } from "lucide-react";
import { useHederaWallet } from "~~/hooks/hedera/useHederaWallet";

export function HederaWalletConnector() {
  const { isConnected, connect, isHashPackAvailable, isBladeAvailable } = useHederaWallet();

  if (isConnected) {
    return null; // Don't show if already connected
  }

  return (
    <div className="glass-card p-6 mb-4">
      <div className="flex items-center gap-3 mb-4">
        <Wallet className="h-6 w-6 text-warning" />
        <h3 className="text-lg font-semibold text-base-content">Connect Hedera Wallet</h3>
      </div>
      <div className="space-y-3">
        {isHashPackAvailable && (
          <button
            onClick={() => connect("hashpack")}
            className="w-full px-4 py-3 rounded-lg bg-base-200/50 border border-base-300/50 hover:bg-base-300/50 text-base-content flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-semibold">HashPack</p>
                <p className="text-xs text-base-content/70">Recommended wallet</p>
              </div>
            </div>
            <span className="text-xs text-success">Available</span>
          </button>
        )}
        {isBladeAvailable && (
          <button
            onClick={() => connect("blade")}
            className="w-full px-4 py-3 rounded-lg bg-base-200/50 border border-base-300/50 hover:bg-base-300/50 text-base-content flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-semibold">Blade Wallet</p>
                <p className="text-xs text-base-content/70">Alternative wallet</p>
              </div>
            </div>
            <span className="text-xs text-success">Available</span>
          </button>
        )}
        <button
          onClick={() => connect("manual")}
          className="w-full px-4 py-3 rounded-lg bg-base-200/50 border border-base-300/50 hover:bg-base-300/50 text-base-content flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-base-300/50 flex items-center justify-center">
              <Wallet className="h-4 w-4 text-base-content/70" />
            </div>
            <div className="text-left">
              <p className="font-semibold">Enter Account ID</p>
              <p className="text-xs text-base-content/70">Manual entry (e.g., 0.0.1234)</p>
            </div>
          </div>
          <span className="text-xs text-base-content/50">Always available</span>
        </button>
      </div>
      {!isHashPackAvailable && !isBladeAvailable && (
        <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
          <p className="text-xs text-warning">
            💡 No wallet extensions detected. Install{" "}
            <a
              href="https://www.hashpack.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              HashPack
            </a>{" "}
            or{" "}
            <a
              href="https://bladewallet.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Blade
            </a>{" "}
            for better experience.
          </p>
        </div>
      )}
    </div>
  );
}

