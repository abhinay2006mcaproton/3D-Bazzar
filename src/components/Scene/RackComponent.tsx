import React from 'react';
import { Text } from '@react-three/drei';
import type { Rack } from '../../types/store';
import { ProductMesh } from './ProductMesh';
import { productsMap } from '../../store/cartStore';
import { useCameraStore } from '../../store/cameraStore';

interface RackComponentProps {
  rack: Rack;
  categoryName?: string;
  categoryColor?: string;
}

export const RackComponent: React.FC<RackComponentProps> = ({
  rack,
  categoryName = 'GROCERY',
  categoryColor = '#1e3a8a'
}) => {
  const selectRack = useCameraStore((s) => s.selectRack);

  const handleRackClick = (e: any) => {
    e.stopPropagation();
    selectRack(rack);
  };

  const fallbackProductList = [
    'prod_1', 'prod_2', 'prod_3', 'prod_4', 'prod_5', 'prod_6', 'prod_7', 'prod_8',
    'prod_9', 'prod_10', 'prod_11', 'prod_12', 'prod_13', 'prod_14', 'prod_15',
    'prod_16', 'prod_17', 'prod_18', 'prod_20', 'prod_24', 'prod_28', 'prod_30',
    'prod_34', 'prod_35', 'prod_36', 'prod_42', 'prod_43', 'prod_51', 'prod_55'
  ];

  // 4 Full Shelf Tiers: Y = 0.35, 1.05, 1.75, 2.45
  const shelfHeights = [0.35, 1.05, 1.75, 2.45];
  // 6 perfectly spaced products per tier across 3.2m width (0.5m spacing)
  const itemsPerShelf = 6;
  const spacing = 3.0 / itemsPerShelf;

  return (
    <group
      position={rack.position}
      rotation={[0, rack.rotation, 0]}
      onClick={handleRackClick}
    >
      {/* Heavy-Duty Retail Powder-Coated Metal Frame Uprights (Off-white / Slate) */}
      <mesh position={[-1.6, 1.45, 0]}>
        <boxGeometry args={[0.07, 2.9, 0.9]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.3} />
      </mesh>
      <mesh position={[1.6, 1.45, 0]}>
        <boxGeometry args={[0.07, 2.9, 0.9]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.3} />
      </mesh>

      {/* Central Double-Sided Slotted Pegboard Divider */}
      <mesh position={[0, 1.45, 0]}>
        <boxGeometry args={[3.15, 2.85, 0.04]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
      </mesh>

      {/* Modern Clean Department Header Signboard */}
      <group position={[0, 3.0, 0]}>
        <mesh>
          <boxGeometry args={[3.25, 0.44, 0.16]} />
          <meshStandardMaterial color={categoryColor} roughness={0.4} />
        </mesh>
        {/* Front Category Name */}
        <Text
          position={[0, 0, 0.09]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryName.toUpperCase()}
        </Text>
        {/* Back Category Name */}
        <Text
          position={[0, 0, -0.09]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryName.toUpperCase()}
        </Text>
      </group>

      {/* 4 SHELF TIERS - FULLY DOUBLE-SIDED (FRONT & BACK) */}
      {shelfHeights.map((shelfY, shelfIdx) => {
        const existingShelf = rack.shelves?.[shelfIdx];
        const populatedFrontIds: string[] = [];
        const populatedBackIds: string[] = [];

        for (let i = 0; i < itemsPerShelf; i++) {
          if (existingShelf && existingShelf.productIds?.length > 0) {
            populatedFrontIds.push(existingShelf.productIds[i % existingShelf.productIds.length]);
            populatedBackIds.push(
              existingShelf.productIds[(existingShelf.productIds.length - 1 - i + 10) % existingShelf.productIds.length]
            );
          } else {
            populatedFrontIds.push(fallbackProductList[(shelfIdx * 5 + i) % fallbackProductList.length]);
            populatedBackIds.push(fallbackProductList[(shelfIdx * 5 + i + 7) % fallbackProductList.length]);
          }
        }

        return (
          <group key={shelfIdx}>
            {/* FRONT SHELF (+Z) */}
            <mesh position={[0, shelfY, 0.24]}>
              <boxGeometry args={[3.15, 0.03, 0.44]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.4} />
            </mesh>
            {/* Realistic Electronic Shelf Label (ESL) Strip */}
            <mesh position={[0, shelfY - 0.015, 0.46]}>
              <boxGeometry args={[3.15, 0.035, 0.015]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>

            {/* Front Items */}
            {populatedFrontIds.map((prodId, pIdx) => {
              const product = productsMap[prodId];
              if (!product) return null;
              const xPos = -1.5 + spacing * 0.5 + pIdx * spacing;

              return (
                <ProductMesh
                  key={`front-${prodId}-${shelfIdx}-${pIdx}`}
                  product={product}
                  position={[xPos, shelfY + 0.015, 0.32]}
                  rotationY={0}
                  interactive={true}
                />
              );
            })}

            {/* BACK SHELF (-Z) */}
            <mesh position={[0, shelfY, -0.24]}>
              <boxGeometry args={[3.15, 0.03, 0.44]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.4} />
            </mesh>
            {/* Back Electronic Shelf Label Strip */}
            <mesh position={[0, shelfY - 0.015, -0.46]}>
              <boxGeometry args={[3.15, 0.035, 0.015]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>

            {/* Back Items */}
            {populatedBackIds.map((prodId, pIdx) => {
              const product = productsMap[prodId];
              if (!product) return null;
              const xPos = -1.5 + spacing * 0.5 + pIdx * spacing;

              return (
                <ProductMesh
                  key={`back-${prodId}-${shelfIdx}-${pIdx}`}
                  product={product}
                  position={[xPos, shelfY + 0.015, -0.32]}
                  rotationY={Math.PI}
                  interactive={true}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
