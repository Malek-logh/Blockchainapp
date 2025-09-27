"use client"

import { useWallet } from "@/hooks/useWallet"
import { formatAddress } from "@/utils/ethereum"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export function WalletConnect() {
  const { account, isConnecting, error, connectWallet, disconnectWallet, isConnected } = useWallet()

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
          {formatAddress(account!)}
        </div>
        <button onClick={disconnectWallet} className="text-sm text-gray-600 hover:text-gray-800 underline">
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
      >
        {isConnecting ? (
          <>
            <LoadingSpinner className="h-4 w-4" />
            Connecting...
          </>
        ) : (
          "Connect Wallet"
        )}
      </button>
      {error && <p className="text-red-600 text-sm max-w-xs text-right">{error}</p>}
    </div>
  )
}
