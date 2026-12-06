// 2D Floor-plane static colliders and circle-vs-box sliding resolution
// Single Source of Truth for collision across Player, Camera, NPCs, and Pathfinding

import { SCALE } from '../config/scale';
import storeLayout from '../data/store-layout.json';

export interface OrientedBoxCollider {
  id: string;
  type: 'rack' | 'wall' | 'fixture' | 'column' | 'counter' | 'balustrade';
  cx: number;
  cz: number;
  halfW: number; // along local X
  halfD: number; // along local Z
  rotation: number; // yaw in radians
}

export function buildStoreColliders(): OrientedBoxCollider[] {
  const colliders: OrientedBoxCollider[] = [];

  // 1. Center Gondola Racks from store-layout.json
  // Each rack is 3.15m wide x 0.90m deep
  storeLayout.racks.forEach((r) => {
    colliders.push({
      id: r.id,
      type: 'rack',
      cx: r.position[0],
      cz: r.position[2],
      halfW: SCALE.GONDOLA_WIDTH / 2, // 3.15 / 2 = 1.575
      halfD: SCALE.GONDOLA_DEPTH / 2, // 0.90 / 2 = 0.45
      rotation: r.rotation || 0
    });
  });

  // 2. Supermarket Fixtures (Ground floor)
  // Reach-in Glass Freezer: [ -12.5, 0, -8.2 ], width 3.6m, depth 1.1m
  colliders.push({
    id: 'freezer_cabinet',
    type: 'fixture',
    cx: -12.5,
    cz: -8.2,
    halfW: 1.8,
    halfD: 0.55,
    rotation: 0
  });

  // Slanted Timber Produce Display: [ -11.0, 0, 0.0 ], width 2.8m, depth 1.4m
  colliders.push({
    id: 'produce_bins',
    type: 'fixture',
    cx: -11.0,
    cz: 0.0,
    halfW: 1.4,
    halfD: 0.7,
    rotation: 0
  });

  // Billing Checkout Counters: [ -11, 0, 10.5 ], width 3.6m, depth 1.5m
  colliders.push({
    id: 'billing_counters',
    type: 'counter',
    cx: -11.0,
    cz: 10.2,
    halfW: 1.8,
    halfD: 0.75,
    rotation: 0
  });

  // Trolley Bay: [ -7.2, 0, 10.8 ], width 2.4m, depth 1.5m
  colliders.push({
    id: 'trolley_park',
    type: 'fixture',
    cx: -7.2,
    cz: 10.8,
    halfW: 1.2,
    halfD: 0.75,
    rotation: 0
  });

  // 3. Concrete Structural Columns
  // [-7.5, 7.5] x [-5, 5], each 0.8m x 0.8m
  [-7.5, 7.5].forEach((px) => {
    [-5, 5].forEach((pz) => {
      colliders.push({
        id: `col_${px}_${pz}`,
        type: 'column',
        cx: px,
        cz: pz,
        halfW: 0.45,
        halfD: 0.45,
        rotation: 0
      });
    });
  });

  // 4. Perimeter Walls (Ground floor boundary)
  // Store bounds: X: -15 to +15, Z: -11 to +11
  // Left wall: X = -15
  colliders.push({
    id: 'wall_left',
    type: 'wall',
    cx: -15.2,
    cz: 0,
    halfW: 0.3,
    halfD: 11.5,
    rotation: 0
  });
  // Right wall: X = +15
  colliders.push({
    id: 'wall_right',
    type: 'wall',
    cx: 15.2,
    cz: 0,
    halfW: 0.3,
    halfD: 11.5,
    rotation: 0
  });
  // Back wall: Z = -11
  colliders.push({
    id: 'wall_back',
    type: 'wall',
    cx: 0,
    cz: -11.2,
    halfW: 15.5,
    halfD: 0.3,
    rotation: 0
  });
  // Front wall left section: Z = 11, X: -15 to -2.6
  colliders.push({
    id: 'wall_front_left',
    type: 'wall',
    cx: -8.8,
    cz: 11.2,
    halfW: 6.2,
    halfD: 0.3,
    rotation: 0
  });
  // Front wall right section: Z = 11, X: 2.6 to 15
  colliders.push({
    id: 'wall_front_right',
    type: 'wall',
    cx: 8.8,
    cz: 11.2,
    halfW: 6.2,
    halfD: 0.3,
    rotation: 0
  });

  // 5. Glass Elevator Shaft at [ -12.5, 0, -2.5 ], width 2.2m x depth 2.2m
  colliders.push({
    id: 'elevator_shaft',
    type: 'fixture',
    cx: -12.5,
    cz: -2.5,
    halfW: 1.1,
    halfD: 1.1,
    rotation: 0
  });

  return colliders;
}

