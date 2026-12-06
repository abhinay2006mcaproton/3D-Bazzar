import * as THREE from 'three';
import layoutDataRaw from '../data/store-layout.json';
import type { Product, Rack, StoreLayout } from '../types/store';
import { productsMap } from '../store/cartStore';
import { getProductAtlasIndex } from './productAtlas';

const layoutData = layoutDataRaw as StoreLayout;

export interface WallUnitDef {
  id: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  color: string;
  categoryTitle: string;
  productIds: string[];
}

const produceIds = ['prod_28', 'prod_29', 'prod_30', 'prod_31', 'prod_32', 'prod_53', 'prod_54'];
const stapleIds = ['prod_1', 'prod_3', 'prod_4', 'prod_14', 'prod_15', 'prod_34', 'prod_49', 'prod_51', 'prod_55'];
const snackIds = ['prod_7', 'prod_8', 'prod_9', 'prod_10', 'prod_35', 'prod_38', 'prod_42', 'prod_43', 'prod_47', 'prod_56'];
const beverageIds = ['prod_5', 'prod_6', 'prod_37', 'prod_41', 'prod_50', 'prod_57'];
const cleaningIds = ['prod_20', 'prod_21', 'prod_22', 'prod_23', 'prod_39', 'prod_48', 'prod_52', 'prod_60'];
const personalIds = ['prod_24', 'prod_25', 'prod_26', 'prod_27', 'prod_40', 'prod_44', 'prod_59'];
const dairyIds = ['prod_16', 'prod_17', 'prod_18', 'prod_19', 'prod_45', 'prod_46'];

export const WALL_UNITS: WallUnitDef[] = [
  {
    id: 'wall_back_left',
    position: [-8.8, 0, -10.5],
    rotationY: 0,
    width: 9.8,
    color: '#1d4ed8',
    categoryTitle: 'DAIRY & CHILLED GOODS',
    productIds: dairyIds,
  },
  {
    id: 'wall_back_right',
    position: [8.8, 0, -10.5],
    rotationY: 0,
    width: 9.8,
    color: '#6d28d9',
    categoryTitle: 'CLEANING & LAUNDRY CARE',
    productIds: cleaningIds,
  },
  {
    id: 'wall_left_back',
    position: [-14.4, 0, -4.5],
    rotationY: Math.PI / 2,
    width: 8.8,
    color: '#15803d',
    categoryTitle: 'FARM FRESH PRODUCE',
    productIds: produceIds,
  },
  {
    id: 'wall_left_front',
    position: [-14.4, 0, 4.5],
    rotationY: Math.PI / 2,
    width: 8.8,
    color: '#c2410c',
    categoryTitle: 'COOKING OILS & SPICES',
    productIds: ['prod_2', 'prod_11', 'prod_12', 'prod_13', 'prod_33', 'prod_36', 'prod_55'],
  },
  {
    id: 'wall_right_back',
    position: [14.4, 0, -4.5],
    rotationY: -Math.PI / 2,
    width: 8.8,
    color: '#0e7490',
    categoryTitle: 'PERSONAL CARE & HYGIENE',
    productIds: personalIds,
  },
  {
    id: 'wall_right_front',
    position: [14.4, 0, 4.5],
    rotationY: -Math.PI / 2,
    width: 8.8,
    color: '#be123c',
    categoryTitle: 'SNACKS, BISCUITS & CHAI',
    productIds: [...snackIds, ...beverageIds],
  },
  {
    id: 'wall_front_left',
    position: [-9.2, 0, 10.6],
    rotationY: Math.PI,
    width: 7.8,
    color: '#b45309',
    categoryTitle: 'DAILY STAPLES & FLOUR',
    productIds: stapleIds,
  },
  {
    id: 'wall_front_right',
    position: [9.2, 0, 10.6],
    rotationY: Math.PI,
    width: 7.8,
    color: '#0369a1',
    categoryTitle: 'BEVERAGES & INSTANT FOODS',
    productIds: [...beverageIds, 'prod_10', 'prod_49', 'prod_58'],
  },
];

export interface ShelfProductSlot {
  product: Product;
  atlasIndex: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  rotationY: number;
  dimW: number;
  dimH: number;
  dimD: number;
  interactive: boolean;
  rackKey: string;
  rack: Rack | null;
  aabbMin: THREE.Vector3;
  aabbMax: THREE.Vector3;
}

export interface PriceTagSlot {
  atlasIndex: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  rotationY: number;
  width: number;
  height: number;
}

