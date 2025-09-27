"use client"

import Link from "next/link"
import { WalletConnect } from "../wallet-connect"

export function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold text-gray-900">
              RealEstate DApp
            </Link>

            <nav className="hidden md:flex space-x-6">
              <Link href="/" className="text-gray-600 hover:text-gray-900 font-medium">
                Properties
              </Link>
              <Link href="/notary" className="text-gray-600 hover:text-gray-900 font-medium">
                Add Property
              </Link>
              <Link href="/test" className="text-gray-600 hover:text-gray-900 font-medium">
                Test Contract
              </Link>
            </nav>
          </div>

          <WalletConnect />
        </div>
      </div>
    </header>
  )
}
