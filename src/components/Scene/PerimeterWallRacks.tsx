import React from 'react';
import { Text } from '@react-three/drei';
import { WALL_UNITS, type WallUnitDef } from '../../utils/shelfSlotIndex';

const wallShelfHeights = [0.22, 0.58, 0.94, 1.30, 1.66];

const WallUnit: React.FC<{ def: WallUnitDef }> = React.memo(({ def }) => {
  const { position, rotationY, width, color, categoryTitle } = def;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back Wall Mount Panel - Light clean finish matching gondolas */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[width, 2.0, 0.06]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} metalness={0.15} />
      </mesh>

      {/* Top Department Header Board */}
      <group position={[0, 2.15, 0.08]}>
        <mesh>
          <boxGeometry args={[width, 0.28, 0.12]} />
          <meshStandardMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        <Text
          position={[0, 0, 0.07]}
          fontSize={0.15}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryTitle}
        </Text>
      </group>

      {/* 5 Shelf Boards & Price Rails (Products & Price Tags are rendered via InstancedShelfProducts) */}
      {wallShelfHeights.map((shelfY, sIdx) => (
        <group key={sIdx}>
          <mesh position={[0, shelfY, 0.24]}>
            <boxGeometry args={[width, 0.025, 0.44]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.2} roughness={0.35} />
          </mesh>
          <mesh position={[0, shelfY - 0.014, 0.46]}>
            <boxGeometry args={[width, 0.032, 0.015]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

export const PerimeterWallRacks: React.FC = () => {
  return (
    <group>
      {WALL_UNITS.map((unit) => (
        <WallUnit key={unit.id} def={unit} />
      ))}
    </group>
  );
};
