"use client"

import { useState, useEffect } from "react"
import { useContract } from "@/hooks/useContract"
import type { Property } from "@/types/contract"
import { PropertyCard } from "./property-card"
import { LoadingSpinner } from "./ui/loading-spinner"
import { ErrorMessage } from "./ui/error-message"

export function PropertyList() {
  const { getPropertyCount, getProperty, loading, error } = useContract()
  const [properties, setProperties] = useState<Property[]>([])
  const [loadingProperties, setLoadingProperties] = useState(true)
  const [propertyError, setPropertyError] = useState<string | null>(null)

  const loadProperties = async () => {
    setLoadingProperties(true)
    setPropertyError(null)

    try {
      const count = await getPropertyCount()
      const propertyPromises = []

      for (let i = 1; i <= count; i++) {
        propertyPromises.push(getProperty(i))
      }

      const loadedProperties = await Promise.all(propertyPromises)
      setProperties(loadedProperties)
    } catch (error: any) {
      setPropertyError(error.message || "Failed to load properties")
    } finally {
      setLoadingProperties(false)
    }
  }

  useEffect(() => {
    loadProperties()
  }, [])

  if (loadingProperties) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <LoadingSpinner className="mx-auto mb-4" />
          <p className="text-gray-600">Loading properties...</p>
        </div>
      </div>
    )
  }

  if (propertyError) {
    return <ErrorMessage message={propertyError} onRetry={loadProperties} />
  }

  if (properties.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-50 rounded-lg p-8">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Properties Found</h3>
          <p className="text-gray-600">No properties have been added to the contract yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}
