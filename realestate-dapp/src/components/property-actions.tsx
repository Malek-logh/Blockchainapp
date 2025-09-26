"use client"

import type React from "react"
import { useState } from "react"
import { ethers } from "ethers"
import { useWallet } from "@/hooks/useWallet"
import { useContract } from "@/hooks/useContract"
import type { Property } from "@/types/contract"
import { formatEther } from "@/utils/ethereum"
import { LoadingSpinner } from "./ui/loading-spinner"
import { ErrorMessage } from "./ui/error-message"

interface PropertyActionsProps {
  property: Property
  onUpdate: () => void
}

export function PropertyActions({ property, onUpdate }: PropertyActionsProps) {
  const { account, isConnected } = useWallet()
  const { contract, setForSale, buyProperty, loading, error } = useContract()
  const [salePrice, setSalePrice] = useState("")
  const [showSaleForm, setShowSaleForm] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const isOwner = isConnected && account?.toLowerCase() === property.owner.toLowerCase()
  const canBuy = isConnected && property.forSale && !isOwner

  const handleSetForSale = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!salePrice) return

    setActionError(null)
    try {
      await setForSale(property.id, salePrice)
      setShowSaleForm(false)
      setSalePrice("")
      onUpdate()
    } catch (error: any) {
      setActionError(error.message || "Failed to set property for sale")
    }
  }

  const handleBuyProperty = async () => {
    setActionError(null)
    try {
      if (!contract) throw new Error("Contract not loaded")

      // Debug logs
      const propOnChain = await contract.getProperty(property.id)
      console.log("Property from contract:", propOnChain)

      const priceInEth = formatEther(property.price)
      console.log("Sending value (ETH):", priceInEth)
      console.log("Sending value (Wei):", ethers.parseEther(property.price.toString()))

      // Call the helper that sends the transaction
      await buyProperty(property.id, property.price)

      onUpdate()
    } catch (error: any) {
      console.error("Buy property error:", error)
      setActionError(error.message || "Failed to buy property")
    }
  }

  if (!isConnected) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">Connect your wallet to interact with this property.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Actions</h3>

      {actionError && <ErrorMessage message={actionError} />}

      {/* Owner Actions */}
      {isOwner && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-3">Owner Actions</h4>

          {!property.forSale ? (
            <div>
              {!showSaleForm ? (
                <button
                  onClick={() => setShowSaleForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  Set for Sale
                </button>
              ) : (
                <form onSubmit={handleSetForSale} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sale Price (ETH)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.0"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={loading || !salePrice}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <LoadingSpinner className="h-4 w-4" />
                          Setting...
                        </>
                      ) : (
                        "Confirm Sale"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSaleForm(false)
                        setSalePrice("")
                      }}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <p className="text-blue-800">
              This property is currently listed for sale at {formatEther(property.price)} ETH.
            </p>
          )}
        </div>
      )}

      {/* Buyer Actions */}
      {canBuy && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-900 mb-3">Buy This Property</h4>
          <div className="space-y-3">
            <p className="text-green-800">
              Price: <span className="font-bold">{formatEther(property.price)} ETH</span>
            </p>
            <button
              onClick={handleBuyProperty}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner className="h-4 w-4" />
                  Processing...
                </>
              ) : (
                "Buy Property"
              )}
            </button>
          </div>
        </div>
      )}

      {/* No Actions Available */}
      {!isOwner && !canBuy && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-gray-600">
            {property.forSale
              ? "You cannot buy your own property."
              : "This property is not currently for sale."}
          </p>
        </div>
      )}
    </div>
  )
}
