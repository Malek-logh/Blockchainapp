"use client"

import { useState, useEffect } from "react"
import { useContract } from "@/hooks/useContract"
import { PropertyList } from "@/components/property-list"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { ErrorMessage } from "@/components/ui/error-message"

export default function HomePage() {
  const { getPropertyCount, loading, error } = useContract()
  const [propertyCount, setPropertyCount] = useState<number | null>(null)
  const [countError, setCountError] = useState<string | null>(null)

  const loadPropertyCount = async () => {
    setCountError(null)
    try {
      const count = await getPropertyCount()
      setPropertyCount(count)
    } catch (error: any) {
      setCountError(error.message || "Failed to load property count")
    }
  }

  useEffect(() => {
    loadPropertyCount()
  }, [])

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Real Estate Properties</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Browse and manage properties on the blockchain. Connect your wallet to interact with smart contracts.
        </p>
      </div>

      {/* Property Count */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Total Properties</h2>
          {loading ? (
            <LoadingSpinner className="mx-auto" />
          ) : countError ? (
            <ErrorMessage message={countError} onRetry={loadPropertyCount} />
          ) : (
            <div className="text-3xl font-bold text-blue-600">{propertyCount}</div>
          )}
        </div>
      </div>

      {/* Property List */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">All Properties</h2>
        <PropertyList />
      </div>
    </div>
  )
}
