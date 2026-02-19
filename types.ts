
export enum UnitType {
  KG = 'kg',
  ML = 'ml',
  LITER = 'Liter',
  DRUM = 'Drum',
  GRAM = 'Gram'
}

export type UserRole = 'ADMIN' | 'STAFF' | 'NONE';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  email?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  basePrice: number; // Price per standard unit (KG/Liter)
  unit: UnitType;
  packSize: string;
  imageUrl?: string;
  stockQuantity: number; // Current available stock
}

export interface Party {
  id: string;
  name: string;
  address: string;
  mobile?: string; // New field for contact number
  ownerId: string; // The user ID who created this client
}

export interface Transaction {
  id: string;
  partyId: string;
  productId: string;
  userId: string; // The user ID who recorded this sale
  date: string;
  quantity: number;
  unit: UnitType;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  isSample: boolean;
}

export interface CompanyProfile {
  name: string;
  address: string;
  logo: string;
}

export interface SystemBackup {
  version: string;
  timestamp: string;
  exportedBy: string;
  data: {
    products: Product[];
    parties: Party[];
    transactions: Transaction[];
    users: User[];
  };
}
