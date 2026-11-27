import React from 'react';
import type { Product } from '../../types/store';
import { getProductTexture } from '../../utils/textureGenerator';
import { useCartStore } from '../../store/cartStore';

interface ProductMeshProps {
  product: Product;
  position: [number, number, number];
  rotationY?: number;
  interactive?: boolean;
}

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

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {isBottle ? (
        // Realistic Bottle
        <group onClick={interactive ? handleClick : undefined}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.38, 14]} />
            <meshStandardMaterial
              map={texture}
              roughness={0.2}
              metalness={0.15}
            />
          </mesh>
          {/* Bottle Neck & Red/Gold Cap */}
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.05, 0.08, 0.08, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.04, 10]} />
            <meshStandardMaterial color="#dc2626" roughness={0.2} />
          </mesh>
        </group>
      ) : isPouch ? (
        // Realistic Pouch with Crimp Top
        <group onClick={interactive ? handleClick : undefined}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.16, 0.15, 0.42, 14]} />
            <meshStandardMaterial
              map={texture}
              roughness={0.35}
              metalness={0.1}
            />
          </mesh>
          {/* Top crimped seal */}
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.32, 0.03, 0.03]} />
            <meshStandardMaterial color={product.imageColor || '#b45309'} metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      ) : (
        // Realistic Packaging Box with Front and Back Textured Face
        <mesh
          position={[0, 0.22, 0]}
          onClick={interactive ? handleClick : undefined}
        >
          <boxGeometry args={[0.34, 0.44, 0.22]} />
          <meshStandardMaterial attach="material-0" color={product.imageColor || '#334155'} roughness={0.6} />
          <meshStandardMaterial attach="material-1" color={product.imageColor || '#334155'} roughness={0.6} />
          <meshStandardMaterial attach="material-2" color={product.imageColor || '#334155'} roughness={0.6} />
          <meshStandardMaterial attach="material-3" color={product.imageColor || '#334155'} roughness={0.6} />
          <meshStandardMaterial
            attach="material-4"
            map={texture}
            roughness={0.25}
            metalness={0.1}
          />
          <meshStandardMaterial
            attach="material-5"
            map={texture}
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
      )}
    </group>
  );
});
