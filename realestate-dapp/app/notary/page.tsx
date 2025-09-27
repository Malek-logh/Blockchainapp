"use client"

import { useState } from "react"
import Link from "next/link"
import { AddPropertyForm } from "@/components/add-property-form"
import { useWallet } from "@/hooks/useWallet"

export default function NotaryPage() {
  const { isConnected, account } = useWallet()
  const [refreshKey, setRefreshKey] = useState(0)

  const handlePropertyAdded = () => {
    // Trigger a refresh of any property lists
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Property Administration</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Add new properties to the blockchain. Only authorized notaries and administrators can register new properties.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-center">
        <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
          ← Back to Properties
        </Link>
      </div>

      {/* Connection Status */}
      {isConnected && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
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
                Connected as: <span className="font-mono font-medium">{account}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Property Form */}
      <AddPropertyForm onSuccess={handlePropertyAdded} />

      {/* Additional Information */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">How Property Registration Works</h3>
        <div className="space-y-3 text-gray-700">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
              1
            </div>
            <p>
              <strong>Property Creation:</strong> Fill out the form with property location and initial price.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
              2
            </div>
            <p>
              <strong>Blockchain Transaction:</strong> Your wallet will prompt you to confirm the transaction and pay
              gas fees.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
              3
            </div>
            <p>
              <strong>Ownership Assignment:</strong> You become the initial owner and can set the property for sale or
              transfer ownership.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
              4
            </div>
            <p>
              <strong>Public Record:</strong> The property becomes part of the immutable blockchain record with full
              transaction history.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
