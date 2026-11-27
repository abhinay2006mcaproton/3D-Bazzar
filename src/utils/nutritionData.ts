import type { Product, NutritionFacts } from '../types/store';

export function getProductNutrition(product: Product): NutritionFacts {
  if (product.nutrition) return product.nutrition;

  // Smart procedural generator based on category & product name
  const cat = product.category.toLowerCase();
  const name = product.name.toLowerCase();

  let calories = '350 kcal';
  let protein = '8 g';
  let carbs = '65 g';
  let fat = '3 g';
  let fiber = '4 g';
  let ingredients = '100% Whole Wheat Grain';
  let origin = 'Madhya Pradesh, India';
  let shelfLife = '9 Months';
  const isVegetarian = true;

  if (cat.includes('fruit') || cat.includes('vegetable')) {
    calories = '52 kcal';
    protein = '1.2 g';
    carbs = '14 g';
    fat = '0.2 g';
    fiber = '2.4 g';
    ingredients = 'Fresh Farm Harvest, Handpicked';
    origin = 'Himachal & Maharashtra Farms, India';
    shelfLife = '5-7 Days';
  } else if (cat.includes('staples')) {
    if (name.includes('dal')) {
      calories = '343 kcal';
      protein = '22.3 g';
      carbs = '60 g';
      fat = '1.5 g';
      fiber = '15 g';
      ingredients = 'Unpolished Desi Toor Pulses';
      origin = 'Maharashtra, India';
      shelfLife = '12 Months';
    } else if (name.includes('rice')) {
      calories = '360 kcal';
      protein = '7.5 g';
      carbs = '78 g';
      fat = '0.6 g';
      fiber = '1.2 g';
      ingredients = 'Aged Royal Basmati Rice Grains';
      origin = 'Punjab & Haryana Tarai, India';
      shelfLife = '24 Months';
    } else if (name.includes('ghee')) {
      calories = '900 kcal';
      protein = '0 g';
      carbs = '0 g';
      fat = '99.7 g';
      fiber = '0 g';
      ingredients = 'Pure Cow Milk Fat';
      origin = 'Rajasthan, India';
      shelfLife = '12 Months';
    }
  } else if (cat.includes('oil')) {
    calories = '900 kcal';
    protein = '0 g';
    carbs = '0 g';
    fat = '100 g';
    fiber = '0 g';
    ingredients = 'Refined Sunflower Oil, Enriched with Vit A & D';
    origin = 'Gujarat, India';
    shelfLife = '12 Months';
  } else if (cat.includes('dairy')) {
    calories = '140 kcal';
    protein = '6.4 g';
    carbs = '9.6 g';
    fat = '6.2 g';
    fiber = '0 g';
    ingredients = 'Standardised Milk, Vitamin D2';
    origin = 'Anand, Gujarat, India';
    shelfLife = '2-4 Days (Chilled)';
  } else if (cat.includes('snack') || cat.includes('biscuit')) {
    calories = '460 kcal';
    protein = '6.5 g';
    carbs = '72 g';
    fat = '16 g';
    fiber = '2 g';
    ingredients = 'Wheat Flour, Sugar, Edible Vegetable Oil, Invert Syrup, Milk Solids';
    origin = 'Mumbai, India';
    shelfLife = '6 Months';
  } else if (cat.includes('beverage')) {
    calories = '2 kcal';
    protein = '0.2 g';
    carbs = '0.4 g';
    fat = '0 g';
    fiber = '0 g';
    ingredients = '100% CTC Selected Black Tea Leaves & Long Leaf Blend';
    origin = 'Assam & Darjeeling, India';
    shelfLife = '12 Months';
  } else if (cat.includes('personal') || cat.includes('household')) {
    calories = '0 kcal';
    protein = '0 g';
    carbs = '0 g';
    fat = '0 g';
    fiber = '0 g';
    ingredients = 'Active Surfactants, Fragrance, Disinfectant Salts, Water Softeners';
    origin = 'India';
    shelfLife = '24 Months';
  }

  return {
    calories,
    protein,
    carbs,
    fat,
    dietaryFiber: fiber,
    isVegetarian,
    shelfLife,
    ingredients,
    origin
  };
}
