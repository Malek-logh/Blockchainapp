"use client"

import { useState, useEffect } from "react"
import { useContract } from "@/hooks/useContract"
import type { Transaction } from "@/types/contract"
import { formatEther, formatAddress } from "@/utils/ethereum"
import { LoadingSpinner } from "./ui/loading-spinner"
import { ErrorMessage } from "./ui/error-message"

interface TransactionHistoryProps {
  propertyId: number
}

export function TransactionHistory({ propertyId }: TransactionHistoryProps) {
  const { getTransactionHistory, loading } = useContract()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadTransactions = async () => {
    setError(null)
    try {
      const history = await getTransactionHistory(propertyId)
      setTransactions(history)
    } catch (error: any) {
      setError(error.message || "Failed to load transaction history")
    }
  }

  useEffect(() => {
    loadTransactions()
  }, [propertyId])

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={loadTransactions} />
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No transaction history available for this property.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
      <div className="space-y-3">
        {transactions.map((transaction, index) => (
          <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="text-sm text-gray-600">From:</span>
                <p className="font-mono text-sm font-medium">{formatAddress(transaction.from)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">To:</span>
                <p className="font-mono text-sm font-medium">{formatAddress(transaction.to)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Price:</span>
                <p className="font-medium">{formatEther(transaction.price)} ETH</p>
              </div>
            </div>
            <div className="mt-2">
              <span className="text-sm text-gray-600">Date:</span>
              <p className="text-sm">{new Date(transaction.timestamp * 1000).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
