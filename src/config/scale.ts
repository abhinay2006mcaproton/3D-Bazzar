// Real-world scale constants (1 Three.js unit = 1 metre)
// Single Source of Truth for Bazaar 3D supermarket & mall

export const SCALE = {
  HUMAN_HEIGHT: 1.70,       // Standard adult height in meters
  EYE_HEIGHT: 1.58,         // Eye level above ground
  PLAYER_RADIUS: 0.30,      // Player collision cylinder/circle radius
  REACH_DISTANCE: 2.0,      // Maximum distance for picking / interacting with products

  GONDOLA_HEIGHT: 1.80,     // Center grocery gondola height
  GONDOLA_WIDTH: 3.15,      // Standard double-sided shelf rack width
  GONDOLA_DEPTH: 0.90,      // Standard double-sided shelf rack depth

  WALL_RACK_HEIGHT: 2.0,    // Perimeter wall grocery racks height
  AISLE_MIN_WIDTH: 1.6,     // Minimum clearance between facing shelves

  SHELF_TIERS: 5,           // 5 shelf boards per rack
  SHELF_LOWEST_BOARD: 0.20, // Lowest shelf board height above ground
  SHELF_TOP_BOARD: 1.65,    // Top shelf board height above ground

  DOOR_HEIGHT: 2.2,         // Standard entrance sliding door height
  AISLE_SIGN_HEIGHT: 2.75,  // Overhead hanging aisle sign height (above eye level, below ceiling)
  CEILING_HEIGHT: 4.80,     // Store ground floor ceiling height
} as const;

export type ScaleConfig = typeof SCALE;
