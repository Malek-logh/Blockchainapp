"use client"

import { useState } from "react"
import Link from "next/link"
import { useContract } from "@/hooks/useContract"
import { useWallet } from "@/hooks/useWallet"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { ErrorMessage } from "@/components/ui/error-message"

export default function TestPage() {
  const { testContract, loading, error } = useContract()
  const { isConnected, account, provider } = useWallet()
  const [testResult, setTestResult] = useState<string | null>(null)
  const [testError, setTestError] = useState<string | null>(null)
  const [connectionInfo, setConnectionInfo] = useState<any>(null)

  const runContractTest = async () => {
    setTestError(null)
    setTestResult(null)

    try {
      const result = await testContract()
      setTestResult(result)
    } catch (error: any) {
      setTestError(error.message || "Contract test failed")
    }
  }

  const checkConnection = async () => {
    if (!provider) {
      setConnectionInfo({ error: "No provider available" })
      return
    }

    try {
      const network = await provider.getNetwork()
      const blockNumber = await provider.getBlockNumber()

      setConnectionInfo({
        network: {
          name: network.name,
          chainId: Number(network.chainId),
        },
        blockNumber,
        contractAddress: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS,
        rpcUrl: process.env.NEXT_PUBLIC_RPC_URL,
      })
    } catch (error: any) {
      setConnectionInfo({ error: error.message })
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Contract Connection Test</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Test your connection to the RealEstate smart contract and verify that everything is working correctly.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-center">
        <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
          ← Back to Properties
        </Link>
      </div>

      {/* Connection Status */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Connection Status</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Wallet Connected:</span>
            <span
              className={`px-2 py-1 rounded-full text-sm font-medium ${
                isConnected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              {isConnected ? "Yes" : "No"}
            </span>
          </div>

          {isConnected && (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Account:</span>
              <span className="font-mono text-sm text-gray-600">{account}</span>
            </div>
          )}

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Contract Address:</span>
            <span className="font-mono text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "Not configured"}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">RPC URL:</span>
            <span className="font-mono text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_RPC_URL || "Not configured"}
            </span>
          </div>
        </div>

        <button
          onClick={checkConnection}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
        >
          Check Network Details
        </button>

        {connectionInfo && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Network Information:</h3>
            <pre className="text-sm text-gray-600 overflow-x-auto">{JSON.stringify(connectionInfo, null, 2)}</pre>
          </div>
        )}
      </div>

      {/* Contract Test */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Smart Contract Test</h2>

        <p className="text-gray-600 mb-6">
          Click the button below to call the contract's test() function. This will verify that your application can
          successfully communicate with the deployed smart contract.
        </p>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">Connect your wallet to test the smart contract connection.</p>
          </div>
        )}

        <button
          onClick={runContractTest}
          disabled={loading || !isConnected}
          className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2"
        >
          {loading ? (
            <>
              <LoadingSpinner className="h-5 w-5" />
              Testing Contract...
            </>
          ) : (
            "Test Contract Connection"
          )}
        </button>

        {testError && (
          <div className="mt-6">
            <ErrorMessage message={testError} onRetry={runContractTest} />
          </div>
        )}

        {testResult && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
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
                <h3 className="text-sm font-medium text-green-800">Contract Test Successful!</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>
                    Contract Response: <strong>"{testResult}"</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Troubleshooting */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Troubleshooting</h3>
        <div className="space-y-3 text-gray-700">
          <div>
            <h4 className="font-medium text-gray-900">Contract not responding?</h4>
            <ul className="mt-1 text-sm space-y-1 ml-4">
              <li>• Make sure your local blockchain (Hardhat/Ganache) is running</li>
              <li>• Verify the contract is deployed to the correct address</li>
              <li>• Check that the RPC URL matches your local blockchain</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">Wallet connection issues?</h4>
            <ul className="mt-1 text-sm space-y-1 ml-4">
              <li>• Make sure MetaMask is installed and unlocked</li>
              <li>• Switch to the correct network (usually localhost:8545)</li>
              <li>• Import accounts from your local blockchain if needed</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">Transaction failures?</h4>
            <ul className="mt-1 text-sm space-y-1 ml-4">
              <li>• Ensure you have enough ETH for gas fees</li>
              <li>• Check that the contract ABI matches the deployed contract</li>
              <li>• Verify the contract address in your environment variables</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
