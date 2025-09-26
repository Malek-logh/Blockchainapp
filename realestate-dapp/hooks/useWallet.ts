"use client"

import { useState, useEffect } from "react"
import { ethers } from "ethers"

interface WalletState {
  account: string | null
  provider: ethers.BrowserProvider | null
  signer: ethers.JsonRpcSigner | null
  isConnecting: boolean
  error: string | null
}

export function useWallet() {
  const [walletState, setWalletState] = useState<WalletState>({
    account: null,
    provider: null,
    signer: null,
    isConnecting: false,
    error: null,
  })

  const connectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      setWalletState((prev) => ({ ...prev, error: "MetaMask is not installed" }))
      return
    }

    setWalletState((prev) => ({ ...prev, isConnecting: true, error: null }))

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send("eth_requestAccounts", [])
      const signer = await provider.getSigner()
      const account = await signer.getAddress()

      setWalletState({
        account,
        provider,
        signer,
        isConnecting: false,
        error: null,
      })
    } catch (error: any) {
      setWalletState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error.message || "Failed to connect wallet",
      }))
    }
  }

  const disconnectWallet = () => {
    setWalletState({
      account: null,
      provider: null,
      signer: null,
      isConnecting: false,
      error: null,
    })
  }

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window.ethereum !== "undefined") {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum)
          const accounts = await provider.listAccounts()

          if (accounts.length > 0) {
            const signer = await provider.getSigner()
            const account = await signer.getAddress()

            setWalletState({
              account,
              provider,
              signer,
              isConnecting: false,
              error: null,
            })
          }
        } catch (error) {
          console.error("Failed to check wallet connection:", error)
        }
      }
    }

    checkConnection()

    // Listen for account changes
    if (typeof window.ethereum !== "undefined") {
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet()
        } else {
          connectWallet()
        }
      })

      window.ethereum.on("chainChanged", () => {
        window.location.reload()
      })
    }

    return () => {
      if (typeof window.ethereum !== "undefined") {
        window.ethereum.removeAllListeners("accountsChanged")
        window.ethereum.removeAllListeners("chainChanged")
      }
    }
  }, [])

  return {
    ...walletState,
    connectWallet,
    disconnectWallet,
    isConnected: !!walletState.account,
  }
}
