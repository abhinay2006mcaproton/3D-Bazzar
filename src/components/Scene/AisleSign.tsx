import React from 'react';
import { Text } from '@react-three/drei';
import type { Aisle } from '../../types/store';

interface AisleSignProps {
  aisle: Aisle;
}

export const AisleSign: React.FC<AisleSignProps> = ({ aisle }) => {
  return (
    <group position={aisle.signPosition}>
      {/* Sign Suspension Wires */}
      <mesh position={[-1.2, 0.45, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.9, 6]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[1.2, 0.45, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.9, 6]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>

      {/* Main Board */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.8, 0.65, 0.08]} />
        <meshStandardMaterial color={aisle.color} roughness={0.3} />
      </mesh>

      {/* Front Face Text */}
      <Text
        position={[0, 0.1, 0.05]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {aisle.name.toUpperCase()}
      </Text>
      {aisle.hindiName && (
        <Text
          position={[0, -0.15, 0.05]}
          fontSize={0.14}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
        >
          {aisle.hindiName}
        </Text>
      )}

      {/* Back Face Text for 360 degree visibility */}
      <Text
        position={[0, 0.1, -0.05]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {aisle.name.toUpperCase()}
      </Text>
      {aisle.hindiName && (
        <Text
          position={[0, -0.15, -0.05]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.14}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
        >
          {aisle.hindiName}
        </Text>
      )}
    </group>
  );
};
