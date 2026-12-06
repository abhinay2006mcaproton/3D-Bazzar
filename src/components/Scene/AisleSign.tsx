import React from 'react';
import { Text } from '@react-three/drei';
import type { Aisle } from '../../types/store';
import { SCALE } from '../../config/scale';

interface AisleSignProps {
  aisle: Aisle;
}

export const AisleSign: React.FC<AisleSignProps> = ({ aisle }) => {
  // Hang cleanly between 2.75m and 2.9m: above eye level (1.58m) and top shelf (1.65m), well below ceiling (4.8m)
  const [posX, , posZ] = aisle.signPosition;
  const hangY = SCALE.AISLE_SIGN_HEIGHT;
  const wireLength = SCALE.CEILING_HEIGHT - hangY;

  return (
    <group position={[posX, hangY, posZ]}>
      {/* Sign Suspension Wires reaching up to ceiling */}
      <mesh position={[-1.2, wireLength / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, wireLength, 6]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[1.2, wireLength / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, wireLength, 6]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>

      {/* Main Board */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.8, 0.55, 0.08]} />
        <meshStandardMaterial color={aisle.color} roughness={0.3} />
      </mesh>

      {/* Front Face Text */}
      <Text
        position={[0, 0.08, 0.05]}
        fontSize={0.18}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {aisle.name.toUpperCase()}
      </Text>
      {aisle.hindiName && (
        <Text
          position={[0, -0.12, 0.05]}
          fontSize={0.13}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
        >
          {aisle.hindiName}
        </Text>
      )}

      {/* Back Face Text for 360 degree visibility */}
      <Text
        position={[0, 0.08, -0.05]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.18}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {aisle.name.toUpperCase()}
      </Text>
      {aisle.hindiName && (
        <Text
          position={[0, -0.12, -0.05]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.13}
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

