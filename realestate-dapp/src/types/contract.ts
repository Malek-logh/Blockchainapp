export interface Property {
  id: number
  location: string
  price: bigint
  owner: string
  forSale: boolean
}

export interface Transaction {
  from: string
  to: string
  price: bigint
  timestamp: number
}

export interface ContractError {
  message: string
  code?: string
}
