import React from 'react';
import { Text } from '@react-three/drei';
import { useFloorStore } from '../../store/floorStore';

export const CentralGrandStairs: React.FC = () => {
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const rideEscalator = useFloorStore((s) => s.rideEscalator);

  return (
    <group position={[0, 0, 0]}>
      {/* Multi-Floor Central Stairs & Escalators (Floor 0 -> 1, 1 -> 2, 2 -> 3) */}
      {[0, 1, 2].map((f) => {
        const baseY = f * 6;
        const nextY = (f + 1) * 6;
        const isCurrent = currentFloor === f;
        const isNext = currentFloor === f + 1;

        const numSteps = 14;
        const startZ = -1.4;
        const endZ = -8.6;
        const totalRun = Math.abs(endZ - startZ); // 7.2m
        const stepRun = totalRun / numSteps; // ~0.514m
        const stepRise = 6.0 / numSteps; // ~0.428m

        return (
          <group key={f}>
            {/* ========================================================
                GRAND WELCOME ARCHWAY SIGN ABOVE STAIRCASE ENTRANCE
                ======================================================== */}
            <group position={[0, baseY + 4.2, -1.0]}>
              <mesh>
                <boxGeometry args={[7.4, 0.65, 0.16]} />
                <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
              </mesh>
              <Text
                position={[0, 0.08, 0.09]}
                fontSize={0.22}
                color="#38bdf8"
                anchorX="center"
                anchorY="middle"
                fontWeight="black"
              >
                ▲ GRAND ATRIUM STAIRCASE & ESCALATORS
              </Text>
              <Text
                position={[0, -0.16, 0.09]}
                fontSize={0.12}
                color="#fef08a"
                anchorX="center"
                anchorY="middle"
              >
                {f === 0 ? "WALK UP TO FLOOR 1: FASHION & APPAREL" : f === 1 ? "WALK UP TO FLOOR 2: KIDS & LIVING" : "WALK UP TO FLOOR 3: ELECTRONICS"}
              </Text>
            </group>

            {/* ========================================================
                LEFT: WIDE POLISHED BLACK GRANITE STAIRCASE (X: -2.0)
                ======================================================== */}
            <group position={[-2.0, 0, 0]}>
              {/* Granite Steps */}
              {Array.from({ length: numSteps }).map((_, stepIdx) => {
                const stepZ = startZ - (stepIdx + 0.5) * stepRun;
                const stepY = baseY + (stepIdx + 0.5) * stepRise;

                return (
                  <group key={stepIdx} position={[0, stepY, stepZ]}>
                    {/* Polished Granite Tread */}
                    <mesh>
                      <boxGeometry args={[3.0, 0.12, stepRun + 0.04]} />
                      <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.6} />
                    </mesh>
                    {/* Under-Step Cyan LED Glow Strip */}
                    <mesh position={[0, -0.06, (stepRun + 0.04) / 2 - 0.01]}>
                      <boxGeometry args={[2.9, 0.035, 0.02]} />
                      <meshBasicMaterial color="#38bdf8" />
                    </mesh>
                  </group>
                );
              })}

              {/* Glass Balustrade & Stainless Handrail Left */}
              <mesh position={[-1.52, baseY + 3.0, -5.0]} rotation={[-0.69, 0, 0]}>
                <boxGeometry args={[0.04, 0.95, 9.2]} />
                <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.3} transmission={0.9} roughness={0.1} />
              </mesh>
              <mesh position={[-1.52, baseY + 3.48, -5.0]} rotation={[-0.69, 0, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 9.2, 12]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
              </mesh>

              {/* Glass Balustrade & Stainless Handrail Center */}
              <mesh position={[1.52, baseY + 3.0, -5.0]} rotation={[-0.69, 0, 0]}>
                <boxGeometry args={[0.04, 0.95, 9.2]} />
                <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.3} transmission={0.9} roughness={0.1} />
              </mesh>
              <mesh position={[1.52, baseY + 3.48, -5.0]} rotation={[-0.69, 0, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 9.2, 12]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
              </mesh>
            </group>

            {/* ========================================================
                RIGHT: MOVING ESCALATOR BANK (X: 2.0)
                ======================================================== */}
            <group position={[2.0, 0, 0]}>
              {/* Up Escalator Incline Core (X: -0.75 relative = 1.25 world) */}
              <group position={[-0.75, 0, 0]}>
                <mesh position={[0, baseY + 2.9, -5.0]} rotation={[-0.69, 0, 0]}>
                  <boxGeometry args={[1.35, 0.45, 9.2]} />
                  <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
                </mesh>
                {/* Handrails */}
                <mesh position={[-0.7, baseY + 3.45, -5.0]} rotation={[-0.69, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 9.2, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.4} />
                </mesh>
                <mesh position={[0.7, baseY + 3.45, -5.0]} rotation={[-0.69, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 9.2, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.4} />
                </mesh>
              </group>

              {/* Down Escalator Incline Core (X: 0.75 relative = 2.75 world) */}
              <group position={[0.75, 0, 0]}>
                <mesh position={[0, baseY + 2.9, -5.0]} rotation={[-0.69, 0, 0]}>
                  <boxGeometry args={[1.35, 0.45, 9.2]} />
                  <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
                </mesh>
                {/* Handrails */}
                <mesh position={[-0.7, baseY + 3.45, -5.0]} rotation={[-0.69, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 9.2, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.4} />
                </mesh>
                <mesh position={[0.7, baseY + 3.45, -5.0]} rotation={[-0.69, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 9.2, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.4} />
                </mesh>
              </group>
            </group>

            {/* ========================================================
                TOP LANDING PLATFORM (Connects into Upper Floor Slab)
                ======================================================== */}
            <mesh position={[0, nextY - 0.06, -9.6]}>
              <boxGeometry args={[7.2, 0.12, 2.0]} />
              <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.5} />
            </mesh>

            {/* ========================================================
                INTERACTIVE STEP PLATE: UP ESCALATOR
                ======================================================== */}
            <group
              position={[1.25, baseY + 0.08, -0.9]}
              onClick={(e) => {
                e.stopPropagation();
                rideEscalator(f + 1);
              }}
            >
              <mesh>
                <boxGeometry args={[1.5, 0.14, 1.0]} />
                <meshStandardMaterial
                  color={isCurrent ? '#f59e0b' : '#1e293b'}
                  emissive={isCurrent ? '#b45309' : '#000000'}
                  emissiveIntensity={0.6}
                />
              </mesh>
              <Text
                position={[0, 0.09, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.16}
                color="#ffffff"
                fontWeight="black"
              >
                ▲ RIDE ESCALATOR (FLOOR {f + 1})
              </Text>
            </group>

            {/* ========================================================
                INTERACTIVE STEP PLATE: DOWN ESCALATOR
                ======================================================== */}
            <group
              position={[2.75, nextY + 0.08, -9.5]}
              onClick={(e) => {
                e.stopPropagation();
                rideEscalator(f);
              }}
            >
              <mesh>
                <boxGeometry args={[1.5, 0.14, 1.0]} />
                <meshStandardMaterial
                  color={isNext ? '#0284c7' : '#1e293b'}
                  emissive={isNext ? '#0369a1' : '#000000'}
                  emissiveIntensity={0.6}
                />
              </mesh>
              <Text
                position={[0, 0.09, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.16}
                color="#ffffff"
                fontWeight="black"
              >
                ▼ DOWN ESCALATOR (FLOOR {f})
              </Text>
            </group>
          </group>
        );
      })}
    </group>
  );
};