export const STORE_COLLIDERS = buildStoreColliders();

/**
 * Circle vs Oriented Box Collision Test
 * Returns penetration depth and contact normal pointing from box to circle
 */
export function checkCircleBoxCollision(
  px: number,
  pz: number,
  radius: number,
  box: OrientedBoxCollider
): { collided: boolean; normalX: number; normalZ: number; depth: number } {
  // Transform point to box's local space
  const dx = px - box.cx;
  const dz = pz - box.cz;
  const cos = Math.cos(-box.rotation);
  const sin = Math.sin(-box.rotation);

  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;

  // Closest point on local box
  const clampedX = Math.max(-box.halfW, Math.min(box.halfW, localX));
  const clampedZ = Math.max(-box.halfD, Math.min(box.halfD, localZ));

  const distX = localX - clampedX;
  const distZ = localZ - clampedZ;
  const distSq = distX * distX + distZ * distZ;

  if (distSq < radius * radius) {
    const dist = Math.sqrt(distSq);
    let normLocalX = 0;
    let normLocalZ = 0;
    let depth = 0;

    if (dist > 0.0001) {
      normLocalX = distX / dist;
      normLocalZ = distZ / dist;
      depth = radius - dist;
    } else {
      // Circle center inside box: find closest edge
      const overlapX = box.halfW - Math.abs(localX);
      const overlapZ = box.halfD - Math.abs(localZ);
      if (overlapX < overlapZ) {
        normLocalX = Math.sign(localX) || 1;
        normLocalZ = 0;
        depth = radius + overlapX;
      } else {
        normLocalX = 0;
        normLocalZ = Math.sign(localZ) || 1;
        depth = radius + overlapZ;
      }
    }

    // Transform normal back to world space
    const cosW = Math.cos(box.rotation);
    const sinW = Math.sin(box.rotation);
    const normalX = normLocalX * cosW - normLocalZ * sinW;
    const normalZ = normLocalX * sinW + normLocalZ * cosW;

    return { collided: true, normalX, normalZ, depth };
  }

  return { collided: false, normalX: 0, normalZ: 0, depth: 0 };
}

/**
 * Resolves movement from current position to requested next position
 * using multi-substep collision detection and surface sliding
 */
export function resolveMovementWithSliding(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number,
  radius: number = SCALE.PLAYER_RADIUS,
  colliders: OrientedBoxCollider[] = STORE_COLLIDERS
): [number, number] {
  const steps = 3;
  let posX = currentX;
  let posZ = currentZ;

  const stepDx = (targetX - currentX) / steps;
  const stepDz = (targetZ - currentZ) / steps;

  for (let s = 0; s < steps; s++) {
    posX += stepDx;
    posZ += stepDz;

    // Resolve against colliders
    for (const box of colliders) {
      const hit = checkCircleBoxCollision(posX, posZ, radius, box);
      if (hit.collided) {
        // Push out along collision normal (sliding along surface)
        posX += hit.normalX * hit.depth;
        posZ += hit.normalZ * hit.depth;
      }
    }
  }

  return [posX, posZ];
}

/**
 * Checks if a 2D point is walkable (not inside any collider + radius)
 */
export function isPointWalkable(
  x: number,
  z: number,
  radius: number = SCALE.PLAYER_RADIUS,
  colliders: OrientedBoxCollider[] = STORE_COLLIDERS
): boolean {
  for (const box of colliders) {
    const hit = checkCircleBoxCollision(x, z, radius, box);
    if (hit.collided) return false;
  }
  return true;
}
