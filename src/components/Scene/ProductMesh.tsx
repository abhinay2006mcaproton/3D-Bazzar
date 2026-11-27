import React from 'react';
import * as THREE from 'three';
import type { Product } from '../../types/store';
import { getProductTexture } from '../../utils/textureGenerator';
import { useCartStore } from '../../store/cartStore';

interface ProductMeshProps {
  product: Product;
  position: [number, number, number];
  rotationY?: number;
  interactive?: boolean;
}

// Shared Geometries to reduce memory footprint and garbage collection
const boxGeometry = new THREE.BoxGeometry(0.34, 0.44, 0.22);
const pouchGeometry = new THREE.BoxGeometry(0.32, 0.44, 0.16);
const pouchCrimpGeometry = new THREE.BoxGeometry(0.32, 0.03, 0.03);

const bottleBodyGeometry = new THREE.CylinderGeometry(0.12, 0.12, 0.36, 16);
// Partial cylinder covering ~162 degrees facing +Z (center at PI radians)
const bottleLabelGeometry = new THREE.CylinderGeometry(0.122, 0.122, 0.25, 16, 1, true, 0.55 * Math.PI, 0.9 * Math.PI);
const bottleShoulderGeometry = new THREE.CylinderGeometry(0.06, 0.12, 0.08, 16);
const bottleNeckGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12);
const bottleCapGeometry = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12);

// Material cache for solid colored parts
const solidMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
function getSolidMaterial(color: string, roughness = 0.5, metalness = 0.1): THREE.MeshStandardMaterial {
  const key = `${color}_${roughness}_${metalness}`;
  let mat = solidMaterialCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    solidMaterialCache.set(key, mat);
  }
  return mat;
}

const bottleNeckMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3 });
const bottleCapMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.2 });

export const ProductMesh: React.FC<ProductMeshProps> = React.memo(({
  product,
  position,
  rotationY = 0,
  interactive = true
}) => {
  const texture = getProductTexture(product);

  const handleClick = (e: any) => {
    if (!interactive) return;
    e.stopPropagation();
    const screenX = e.clientX || window.innerWidth / 2;
    const screenY = e.clientY || window.innerHeight / 2;
    useCartStore.getState().addItem(product.id, 'You', { x: screenX, y: screenY });
  };

  const isPouch = product.category.includes('Staples') || product.tags?.includes('chips') || product.name.includes('Atta');
  const isBottle = product.category.includes('Oils') || product.category.includes('Beverages') || product.name.includes('Oil') || product.name.includes('Shampoo');

  const brandColor = product.imageColor || '#334155';
  const bodyMaterial = getSolidMaterial(brandColor, 0.45, 0.1);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {isBottle ? (
        // Realistic Bottle: Body + curved front-only label + shoulder/neck/cap
        <group onClick={interactive ? handleClick : undefined}>
          <mesh geometry={bottleBodyGeometry} position={[0, 0.2, 0]} material={bodyMaterial} />
          {/* Curved Front-Only Label Facing +Z */}
          <mesh geometry={bottleLabelGeometry} position={[0, 0.2, 0]}>
            <meshStandardMaterial
              map={texture}
              roughness={0.25}
              metalness={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Shoulder */}
          <mesh geometry={bottleShoulderGeometry} position={[0, 0.42, 0]} material={bodyMaterial} />
          {/* Bottle Neck & Cap */}
          <mesh geometry={bottleNeckGeometry} position={[0, 0.5, 0]} material={bottleNeckMat} />
          <mesh geometry={bottleCapGeometry} position={[0, 0.55, 0]} material={bottleCapMat} />
        </group>
      ) : isPouch ? (
        // Realistic Pouch: Artwork on +Z face only, brand color elsewhere
        <group onClick={interactive ? handleClick : undefined}>
          <mesh position={[0, 0.22, 0]} geometry={pouchGeometry}>
            <primitive object={bodyMaterial} attach="material-0" />
            <primitive object={bodyMaterial} attach="material-1" />
            <primitive object={bodyMaterial} attach="material-2" />
            <primitive object={bodyMaterial} attach="material-3" />
            <meshStandardMaterial attach="material-4" map={texture} roughness={0.3} metalness={0.1} />
            <primitive object={bodyMaterial} attach="material-5" />
          </mesh>
          {/* Top crimped seal */}
          <mesh geometry={pouchCrimpGeometry} position={[0, 0.44, 0]}>
            <meshStandardMaterial color={brandColor} metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
      ) : (
        // Realistic Packaging Box: Artwork on +Z face only, plain brand color on other faces
        <mesh
          position={[0, 0.22, 0]}
          geometry={boxGeometry}
          onClick={interactive ? handleClick : undefined}
        >
          <primitive object={bodyMaterial} attach="material-0" />
          <primitive object={bodyMaterial} attach="material-1" />
          <primitive object={bodyMaterial} attach="material-2" />
          <primitive object={bodyMaterial} attach="material-3" />
          <meshStandardMaterial
            attach="material-4"
            map={texture}
            roughness={0.25}
            metalness={0.1}
          />
          <primitive object={bodyMaterial} attach="material-5" />
        </mesh>
      )}
    </group>
  );
});
