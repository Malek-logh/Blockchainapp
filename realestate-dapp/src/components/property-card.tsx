"use client";

import Link from "next/link";
import type { Property } from "@/types/contract";
import { formatEther, formatAddress } from "@/utils/ethereum";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  // Safe conversion: ensure property.price is bigint before formatting
  let formattedPrice = "0";
  try {
    if (property.price !== undefined && property.price !== null) {
      const priceBigInt =
        typeof property.price === "bigint" ? property.price : BigInt(property.price);
      formattedPrice = formatEther(priceBigInt);
    }
  } catch (err) {
    console.error("Error formatting property price:", err);
  }

  // Safe formatting for owner address
  let formattedOwner = "";
  try {
    if (property.owner) {
      formattedOwner = formatAddress(property.owner);
    }
  } catch (err) {
    console.error("Error formatting owner address:", err);
  }

  return (
    <Link href={`/properties/${property.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-200">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Property #{property.id}</h3>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              property.forSale ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
            }`}
          >
            {property.forSale ? "For Sale" : "Not for Sale"}
          </span>
        </div>

        <div className="space-y-2">
          <div>
            <span className="text-sm text-gray-600">Location:</span>
            <p className="font-medium text-gray-900">{property.location}</p>
          </div>

          <div>
            <span className="text-sm text-gray-600">Price:</span>
            <p className="font-medium text-gray-900">{formattedPrice} ETH</p>
          </div>

          <div>
            <span className="text-sm text-gray-600">Owner:</span>
            <p className="font-medium text-gray-900 font-mono">{formattedOwner}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <span className="text-blue-600 text-sm font-medium hover:text-blue-700">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}