export interface RackPickContainer {
  rackKey: string;
  rack: Rack | null;
  box: THREE.Box3;
  slots: ShelfProductSlot[];
}

const fallbackProductList = [
  'prod_1', 'prod_2', 'prod_3', 'prod_4', 'prod_5', 'prod_6', 'prod_7', 'prod_8',
  'prod_9', 'prod_10', 'prod_11', 'prod_12', 'prod_13', 'prod_14', 'prod_15',
  'prod_16', 'prod_17', 'prod_18', 'prod_20', 'prod_24', 'prod_28', 'prod_30',
  'prod_34', 'prod_35', 'prod_36', 'prod_42', 'prod_43', 'prod_51', 'prod_55',
];

function localToWorld(
  basePos: [number, number, number],
  rotY: number,
  lx: number,
  ly: number,
  lz: number
): [number, number, number] {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const wx = basePos[0] + lx * cos + lz * sin;
  const wy = basePos[1] + ly;
  const wz = basePos[2] - lx * sin + lz * cos;
  return [wx, wy, wz];
}

function getProductDims(product: Product): [number, number, number] {
  const rawW = product.dimensions?.w || 14;
  const rawH = product.dimensions?.h || 20;
  const rawD = product.dimensions?.d || 8;
  const dimW = Math.max(0.08, Math.min(0.38, rawW * 0.011));
  const dimH = Math.max(0.12, Math.min(0.46, rawH * 0.011));
  const dimD = Math.max(0.05, Math.min(0.24, rawD * 0.011));
  return [dimW, dimH, dimD];
}

