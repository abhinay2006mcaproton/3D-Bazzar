export interface FloorInfo {
  floorNumber: number; // 0, 1, 2, 3
  code: string;        // "G", "1", "2", "3"
  name: string;
  tagline: string;
  accentColor: string;
  elevation: number;   // Y elevation in 3D space: 0, 6, 12, 18
  departments: string[];
}

export const MALL_FLOORS: FloorInfo[] = [
  {
    floorNumber: 0,
    code: 'G',
    name: 'Food & Supermarket',
    tagline: 'Groceries, Fresh Produce, Staples, Dairy & Chiller',
    accentColor: '#10b981',
    elevation: 0,
    departments: ['Fruits & Vegetables', 'Daily Staples', 'Oils & Masalas', 'Snacks & Beverages', 'Dairy & Chiller']
  },
  {
    floorNumber: 1,
    code: '1',
    name: "Fashion & Apparel",
    tagline: "Men's Wear, Women's Ethnic, Western & Footwear",
    accentColor: '#ec4899',
    elevation: 6,
    departments: ["Women's Sarees & Kurtis", "Women's Western", "Men's Formal Shirts", "Men's Ethnic & Kurtas", "Footwear"]
  },
  {
    floorNumber: 2,
    code: '2',
    name: 'Kids, Toys & Living',
    tagline: 'Boys & Girls Wear, Indian Board Games, Toys & Home Decor',
    accentColor: '#f59e0b',
    elevation: 12,
    departments: ["Boys & Girls Clothing", "Infant Care & Toys", "Board Games & Puzzles", "Home Furnishing & Curtains"]
  },
  {
    floorNumber: 3,
    code: '3',
    name: 'Tech & Home Electronics',
    tagline: 'Smartphones, Laptops, Audio, Smart TVs & Kitchen Tech',
    accentColor: '#0ea5e9',
    elevation: 18,
    departments: ['Smartphones & Wearables', 'Laptops & Computing', 'Headphones & Audio', 'Smart TVs', 'Kitchen Appliances']
  }
];
