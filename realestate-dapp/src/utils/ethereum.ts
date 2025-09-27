import { ethers } from "ethers";

// Format a value from wei → ETH string
export const formatEther = (value: bigint | number | string | any): string => {
  try {
    if (typeof value === "number" || typeof value === "string") {
      value = BigInt(value);
    } else if (typeof value === "object" && value?._hex) {
      // Ethers BigNumber object
      value = BigInt(value._hex);
    }
    return ethers.formatEther(value);
  } catch (err) {
    console.error("formatEther error:", err, "value:", value);
    return "0";
  }
};

// Parse ETH string → wei (bigint)
export const parseEther = (value: string): bigint => {
  try {
    return ethers.parseEther(value);
  } catch (err) {
    console.error("parseEther error:", err, "value:", value);
    return 0n;
  }
};

// Shorten Ethereum address for UI (safe version)
export const formatAddress = (address?: string | null): string => {
  if (!address) return "N/A"; // placeholder for undefined/null
  if (address.length < 10) return address; // too short to slice
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Validate Ethereum address
export const isValidAddress = (address?: string | null): boolean => {
  try {
    return !!address && ethers.isAddress(address);
  } catch {
    return false;
  }
};
