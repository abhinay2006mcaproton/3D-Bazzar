import React from 'react';
import { Text } from '@react-three/drei';
import type { Rack } from '../../types/store';
import { useCameraStore } from '../../store/cameraStore';
import { pointerGestureTracker } from '../../store/interactionStore';
import { SCALE } from '../../config/scale';

interface RackComponentProps {
  rack: Rack;
  categoryName?: string;
  categoryColor?: string;
}

const shelfHeights = [0.20, 0.55, 0.90, 1.25, 1.62];

export const RackComponent: React.FC<RackComponentProps> = React.memo(({
  rack,
  categoryName = 'GROCERY',
  categoryColor = '#1e3a8a',
}) => {
  const selectRack = useCameraStore((s) => s.selectRack);

  const handleRackClick = (e: any) => {
    if (!pointerGestureTracker.wasClick) return;
    e.stopPropagation();
    selectRack(rack);
  };

  return (
    <group
      position={rack.position}
      rotation={[0, rack.rotation, 0]}
      onClick={handleRackClick}
    >
      {/* Soft Contact Shadow on Floor Under Rack */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 1.1]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.24} />
      </mesh>

      {/* Heavy-Duty Retail Powder-Coated Metal Frame Uprights (Off-white / Slate, 1.80m height) */}
      <mesh position={[-1.6, 0.90, 0]}>
        <boxGeometry args={[0.07, SCALE.GONDOLA_HEIGHT, SCALE.GONDOLA_DEPTH]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.3} />
      </mesh>
      <mesh position={[1.6, 0.90, 0]}>
        <boxGeometry args={[0.07, SCALE.GONDOLA_HEIGHT, SCALE.GONDOLA_DEPTH]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.3} />
      </mesh>

      {/* Central Double-Sided Slotted Pegboard Divider (1.80m height) */}
      <mesh position={[0, 0.90, 0]}>
        <boxGeometry args={[3.15, SCALE.GONDOLA_HEIGHT - 0.04, 0.04]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
      </mesh>

      {/* Modern Clean Department Header Signboard resting cleanly on top frame at 1.80m */}
      <group position={[0, SCALE.GONDOLA_HEIGHT + 0.12, 0]}>
        <mesh>
          <boxGeometry args={[3.25, 0.24, 0.14]} />
          <meshStandardMaterial color={categoryColor} roughness={0.4} />
        </mesh>
        <Text
          position={[0, 0, 0.08]}
          fontSize={0.15}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryName.toUpperCase()}
        </Text>
        <Text
          position={[0, 0, -0.08]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.15}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {categoryName.toUpperCase()}
        </Text>
      </group>

      {/* 5 Real-world Shelf Tiers (Products & Price Tags are rendered via InstancedShelfProducts) */}
      {shelfHeights.map((shelfY, shelfIdx) => (
        <group key={shelfIdx}>
          {/* FRONT SHELF (+Z) */}
          <mesh position={[0, shelfY, 0.24]}>
            <boxGeometry args={[3.15, 0.03, 0.44]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.4} />
          </mesh>
          <mesh position={[0, shelfY - 0.015, 0.46]}>
            <boxGeometry args={[3.15, 0.035, 0.015]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>

          {/* BACK SHELF (-Z) */}
          <mesh position={[0, shelfY, -0.24]}>
            <boxGeometry args={[3.15, 0.03, 0.44]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.4} />
          </mesh>
          <mesh position={[0, shelfY - 0.015, -0.46]}>
            <boxGeometry args={[3.15, 0.035, 0.015]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
});
