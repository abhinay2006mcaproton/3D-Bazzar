import React from 'react';
import { Text } from '@react-three/drei';
import { useFloorStore } from '../../store/floorStore';

export const EscalatorStairs: React.FC = () => {
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const goToFloor = useFloorStore((s) => s.goToFloor);

  return (
    <group position={[-12, 0, 0]}>
      {/* 3 Flights of Escalators/Stairs going up to Floor 1, 2, 3 */}
      {[0, 1, 2].map((f) => {
        const baseY = f * 6;
        const isCurrent = currentFloor === f;
        const isNext = currentFloor === f + 1;

        return (
          <group key={f} position={[0, baseY, 0]}>
            {/* Escalator Incline Beam */}
            <mesh position={[0, 3, 0]} rotation={[0, 0, -0.6]}>
              <boxGeometry args={[7.2, 0.4, 1.6]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
            </mesh>

            {/* Handrails */}
            <mesh position={[0, 3.8, -0.85]} rotation={[0, 0, -0.6]}>
              <cylinderGeometry args={[0.04, 0.04, 7.2, 8]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 3.8, 0.85]} rotation={[0, 0, -0.6]}>
              <cylinderGeometry args={[0.04, 0.04, 7.2, 8]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>

            {/* Interactive Step Plate: Up */}
            <group
              position={[2.8, 0.1, 0]}
              onClick={(e) => {
                e.stopPropagation();
                goToFloor(f + 1);
              }}
            >
              <mesh>
                <boxGeometry args={[1.5, 0.2, 1.8]} />
                <meshStandardMaterial
                  color={isCurrent ? '#f59e0b' : '#334155'}
                  emissive={isCurrent ? '#b45309' : '#000000'}
                  emissiveIntensity={0.5}
                />
              </mesh>
              <Text
                position={[0, 0.15, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.2}
                color="#ffffff"
                fontWeight="bold"
              >
                ▲ UP TO FLOOR {f + 1}
              </Text>
            </group>

            {/* Interactive Step Plate: Down */}
            <group
              position={[-2.8, 6.1, 0]}
              onClick={(e) => {
                e.stopPropagation();
                goToFloor(f);
              }}
            >
              <mesh>
                <boxGeometry args={[1.5, 0.2, 1.8]} />
                <meshStandardMaterial
                  color={isNext ? '#0284c7' : '#334155'}
                  emissive={isNext ? '#0369a1' : '#000000'}
                  emissiveIntensity={0.5}
                />
              </mesh>
              <Text
                position={[0, 0.15, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.2}
                color="#ffffff"
                fontWeight="bold"
              >
                ▼ DOWN TO FLOOR {f}
              </Text>
            </group>
          </group>
        );
      })}
    </group>
  );
};
