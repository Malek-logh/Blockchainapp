"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { useContract } from "@/hooks/useContract"
import type { Property } from "@/types/contract"
import { formatEther, formatAddress } from "@/utils/ethereum"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import {ErrorMessage} from "@/components/ui/error-message"
import {TransactionHistory} from "@/components/transaction-history"
import {PropertyActions} from "@/components/property-actions"

export default function PropertyDetailsPage() {
  const params = useParams()
  const { contract, loading: contractLoading, getProperty } = useContract()

  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const propertyId = Number(params?.id)

  const loadProperty = async () => {
    if (!contract) {
      setError("Contract not initialized")
      return
    }
    if (isNaN(propertyId)) {
      setError("Invalid property ID")
      return
    }

    setError(null)
    setLoading(true)

    try {
      const data = await getProperty(propertyId)

      // normalize values from contract
      const normalized: Property = {
        id: Number(data.id),
        location: data.location,
        price: BigInt(data.price), // ✅ always bigint
        owner: data.owner,
        forSale: Boolean(data.forSale),
      }

      setProperty(normalized)
    } catch (err: any) {
      console.error(err)
      setError(err.message || "Failed to load property details")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProperty()
  }, [contract, propertyId])

  if (contractLoading || loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <LoadingSpinner className="mx-auto mb-4" />
          <p className="text-gray-600">Loading property details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/properties" className="text-blue-600 hover:text-blue-700 font-medium">
          ← Back to Properties
        </Link>
        <ErrorMessage message={error} onRetry={loadProperty} />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="space-y-4">
        <Link href="/properties" className="text-blue-600 hover:text-blue-700 font-medium">
          ← Back to Properties
        </Link>
        <div className="text-center py-12">
          <p className="text-gray-600">Property not found.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Navigation */}
      <Link href="/properties" className="text-blue-600 hover:text-blue-700 font-medium">
        ← Back to Properties
      </Link>

      {/* Property Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Property #{property.id}</h1>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              property.forSale ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
            }`}
          >
            {property.forSale ? "For Sale" : "Not for Sale"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Location</h3>
              <p className="text-lg font-semibold text-gray-900 mt-1">{property.location}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Price</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatEther(property.price)} ETH
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Owner</h3>
              <p className="text-lg font-mono font-semibold text-gray-900 mt-1">
                {formatAddress(property.owner)}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Status</h3>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                {property.forSale ? "Available for Purchase" : "Not Available"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Property Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <PropertyActions property={property} onUpdate={loadProperty} />
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <TransactionHistory propertyId={property.id} />
      </div>
    </div>
  )
}
