
import { Product, UnitType, Party, CompanyProfile } from './types';

export const INITIAL_COMPANY: CompanyProfile = {
  name: "Mohip Enterprise",
  address: "DAG- 2556, Holding-14/5, Hatimbag, Girls School Road, Dakshin Khan, Dakshin Khan PS; Dhaka-1230; Bangladesh",
  logo: "https://picsum.photos/seed/chem/200/200"
};

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: '1', 
    name: 'Sulfuric Acid', 
    category: 'Acids', 
    basePrice: 450, 
    unit: UnitType.LITER, 
    packSize: '1 Liter Bottle',
    imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=100',
    // Fix: Added missing stockQuantity property
    stockQuantity: 500
  },
  { 
    id: '2', 
    name: 'Sodium Hydroxide', 
    category: 'Alkalis', 
    basePrice: 120, 
    unit: UnitType.KG, 
    packSize: '25 Kg Bag',
    imageUrl: 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?w=100',
    // Fix: Added missing stockQuantity property
    stockQuantity: 250
  },
  { 
    id: '3', 
    name: 'Methanol', 
    category: 'Solvents', 
    basePrice: 85, 
    unit: UnitType.LITER, 
    packSize: '200 Liter Drum',
    imageUrl: 'https://images.unsplash.com/photo-1532187875605-187d27e8729c?w=100',
    // Fix: Added missing stockQuantity property
    stockQuantity: 1000
  },
  { 
    id: '4', 
    name: 'Polyethylene Wax', 
    category: 'Polymers', 
    basePrice: 2500, 
    unit: UnitType.DRUM, 
    packSize: '25 Kg Drum',
    imageUrl: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=100',
    // Fix: Added missing stockQuantity property
    stockQuantity: 50
  },
];

export const INITIAL_PARTIES: Party[] = [
  // Fix: Added required ownerId property to satisfy the Party interface
  { id: 'p1', name: 'Alpha Textiles', address: 'Gazipur, Bangladesh', ownerId: 'admin1' },
  { id: 'p2', name: 'Bright Paints Co.', address: 'Narayanganj, Bangladesh', ownerId: 'admin1' },
];
