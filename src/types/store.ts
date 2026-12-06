export interface NutritionFacts {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  dietaryFiber?: string;
  isVegetarian: boolean;
  shelfLife: string;
  ingredients: string;
  origin: string;
}

export type ProductShape = 'bottle' | 'pouch' | 'box' | 'jar' | 'can' | 'carton';

export interface ProductDimensions {
  w: number; // width in cm
  h: number; // height in cm
  d: number; // depth in cm
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  weight: string;       // "5 kg", "500 ml"
  price: number;        // INR
  mrp: number;
  imageColor: string;   // fallback procedural vibrant color for packaging
  badge?: string;       // e.g. "20% OFF", "BOGO", "Best Seller"
  inStock: boolean;
  tags?: string[];
  description?: string;
  nutrition?: NutritionFacts;
  ean?: string;         // EAN-13 Indian FMCG barcode
  image?: string;       // path to real WebP packshot under public/products/
  shape: ProductShape;  // explicit 3D packaging geometry shape
  dimensions: ProductDimensions; // physical dimensions in cm
}

export interface Shelf {
  level: number;
  productIds: string[];
}

export interface Rack {
  id: string;
  aisleId: string;
  position: [number, number, number];
  rotation: number; // yaw in radians or degrees (0 or Math.PI)
  shelves: Shelf[];
}

export interface Aisle {
  id: string;
  name: string;
  hindiName?: string;
  signPosition: [number, number, number];
  color: string;
  category: string;
}

export interface StoreLayout {
  dimensions: { width: number; depth: number; height: number };
  entrance: [number, number, number];
  billingCounter: [number, number, number];
  aisles: Aisle[];
  racks: Rack[];
}

export interface CartItem {
  productId: string;
  qty: number;
  addedBy?: string;
}
