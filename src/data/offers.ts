export interface PresetList {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  productIds: string[];
}

export const PRESET_LISTS: PresetList[] = [
  {
    id: 'monthly_ration',
    title: 'Monthly Ration Kit',
    subtitle: 'Atta, Basmati Rice, Toor Dal, Sunflower Oil & Salt',
    emoji: '🌾',
    badge: 'Save 22%',
    productIds: ['prod_1', 'prod_4', 'prod_3', 'prod_2', 'prod_14', 'prod_15']
  },
  {
    id: 'chai_snack',
    title: 'Evening Chai Time',
    subtitle: 'Tata Tea Gold, Good Day, Parle-G & Bhujia Sev',
    emoji: '☕',
    badge: 'Popular',
    productIds: ['prod_5', 'prod_8', 'prod_7', 'prod_9']
  },
  {
    id: 'weekend_party',
    title: 'Weekend Party & Movie Night',
    subtitle: 'Lay’s Magic Masala, Kurkure, Maggi, Ketchup & Coke/Juice',
    emoji: '🍿',
    badge: 'Quick Bites',
    productIds: ['prod_42', 'prod_43', 'prod_10', 'prod_38', 'prod_41']
  },
  {
    id: 'clean_home',
    title: 'Clean & Fresh Home',
    subtitle: 'Surf Excel, Vim Gel, Lizol Citrus & Colin Spray',
    emoji: '✨',
    badge: 'Combo Saver',
    productIds: ['prod_20', 'prod_21', 'prod_23', 'prod_60']
  }
];

export interface StoreCoupon {
  code: string;
  title: string;
  discountType: 'percentage' | 'flat';
  value: number; // 15% or ₹100
  minOrder: number;
  description: string;
  foundInAisle?: string;
}

export const INITIAL_COUPONS: StoreCoupon[] = [
  {
    code: 'DESI10',
    title: '10% Welcome Discount',
    discountType: 'percentage',
    value: 10,
    minOrder: 500,
    description: '10% OFF on your entire supermarket basket above ₹500'
  },
  {
    code: 'CHAI50',
    title: '₹50 Chai Lover Cashback',
    discountType: 'flat',
    value: 50,
    minOrder: 400,
    description: 'Instant ₹50 savings on beverages & tea snacks',
    foundInAisle: 'Beverages & Chai'
  },
  {
    code: 'FESTIVE100',
    title: '₹100 Mega Saver',
    discountType: 'flat',
    value: 100,
    minOrder: 1000,
    description: 'Flat ₹100 off on baskets above ₹1000',
    foundInAisle: 'Daily Staples & Grains'
  }
];
