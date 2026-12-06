// Fast 2D Grid A* Pathfinding for Supermarket Aisle Navigation
// Generates collision-free waypoints around racks, fixtures, and walls

import { STORE_COLLIDERS, isPointWalkable } from './collision';
import { SCALE } from '../config/scale';

interface Node {
  gx: number;
  gz: number;
  x: number;
  z: number;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

export class SupermarketPathfinder {
  private cellSize: number;
  private minX: number;
  private maxX: number;
  private minZ: number;
  private maxZ: number;
  private gridW: number;
  private gridH: number;
  private walkableGrid: boolean[][];

  constructor(cellSize = 0.4) {
    this.cellSize = cellSize;
    this.minX = -14.5;
    this.maxX = 14.5;
    this.minZ = -10.5;
    this.maxZ = 12.0;

    this.gridW = Math.ceil((this.maxX - this.minX) / this.cellSize);
    this.gridH = Math.ceil((this.maxZ - this.minZ) / this.cellSize);

    // Precompute static walkable grid
    this.walkableGrid = [];
    for (let gx = 0; gx < this.gridW; gx++) {
      this.walkableGrid[gx] = [];
      const worldX = this.minX + gx * this.cellSize;
      for (let gz = 0; gz < this.gridH; gz++) {
        const worldZ = this.minZ + gz * this.cellSize;
        this.walkableGrid[gx][gz] = isPointWalkable(worldX, worldZ, SCALE.PLAYER_RADIUS * 1.1, STORE_COLLIDERS);
      }
    }
  }

  private worldToGrid(x: number, z: number): [number, number] {
    const gx = Math.max(0, Math.min(this.gridW - 1, Math.round((x - this.minX) / this.cellSize)));
    const gz = Math.max(0, Math.min(this.gridH - 1, Math.round((z - this.minZ) / this.cellSize)));
    return [gx, gz];
  }

  private gridToWorld(gx: number, gz: number): [number, number] {
    return [this.minX + gx * this.cellSize, this.minZ + gz * this.cellSize];
  }

  /**
   * Finds a smoothed path of 2D coordinates [x, z] around obstacles
   */
  findPath(startX: number, startZ: number, goalX: number, goalZ: number): [number, number][] {
    const [startGx, startGz] = this.worldToGrid(startX, startZ);
    let [goalGx, goalGz] = this.worldToGrid(goalX, goalZ);

    // If goal cell is unwalkable (e.g. user clicked right onto a shelf), find nearest walkable neighbor
    if (!this.walkableGrid[goalGx]?.[goalGz]) {
      let nearestDist = Infinity;
      let foundGx = goalGx;
      let foundGz = goalGz;

      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          const nx = goalGx + dx;
          const nz = goalGz + dz;
          if (nx >= 0 && nx < this.gridW && nz >= 0 && nz < this.gridH && this.walkableGrid[nx][nz]) {
            const d = dx * dx + dz * dz;
            if (d < nearestDist) {
              nearestDist = d;
              foundGx = nx;
              foundGz = nz;
            }
          }
        }
      }
      goalGx = foundGx;
      goalGz = foundGz;
    }

    const openList: Node[] = [];
    const closedSet = new Set<string>();

    const startNode: Node = {
      gx: startGx,
      gz: startGz,
      x: startX,
      z: startZ,
      g: 0,
      h: Math.hypot(goalGx - startGx, goalGz - startGz),
      f: 0,
      parent: null
    };
    startNode.f = startNode.g + startNode.h;
    openList.push(startNode);

    const key = (gx: number, gz: number) => `${gx}_${gz}`;
    let endNode: Node | null = null;

    const directions = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];

    let iterations = 0;
    while (openList.length > 0 && iterations < 1200) {
      iterations++;
      // Pop lowest f
      openList.sort((a, b) => a.f - b.f);
      const current = openList.shift()!;

      if (current.gx === goalGx && current.gz === goalGz) {
        endNode = current;
        break;
      }

      closedSet.add(key(current.gx, current.gz));

      for (const [dx, dz] of directions) {
        const ngx = current.gx + dx;
        const ngz = current.gz + dz;

        if (ngx < 0 || ngx >= this.gridW || ngz < 0 || ngz >= this.gridH) continue;
        if (!this.walkableGrid[ngx][ngz] || closedSet.has(key(ngx, ngz))) continue;

        const isDiag = dx !== 0 && dz !== 0;
        // Don't cut corners through diagonal walls
        if (isDiag && (!this.walkableGrid[current.gx + dx][current.gz] || !this.walkableGrid[current.gx][current.gz + dz])) {
          continue;
        }

        const moveCost = isDiag ? 1.414 : 1.0;
        const g = current.g + moveCost;
        const h = Math.hypot(goalGx - ngx, goalGz - ngz);

        const existing = openList.find((n) => n.gx === ngx && n.gz === ngz);
        if (existing) {
          if (g < existing.g) {
            existing.g = g;
            existing.f = g + existing.h;
            existing.parent = current;
          }
        } else {
          openList.push({
            gx: ngx,
            gz: ngz,
            x: this.minX + ngx * this.cellSize,
            z: this.minZ + ngz * this.cellSize,
            g,
            h,
            f: g + h,
            parent: current
          });
        }
      }
    }

    if (!endNode) {
      // Fallback: direct line clamped
      return [[goalX, goalZ]];
    }

    // Reconstruct path
    const path: [number, number][] = [];
    let curr: Node | null = endNode;
    while (curr) {
      path.unshift(this.gridToWorld(curr.gx, curr.gz));
      curr = curr.parent;
    }

    // Always append precise requested goal
    if (path.length > 0) {
      path[path.length - 1] = [goalX, goalZ];
    }

    return path;
  }
}

export const storePathfinder = new SupermarketPathfinder();