function buildShelfIndex() {
  const allProducts: ShelfProductSlot[] = [];
  const allPriceTags: PriceTagSlot[] = [];
  const rackContainers: RackPickContainer[] = [];

  const pushProductSlot = (
    container: RackPickContainer,
    product: Product,
    wx: number,
    wy: number,
    wz: number,
    rotY: number,
    interactive: boolean
  ) => {
    const [dimW, dimH, dimD] = getProductDims(product);
    const isRotated90 = Math.abs(Math.sin(rotY)) > 0.7;
    const halfX = (isRotated90 ? dimD : dimW) * 0.65; // 1.3x hitbox
    const halfZ = (isRotated90 ? dimW : dimD) * 0.65;
    const halfY = dimH * 0.65;

    const slot: ShelfProductSlot = {
      product,
      atlasIndex: getProductAtlasIndex(product.id),
      worldX: wx,
      worldY: wy,
      worldZ: wz,
      rotationY: rotY,
      dimW,
      dimH,
      dimD,
      interactive,
      rackKey: container.rackKey,
      rack: container.rack,
      aabbMin: new THREE.Vector3(wx - halfX, wy - 0.02, wz - halfZ),
      aabbMax: new THREE.Vector3(wx + halfX, wy + halfY * 2, wz + halfZ),
    };
    allProducts.push(slot);
    if (interactive) {
      container.slots.push(slot);
      container.box.expandByPoint(slot.aabbMin);
      container.box.expandByPoint(slot.aabbMax);
    }
  };

  // 1. Center Gondola Racks (5 tiers, 8 facings, 2 rows deep, 2 sides)
  const gondolaShelfHeights = [0.20, 0.55, 0.90, 1.25, 1.62];
  const gondolaItemsPerShelf = 8;
  const gondolaSpacing = 3.0 / gondolaItemsPerShelf;

  layoutData.racks.forEach((rack) => {
    const container: RackPickContainer = {
      rackKey: rack.id,
      rack,
      box: new THREE.Box3(),
      slots: [],
    };
    // Ensure rack frame itself is included in pick box
    const [rx, ry, rz] = rack.position;
    const isRot = Math.abs(rack.rotation) > 0.1;
    container.box.set(
      new THREE.Vector3(rx - (isRot ? 0.6 : 1.7), ry, rz - (isRot ? 1.7 : 0.6)),
      new THREE.Vector3(rx + (isRot ? 0.6 : 1.7), ry + 1.9, rz + (isRot ? 1.7 : 0.6))
    );

    gondolaShelfHeights.forEach((shelfY, shelfIdx) => {
      const shelfData = rack.shelves[shelfIdx];
      const baseFrontIds = shelfData?.productIds?.length ? shelfData.productIds : fallbackProductList;
      const baseBackIds = rack.shelves[shelfIdx + 1]?.productIds?.length
        ? rack.shelves[shelfIdx + 1].productIds
        : baseFrontIds;

      for (let pIdx = 0; pIdx < gondolaItemsPerShelf; pIdx++) {
        const frontPid = baseFrontIds[pIdx % baseFrontIds.length] || fallbackProductList[(shelfIdx * 5 + pIdx) % fallbackProductList.length];
        const backPid = baseBackIds[(pIdx + 1) % baseBackIds.length] || fallbackProductList[(shelfIdx * 5 + pIdx + 7) % fallbackProductList.length];

        const xPos = -1.5 + gondolaSpacing * 0.5 + pIdx * gondolaSpacing;

        // Front side
        const frontProd = productsMap[frontPid];
        if (frontProd) {
          const [fx, fy, fz] = localToWorld(rack.position, rack.rotation, xPos, shelfY + 0.015, 0.34);
          pushProductSlot(container, frontProd, fx, fy, fz, rack.rotation, true);

          const [fx2, fy2, fz2] = localToWorld(rack.position, rack.rotation, xPos, shelfY + 0.015, 0.16);
          pushProductSlot(container, frontProd, fx2, fy2, fz2, rack.rotation, false);

          const [tx, ty, tz] = localToWorld(rack.position, rack.rotation, xPos, shelfY - 0.015, 0.468);
          allPriceTags.push({
            atlasIndex: getProductAtlasIndex(frontProd.id),
            worldX: tx,
            worldY: ty,
            worldZ: tz,
            rotationY: rack.rotation,
            width: 0.26,
            height: 0.032,
          });
        }

        // Back side
        const backProd = productsMap[backPid];
        if (backProd) {
          const [bx, by, bz] = localToWorld(rack.position, rack.rotation, xPos, shelfY + 0.015, -0.34);
          pushProductSlot(container, backProd, bx, by, bz, rack.rotation + Math.PI, true);

          const [bx2, by2, bz2] = localToWorld(rack.position, rack.rotation, xPos, shelfY + 0.015, -0.16);
          pushProductSlot(container, backProd, bx2, by2, bz2, rack.rotation + Math.PI, false);

          const [btx, bty, btz] = localToWorld(rack.position, rack.rotation, xPos, shelfY - 0.015, -0.468);
          allPriceTags.push({
            atlasIndex: getProductAtlasIndex(backProd.id),
            worldX: btx,
            worldY: bty,
            worldZ: btz,
            rotationY: rack.rotation + Math.PI,
            width: 0.26,
            height: 0.032,
          });
        }
      }
    });

    rackContainers.push(container);
  });

  // 2. Perimeter Wall Racks
  const wallShelfHeights = [0.22, 0.58, 0.94, 1.30, 1.66];
  WALL_UNITS.forEach((wall) => {
    const container: RackPickContainer = {
      rackKey: wall.id,
      rack: null,
      box: new THREE.Box3(),
      slots: [],
    };
    const itemsPerShelf = Math.floor(wall.width / 0.38);
    const spacing = (wall.width - 0.3) / itemsPerShelf;

    wallShelfHeights.forEach((shelfY, sIdx) => {
      for (let pIdx = 0; pIdx < itemsPerShelf; pIdx++) {
        const pid = wall.productIds[(sIdx * itemsPerShelf + pIdx) % wall.productIds.length];
        const product = productsMap[pid];
        if (!product) continue;

        const xPos = -wall.width / 2 + 0.25 + pIdx * spacing;
        const [wx, wy, wz] = localToWorld(wall.position, wall.rotationY, xPos, shelfY + 0.015, 0.34);
        pushProductSlot(container, product, wx, wy, wz, wall.rotationY, true);

        const [wx2, wy2, wz2] = localToWorld(wall.position, wall.rotationY, xPos, shelfY + 0.015, 0.16);
        pushProductSlot(container, product, wx2, wy2, wz2, wall.rotationY, false);

        const [tx, ty, tz] = localToWorld(wall.position, wall.rotationY, xPos, shelfY - 0.014, 0.468);
        allPriceTags.push({
          atlasIndex: getProductAtlasIndex(product.id),
          worldX: tx,
          worldY: ty,
          worldZ: tz,
          rotationY: wall.rotationY,
          width: 0.22,
          height: 0.028,
        });
      }
    });

    rackContainers.push(container);
  });

  return { allProducts, allPriceTags, rackContainers };
}

export const SHELF_INDEX = buildShelfIndex();
