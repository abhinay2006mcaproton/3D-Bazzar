import React from 'react';
import { Text } from '@react-three/drei';
import { ProductMesh } from './ProductMesh';
import { productsMap } from '../../store/cartStore';

interface WallUnitProps {
  position: [number, number, number];
  rotationY: number;
  width: number;
  color: string;
  categoryTitle: string;
  productIds: string[];
}

const WallUnit: React.FC<WallUnitProps> = ({
  position,
  rotationY,
  width,
  color,
  categoryTitle,
  productIds
}) => {
  const shelfHeights = [0.4, 1.15, 1.9, 2.65];
  const itemsPerShelf = Math.floor(width / 1.4);
  const spacing = (width - 0.6) / itemsPerShelf;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back Wall Mount Panel */}
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[width, 3.6, 0.08]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Top Department Header Board */}
      <group position={[0, 3.45, 0.1]}>
        <mesh>
          <boxGeometry args={[width, 0.45, 0.14]} />
          <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
        </mesh>
        <Text
          position={[0, 0, 0.08]}
          fontSize={0.22}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryTitle}
        </Text>
      </group>

      {/* 4 Levels of Shelves Packed with Products */}
      {shelfHeights.map((shelfY, sIdx) => {
        return (
          <group key={sIdx}>
            {/* Shelf metal plate */}
            <mesh position={[0, shelfY, 0.28]}>
              <boxGeometry args={[width, 0.03, 0.52]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Front Price Rail */}
            <mesh position={[0, shelfY - 0.015, 0.54]}>
              <boxGeometry args={[width, 0.035, 0.015]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>

            {/* Products along this shelf */}
            {Array.from({ length: itemsPerShelf }).map((_, pIdx) => {
              const pid = productIds[(sIdx * itemsPerShelf + pIdx) % productIds.length];
              const product = productsMap[pid];
              if (!product) return null;

              const xPos = -width / 2 + 0.35 + pIdx * spacing;
              return (
                <ProductMesh
                  key={`${pid}-${sIdx}-${pIdx}`}
                  product={product}
                  position={[xPos, shelfY + 0.015, 0.35]}
                  rotationY={0}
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

export const PerimeterWallRacks: React.FC = () => {
  const produceIds = ['prod_28', 'prod_29', 'prod_30', 'prod_31', 'prod_32', 'prod_53', 'prod_54'];
  const stapleIds = ['prod_1', 'prod_3', 'prod_4', 'prod_14', 'prod_15', 'prod_34', 'prod_49', 'prod_51', 'prod_55'];
  const snackIds = ['prod_7', 'prod_8', 'prod_9', 'prod_10', 'prod_35', 'prod_38', 'prod_42', 'prod_43', 'prod_47', 'prod_56'];
  const beverageIds = ['prod_5', 'prod_6', 'prod_37', 'prod_41', 'prod_50', 'prod_57'];
  const cleaningIds = ['prod_20', 'prod_21', 'prod_22', 'prod_23', 'prod_39', 'prod_48', 'prod_52', 'prod_60'];
  const personalIds = ['prod_24', 'prod_25', 'prod_26', 'prod_27', 'prod_40', 'prod_44', 'prod_59'];
  const dairyIds = ['prod_16', 'prod_17', 'prod_18', 'prod_19', 'prod_45', 'prod_46'];

  return (
    <group>
      {/* BACK WALL RACKS */}
      <WallUnit
        position={[-8.8, 0, -10.5]}
        rotationY={0}
        width={9.8}
        color="#1d4ed8"
        categoryTitle="DAIRY & CHILLED GOODS"
        productIds={dairyIds}
      />
      <WallUnit
        position={[8.8, 0, -10.5]}
        rotationY={0}
        width={9.8}
        color="#6d28d9"
        categoryTitle="CLEANING & LAUNDRY CARE"
        productIds={cleaningIds}
      />

      {/* LEFT WALL RACKS */}
      <WallUnit
        position={[-14.4, 0, -4.5]}
        rotationY={Math.PI / 2}
        width={8.8}
        color="#15803d"
        categoryTitle="FARM FRESH PRODUCE"
        productIds={produceIds}
      />
      <WallUnit
        position={[-14.4, 0, 4.5]}
        rotationY={Math.PI / 2}
        width={8.8}
        color="#c2410c"
        categoryTitle="COOKING OILS & SPICES"
        productIds={['prod_2', 'prod_11', 'prod_12', 'prod_13', 'prod_33', 'prod_36', 'prod_55']}
      />

      {/* RIGHT WALL RACKS */}
      <WallUnit
        position={[14.4, 0, -4.5]}
        rotationY={-Math.PI / 2}
        width={8.8}
        color="#0e7490"
        categoryTitle="PERSONAL CARE & HYGIENE"
        productIds={personalIds}
      />
      <WallUnit
        position={[14.4, 0, 4.5]}
        rotationY={-Math.PI / 2}
        width={8.8}
        color="#be123c"
        categoryTitle="SNACKS, BISCUITS & CHAI"
        productIds={[...snackIds, ...beverageIds]}
      />

      {/* FRONT WALL RACKS */}
      <WallUnit
        position={[-9.2, 0, 10.6]}
        rotationY={Math.PI}
        width={7.8}
        color="#b45309"
        categoryTitle="DAILY STAPLES & FLOUR"
        productIds={stapleIds}
      />
      <WallUnit
        position={[9.2, 0, 10.6]}
        rotationY={Math.PI}
        width={7.8}
        color="#0369a1"
        categoryTitle="BEVERAGES & INSTANT FOODS"
        productIds={[...beverageIds, 'prod_10', 'prod_49', 'prod_58']}
      />
    </group>
  );
};
