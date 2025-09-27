"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useContract } from "@/hooks/useContract"
import { LoadingSpinner } from "./ui/loading-spinner"
import { ErrorMessage } from "./ui/error-message"

interface AddPropertyFormProps {
  onSuccess?: () => void
}

export function AddPropertyForm({ onSuccess }: AddPropertyFormProps) {
  
  const { addProperty, loading, error, isConnected, account, contract, getNotary } = useContract()
  const [formData, setFormData] = useState({ location: "", price: "" })
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [notary, setNotary] = useState<string | null>(null)

  // Fetch notary only when contract is ready and wallet is connected
   useEffect(() => {
    if (!contract || !isConnected) return

    const fetchNotary = async () => {
      try {
        const n = await getNotary()
        setNotary(n?.trim()?.toLowerCase() || null)
        console.log("Notary from contract:", n)
      } catch (err) {
        console.error("Failed to fetch notary:", err)
      }
    }

    fetchNotary()
  }, [contract, isConnected, getNotary])

  // Ensure both account and notary are strings, trimmed, and lowercased
  const normalizedAccount = typeof account === "string" ? account.trim().toLowerCase() : null
  const isNotary = normalizedAccount && notary && normalizedAccount === notary
  console.log("Connected account:", normalizedAccount)
  console.log("isNotary?", isNotary)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setSuccess(false)

    if (!formData.location.trim()) {
      setFormError("Location is required")
      return
    }

    if (!formData.price || Number.parseFloat(formData.price) <= 0) {
      setFormError("Valid price is required")
      return
    }

    if (!isNotary) {
      setFormError("Only the notary account can add properties")
      return
    }

    try {
      await addProperty(formData.location.trim(), formData.price)
      setSuccess(true)
      setFormData({ location: "", price: "" })
      onSuccess?.()
    } catch (err: any) {
      setFormError(err.message || "Failed to add property")
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFormError(null)
    setSuccess(false)
  }

  if (!isConnected) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Wallet Connection Required</h3>
        <p className="text-yellow-700">Please connect your wallet to add new properties to the blockchain.</p>
      </div>
    )
  }

  if (!isNotary) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-800 mb-2">Access Denied</h3>
        <p className="text-red-700">Only the notary account can add new properties.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Property</h2>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-800">
                Property added successfully! It may take a moment to appear in the listings.
              </p>
            </div>
          </div>
        </div>
      )}

      {formError && <ErrorMessage message={formError} />}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
            Property Location *
          </label>
          <input
            type="text"
            id="location"
            value={formData.location}
            onChange={(e) => handleInputChange("location", e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="e.g., 123 Main Street, New York, NY"
            required
          />
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
            Initial Price (ETH) *
          </label>
          <input
            type="number"
            id="price"
            step="0.001"
            min="0"
            value={formData.price}
            onChange={(e) => handleInputChange("price", e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="0.0"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !formData.location.trim() || !formData.price}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? (
            <>
              <LoadingSpinner className="h-5 w-5" />
              Adding Property...
            </>
          ) : (
            "Add Property"
          )}
        </button>
      </form>
    </div>
  )
}
