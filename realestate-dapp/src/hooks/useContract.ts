"use client"

import { useState, useMemo } from "react"
import { ethers, Contract } from "ethers"
import { useWallet } from "@/hooks/useWallet"
import type { Property, Transaction } from "@/types/contract"
import contractABI from "@/contracts/realestate.abi.json"

type RealEstateContract = Contract & {
  addProperty(location: string, price: bigint): Promise<any>
  setForSale(id: number, price: bigint): Promise<any>
  buyProperty(id: number, overrides?: { value: bigint }): Promise<any>
  getPropertyCount(): Promise<bigint>
  getProperty(id: number): Promise<[bigint, string, bigint, string, boolean]>
  getTransactionHistory(id: number): Promise<any[]>
  notary(): Promise<string>
  test(): Promise<string>
}

export function useContract() {
  const { provider, signer, isConnected, account: walletAccount } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const account = walletAccount?.toLowerCase() || null

  const contract = useMemo(() => {
    if (!provider) return null
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
    if (!contractAddress) {
      console.error("Contract address missing in .env")
      return null
    }
    return new ethers.Contract(contractAddress, contractABI, signer || provider) as RealEstateContract
  }, [provider, signer])

  const handleError = (err: any) => {
    console.error("Contract error:", err)
    if (err.reason) return err.reason
    if (err.message) return err.message
    if (err.data?.message) return err.data.message
    return "Transaction failed"
  }

  // ----------------------------
  // Contract functions
  // ----------------------------

  const getPropertyCount = async (): Promise<number> => {
    if (!contract) throw new Error("Contract not loaded")
    setLoading(true)
    setError(null)
    try {
      const count = await contract.getPropertyCount()
      return Number(count)
    } catch (err: any) {
      const msg = handleError(err)
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

  const getProperty = async (id: number): Promise<Property> => {
    if (!contract) throw new Error("Contract not loaded")
    setLoading(true)
    setError(null)
    try {
      const res = await contract.getProperty(id)
      return {
        id: Number(res[0]),
        location: res[1],
        price: res[2] as bigint,
        owner: res[3],
        forSale: res[4],
      }
    } catch (err: any) {
      const msg = handleError(err)
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

const getTransactionHistory = async (id: number): Promise<Transaction[]> => {
  if (!contract || !provider) throw new Error("Contract not loaded")
  setLoading(true)
  setError(null)
  try {
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
    if (!contractAddress) throw new Error("Contract address missing")

    console.log('Fetching transaction history for property ID:', id)

    // Use provider.call to get raw hex data
    const iface = new ethers.Interface(contractABI)
    const data = iface.encodeFunctionData("getTransactionHistory", [id])
    
    const rawResult = await provider.call({
      to: contractAddress,
      data: data
    })

    console.log('Raw hex result:', rawResult)

    // Manually decode the ABI-encoded array
    const transactions = decodeTransactionArray(rawResult)
    console.log('Decoded transactions:', transactions)
    
    return transactions

  } catch (err: any) {
    console.error('Error in getTransactionHistory:', err)
    return []
  } finally {
    setLoading(false)
  }
}

// Proper manual decoding function for struct arrays
function decodeTransactionArray(hexData: string): Transaction[] {
  if (!hexData || hexData === '0x') return []
  
  const data = hexData.startsWith('0x') ? hexData.slice(2) : hexData
  
  // First 32 bytes: offset to array data (should be 0x20 = 32 in decimal)
  const offset = parseInt(data.slice(0, 64), 16)
  console.log('Array offset:', offset)
  
  // Next 32 bytes at offset: array length
  const length = parseInt(data.slice(offset * 2, offset * 2 + 64), 16)
  console.log('Number of transactions:', length)
  
  const transactions: Transaction[] = []
  
  // Each transaction struct is 4 fields * 32 bytes = 128 bytes
  for (let i = 0; i < length; i++) {
    const startIndex = offset * 2 + 64 + (i * 128) // Start after offset + length
    
    if (startIndex + 128 > data.length) {
      console.warn('Incomplete data for transaction', i)
      break
    }
    
    // Extract each field (32 bytes each)
    const fromHex = data.slice(startIndex, startIndex + 64)
    const toHex = data.slice(startIndex + 64, startIndex + 128)
    const timestampHex = data.slice(startIndex + 128, startIndex + 192)
    const priceHex = data.slice(startIndex + 192, startIndex + 256)
    
    console.log(`Transaction ${i} raw data:`, {
      fromHex,
      toHex,
      timestampHex,
      priceHex
    })
    
    // Decode addresses (last 20 bytes of 32 bytes)
    const from = '0x' + fromHex.slice(24) // Skip first 12 bytes (24 hex chars)
    const to = '0x' + toHex.slice(24)
    
    // Decode numbers
    const timestamp = parseInt(timestampHex, 16)
    const price = BigInt('0x' + priceHex)
    
    // Validate addresses
    const isValidFrom = ethers.isAddress(from)
    const isValidTo = ethers.isAddress(to)
    
    console.log(`Transaction ${i} decoded:`, {
      from: isValidFrom ? from : 'INVALID',
      to: isValidTo ? to : 'INVALID', 
      timestamp,
      price: ethers.formatEther(price) + ' ETH'
    })
    
    if (isValidFrom && isValidTo) {
      transactions.push({
        from,
        to,
        timestamp,
        price,
        date: new Date(timestamp * 1000)
      })
    }
  }
  
  return transactions
}

// Helper function to manually decode the ABI-encoded result
function decodeTransactionHistoryResult(hexData: string): Transaction[] {
  try {
    // Remove the 0x prefix
    const data = hexData.startsWith('0x') ? hexData.slice(2) : hexData
    
    // The first 32 bytes (64 chars) is the offset to the array
    const offsetHex = data.slice(0, 64)
    const offset = parseInt(offsetHex, 16)
    
    // After the offset, next 32 bytes is the array length
    const lengthHex = data.slice(offset * 2, offset * 2 + 64)
    const length = parseInt(lengthHex, 16)
    
    const transactions: Transaction[] = []
    
    // Each transaction struct is 4 * 32 bytes = 128 bytes
    for (let i = 0; i < length; i++) {
      const start = offset * 2 + 64 + (i * 128) // Start after length + i * struct size
      
      // Extract each field (each is 32 bytes)
      const fromHex = data.slice(start, start + 64)
      const toHex = data.slice(start + 64, start + 128)
      const timestampHex = data.slice(start + 128, start + 192)
      const priceHex = data.slice(start + 192, start + 256)
      
      // Convert from hex to appropriate types
      const from = '0x' + fromHex.slice(24) // Address is last 20 bytes
      const to = '0x' + toHex.slice(24) // Address is last 20 bytes
      const timestamp = parseInt(timestampHex, 16)
      const price = BigInt('0x' + priceHex)
      
      transactions.push({
        from,
        to,
        timestamp,
        price,
        date: new Date(timestamp * 1000)
      })
    }
    
    return transactions
  } catch (decodeErr) {
    console.error('Manual decoding error:', decodeErr)
    return []
  }
}


  const addProperty = async (location: string, priceInEth: string | number) => {
    if (!contract) throw new Error("Contract not loaded")
    setLoading(true)
    setError(null)
    try {
      const tx = await contract.addProperty(location, ethers.parseEther(priceInEth.toString()))
      await tx.wait()
    } catch (err: any) {
      const msg = handleError(err)
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

const setForSale = async (id: number, priceInEth: string | number) => {
  if (!contract) throw new Error("Contract not loaded")
  setLoading(true)
  setError(null)
  try {
    // Send price as number directly, NOT using parseEther
    const tx = await contract.setForSale(id, Number(priceInEth))
    await tx.wait()
  } catch (err: any) {
    const msg = handleError(err)
    setError(msg)
    throw new Error(msg)
  } finally {
    setLoading(false)
  }
}


const buyProperty = async (id: number, priceInEth: string | number): Promise<void> => {
  if (!contract) throw new Error("Contract not loaded");
  setLoading(true);
  setError(null);
  try {
    const tx = await contract.buyProperty(id, {
      value: ethers.parseEther(priceInEth.toString())
    });
    await tx.wait();
  } catch (err: any) {
    const msg = handleError(err);
    setError(msg);
    throw new Error(msg);
  } finally {
    setLoading(false);
  }
};



/*
const buyProperty = async (id: number, priceInEth: number) => {
  if (!contract) throw new Error("Contract not loaded")
  setLoading(true)
  setError(null)
  try {
    // send plain ETH, not double-parsed
    const tx = await contract.buyProperty(id, {
      value: ethers.parseEther(priceInEth.toString()), // ✅ correct
    })
    await tx.wait()
  } catch (err: any) {
    const msg = handleError(err)
    setError(msg)
    throw new Error(msg)
  } finally {
    setLoading(false)
  }
}

*/
  const getNotary = async (): Promise<string> => {
    if (!contract) throw new Error("Contract not loaded")
    try {
      const n = await contract.notary()
      return n?.trim()?.toLowerCase() || ""
    } catch (err: any) {
      const msg = handleError(err)
      setError(msg)
      throw new Error(msg)
    }
  }

  const testContract = async (): Promise<string> => {
    if (!contract) throw new Error("Contract not loaded")
    setLoading(true)
    setError(null)
    try {
      return await contract.test()
    } catch (err: any) {
      const msg = handleError(err)
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

  return {
    contract,
    loading,
    error,
    isConnected,
    account,
    addProperty,
    setForSale,
    buyProperty,
    getPropertyCount,
    getProperty,
    getTransactionHistory,
    getNotary,
    testContract,
  }
}
