import React, { useState } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import type { Product } from '../../types/store';
import { getProductTexture } from '../../utils/textureGenerator';
import { useCartStore } from '../../store/cartStore';
import { useInteractionStore, pointerGestureTracker } from '../../store/interactionStore';
import { formatINR } from '../../utils/format';
import { soundFX } from '../../utils/soundFX';

interface ProductMeshProps {
  product: Product;
  position: [number, number, number];
  rotationY?: number;
  interactive?: boolean;
}

// Material cache for solid colored parts to optimize memory and draw batches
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
const jarGlassMat = new THREE.MeshStandardMaterial({
  color: '#e2e8f0',
  roughness: 0.12,
  metalness: 0.1,
  transparent: true,
  opacity: 0.88
});
const jarLidMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.3, metalness: 0.6 });
const canMetalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.2, metalness: 0.85 });
const cartonCapMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });

export const ProductMesh: React.FC<ProductMeshProps> = React.memo(({
  product,
  position,
  rotationY = 0,
  interactive = true
}) => {
  const [hovered, setHovered] = useState(false);
  const texture = getProductTexture(product);
  const aimedProductId = useInteractionStore((s) => s.aimedProductId);
  const isPointerLocked = useInteractionStore((s) => s.isPointerLocked);
  const isAimed = isPointerLocked && aimedProductId === product.id;
  const showHover = !isPointerLocked && hovered;

  const handleClick = (e: any) => {
    if (!interactive) return;
    // Ignore clicks that were actually drag-to-look or long-hold (>= 250ms) gestures
    if (!pointerGestureTracker.wasClick) return;
    e.stopPropagation();
    soundFX.playScannerBeep();
    const qtyToAdd = e.shiftKey ? 5 : 1;
    const screenX = e.clientX || window.innerWidth / 2;
    const screenY = e.clientY || window.innerHeight / 2;

    for (let i = 0; i < qtyToAdd; i++) {
      useCartStore.getState().addItem(product.id, 'You', i === 0 ? { x: screenX, y: screenY } : undefined);
    }
    useInteractionStore.getState().showToast(product.id, qtyToAdd, product.name);
  };

  const handlePointerOver = (e: any) => {
    if (!interactive) return;
    e.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = (e: any) => {
    if (!interactive) return;
    e.stopPropagation();
    setHovered(false);
  };

  const brandColor = product.imageColor || '#334155';
  const bodyMaterial = getSolidMaterial(brandColor, 0.45, 0.1);

  // Physical Dimensions in meters (converted from cm in store data)
  const rawW = product.dimensions?.w || 14;
  const rawH = product.dimensions?.h || 20;
  const rawD = product.dimensions?.d || 8;

  // Scale factor mapping cm to 3D shelf space
  // Normalized so a 5kg bag (38cm) is ~0.38m high and a 100g spice box (12.5cm) is ~0.15m high
  const dimW = Math.max(0.08, Math.min(0.38, rawW * 0.011));
  const dimH = Math.max(0.12, Math.min(0.46, rawH * 0.011));
  const dimD = Math.max(0.05, Math.min(0.24, rawD * 0.011));

  const shape = product.shape || 'box';

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      userData={{ productId: product.id }}
      onPointerOver={interactive ? handlePointerOver : undefined}
      onPointerOut={interactive ? handlePointerOut : undefined}
    >
      {/* 1.3x Invisible Hitbox for forgiving, responsive raycasting (must stay visible={true} for Three.Raycaster) */}
      {interactive && (
        <mesh
          position={[0, dimH * 0.5, 0]}
          onClick={handleClick}
          userData={{ productId: product.id }}
        >
          <boxGeometry args={[dimW * 1.3, dimH * 1.3, dimD * 1.3]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Aimed / Hovered Subtle Glowing Outline Box */}
      {(showHover || isAimed) && (
        <mesh position={[0, dimH * 0.5, 0]}>
          <boxGeometry args={[dimW * 1.06, dimH * 1.06, dimD * 1.06]} />
          <meshBasicMaterial color="#34d399" wireframe transparent opacity={0.65} />
        </mesh>
      )}

      {/* 3D Dynamic Floating Retail Price Tag on Pointer Hover / Aim */}
      {(showHover || isAimed) && (
        <group position={[0, dimH + 0.08, 0]}>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[0.36, 0.13]} />
            <meshBasicMaterial color="#0f172a" transparent opacity={0.92} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, -0.001]}>
            <planeGeometry args={[0.366, 0.136]} />
            <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
          </mesh>
          <Text
            position={[0, 0.024, 0.01]}
            fontSize={0.036}
            color="#f8fafc"
            anchorX="center"
            anchorY="middle"
            maxWidth={0.34}
            fontWeight="bold"
          >
            {product.name.slice(0, 20)}
          </Text>
          <Text
            position={[0, -0.024, 0.01]}
            fontSize={0.04}
            color="#34d399"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            {`${formatINR(product.price)}  •  + Add`}
          </Text>
        </group>
      )}

      {shape === 'bottle' ? (
        // ==========================================
        // 1. REALISTIC BOTTLE (Oil, Shampoos, Sauces)
        // ==========================================
        <group onClick={interactive ? handleClick : undefined}>
          {/* Main Cylindrical / Contoured Body */}
          <mesh position={[0, dimH * 0.35, 0]} material={bodyMaterial}>
            <cylinderGeometry args={[dimW * 0.48, dimW * 0.48, dimH * 0.7, 16]} />
          </mesh>
          {/* Curved Front-Only Label Facing +Z */}
          <mesh position={[0, dimH * 0.35, 0]}>
            <cylinderGeometry
              args={[dimW * 0.49, dimW * 0.49, dimH * 0.55, 16, 1, true, 0.55 * Math.PI, 0.9 * Math.PI]}
            />
            <meshStandardMaterial
              map={texture}
              roughness={0.25}
              metalness={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Tapered Shoulder */}
          <mesh position={[0, dimH * 0.78, 0]} material={bodyMaterial}>
            <cylinderGeometry args={[dimW * 0.22, dimW * 0.48, dimH * 0.16, 16]} />
          </mesh>
          {/* Bottle Neck */}
          <mesh position={[0, dimH * 0.89, 0]} material={bottleNeckMat}>
            <cylinderGeometry args={[dimW * 0.2, dimW * 0.2, dimH * 0.08, 12]} />
          </mesh>
          {/* Bottle Screw / Dispenser Cap */}
          <mesh position={[0, dimH * 0.95, 0]} material={bottleCapMat}>
            <cylinderGeometry args={[dimW * 0.22, dimW * 0.22, dimH * 0.06, 12]} />
          </mesh>
        </group>
      ) : shape === 'pouch' ? (
        // ==========================================
        // 2. REALISTIC POUCH (Atta, Dal, Rice, Chips)
        // ==========================================
        <group onClick={interactive ? handleClick : undefined}>
          <mesh position={[0, dimH * 0.48, 0]}>
            <boxGeometry args={[dimW, dimH * 0.96, dimD]} />
            <primitive object={bodyMaterial} attach="material-0" />
            <primitive object={bodyMaterial} attach="material-1" />
            <primitive object={bodyMaterial} attach="material-2" />
            <primitive object={bodyMaterial} attach="material-3" />
            <meshStandardMaterial attach="material-4" map={texture} roughness={0.3} metalness={0.1} />
            <primitive object={bodyMaterial} attach="material-5" />
          </mesh>
          {/* Top Crimped Packaging Seal */}
          <mesh position={[0, dimH * 0.98, 0]}>
            <boxGeometry args={[dimW * 1.04, 0.024, 0.02]} />
            <meshStandardMaterial color={brandColor} metalness={0.35} roughness={0.4} />
          </mesh>
        </group>
      ) : shape === 'jar' ? (
        // ==========================================
        // 3. REALISTIC GLASS / PLASTIC JAR (Coffee, Cream, Oils)
        // ==========================================
        <group onClick={interactive ? handleClick : undefined}>
          {/* Translucent Jar Body */}
          <mesh position={[0, dimH * 0.44, 0]} material={jarGlassMat}>
            <cylinderGeometry args={[dimW * 0.48, dimW * 0.48, dimH * 0.88, 18]} />
          </mesh>
          {/* Jar Label Wrap */}
          <mesh position={[0, dimH * 0.44, 0]}>
            <cylinderGeometry
              args={[dimW * 0.49, dimW * 0.49, dimH * 0.65, 18, 1, true, 0.55 * Math.PI, 0.9 * Math.PI]}
            />
            <meshStandardMaterial
              map={texture}
              roughness={0.2}
              metalness={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Threaded Lid / Cap */}
          <mesh position={[0, dimH * 0.92, 0]} material={jarLidMat}>
            <cylinderGeometry args={[dimW * 0.5, dimW * 0.5, dimH * 0.12, 18]} />
          </mesh>
        </group>
      ) : shape === 'can' ? (
        // ==========================================
        // 4. REALISTIC METAL CAN / TIN (Sweets, Tin Cans)
        // ==========================================
        <group onClick={interactive ? handleClick : undefined}>
          {/* Metallic Can Core */}
          <mesh position={[0, dimH * 0.5, 0]} material={canMetalMat}>
            <cylinderGeometry args={[dimW * 0.48, dimW * 0.48, dimH, 18]} />
          </mesh>
          {/* Cylindrical Wrap Label Facing +Z */}
          <mesh position={[0, dimH * 0.5, 0]}>
            <cylinderGeometry
              args={[dimW * 0.49, dimW * 0.49, dimH * 0.84, 18, 1, true, 0.55 * Math.PI, 0.9 * Math.PI]}
            />
            <meshStandardMaterial
              map={texture}
              roughness={0.25}
              metalness={0.1}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Top Ring Rim */}
          <mesh position={[0, dimH * 0.98, 0]} material={canMetalMat}>
            <torusGeometry args={[dimW * 0.46, 0.012, 8, 18]} />
          </mesh>
        </group>
      ) : shape === 'carton' ? (
        // ==========================================
        // 5. REALISTIC TETRA-PAK CARTON (Milk, Juice, Butter)
        // ==========================================
        <group onClick={interactive ? handleClick : undefined}>
          <mesh position={[0, dimH * 0.5, 0]}>
            <boxGeometry args={[dimW, dimH, dimD]} />
            <primitive object={bodyMaterial} attach="material-0" />
            <primitive object={bodyMaterial} attach="material-1" />
            <primitive object={bodyMaterial} attach="material-2" />
            <primitive object={bodyMaterial} attach="material-3" />
            <meshStandardMaterial attach="material-4" map={texture} roughness={0.28} metalness={0.08} />
            <primitive object={bodyMaterial} attach="material-5" />
          </mesh>
          {/* Plastic Pouring Spout Cap on top */}
          <mesh position={[dimW * 0.22, dimH + 0.016, 0]} material={cartonCapMat}>
            <cylinderGeometry args={[0.02, 0.02, 0.022, 10]} />
          </mesh>
        </group>
      ) : (
        // ==========================================
        // 6. REALISTIC PACKAGING BOX (Biscuits, Cereals, Spices)
        // ==========================================
        <mesh
          position={[0, dimH * 0.5, 0]}
          onClick={interactive ? handleClick : undefined}
        >
          <boxGeometry args={[dimW, dimH, dimD]} />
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
