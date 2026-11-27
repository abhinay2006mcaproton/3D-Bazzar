import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useFloorStore } from '../../store/floorStore';

export const GlassElevator: React.FC = () => {
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const targetFloor = useFloorStore((s) => s.targetFloor);
  const isMoving = useFloorStore((s) => s.isElevatorMoving);
  const goToFloor = useFloorStore((s) => s.goToFloor);

  const cabRef = useRef<THREE.Group>(null);
  const targetY = (targetFloor ?? currentFloor) * 6;

  useFrame(() => {
    if (!cabRef.current) return;
    // Smooth lift movement up/down between floor heights (0, 6, 12, 18)
    cabRef.current.position.y = THREE.MathUtils.lerp(cabRef.current.position.y, targetY, 0.05);
  });

  return (
    <group position={[12, 0, 7]}>
      {/* 4-Story Vertical Steel Elevator Shaft Pillars */}
      {[-1.2, 1.2].map((x, xi) =>
        [-1.2, 1.2].map((z, zi) => (
          <mesh key={`${xi}-${zi}`} position={[x, 11, z]}>
            <boxGeometry args={[0.12, 24, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
          </mesh>
        ))
      )}

      {/* Shaft Overhead Machinery Room */}
      <mesh position={[0, 23.5, 0]}>
        <boxGeometry args={[2.8, 1.2, 2.8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </mesh>

      {/* Moving Glass Elevator Cab */}
      <group ref={cabRef} position={[0, 0, 0]}>
        {/* Cab Floor */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[2.2, 0.1, 2.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>

        {/* Cab Ceiling with recessed spotlight */}
        <mesh position={[0, 2.6, 0]}>
          <boxGeometry args={[2.2, 0.1, 2.2]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
        <pointLight position={[0, 2.4, 0]} intensity={1.2} color="#38bdf8" distance={4} />

        {/* Transparent Glass Walls */}
        {/* Left Glass */}
        <mesh position={[-1.05, 1.3, 0]}>
          <boxGeometry args={[0.05, 2.5, 2.1]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.35}
            roughness={0.1}
            transmission={0.8}
            ior={1.5}
          />
        </mesh>
        {/* Right Glass */}
        <mesh position={[1.05, 1.3, 0]}>
          <boxGeometry args={[0.05, 2.5, 2.1]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.35}
            roughness={0.1}
            transmission={0.8}
            ior={1.5}
          />
        </mesh>
        {/* Back Glass */}
        <mesh position={[0, 1.3, 1.05]}>
          <boxGeometry args={[2.1, 2.5, 0.05]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.35}
            roughness={0.1}
            transmission={0.8}
            ior={1.5}
          />
        </mesh>

        {/* Interactive Elevator Floor Call Panel Inside Lift */}
        <group position={[0.9, 1.4, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.3, 0.9, 0.05]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>

          {/* Floor Buttons (3, 2, 1, G) */}
          {[
            { num: 3, label: '3: TECH' },
            { num: 2, label: '2: KIDS' },
            { num: 1, label: '1: FASHION' },
            { num: 0, label: 'G: FOOD' }
          ].map((btn, i) => (
            <group
              key={btn.num}
              position={[0, 0.3 - i * 0.18, 0.03]}
              onClick={(e) => {
                e.stopPropagation();
                goToFloor(btn.num);
              }}
            >
              <mesh>
                <boxGeometry args={[0.24, 0.13, 0.02]} />
                <meshStandardMaterial
                  color={currentFloor === btn.num ? '#10b981' : '#334155'}
                  emissive={currentFloor === btn.num ? '#059669' : '#000000'}
                />
              </mesh>
              <Text
                position={[0, 0, 0.02]}
                fontSize={0.06}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                fontWeight="bold"
              >
                {btn.label}
              </Text>
            </group>
          ))}
        </group>

        {/* Elevator Header Status Display */}
        <group position={[0, 2.4, -1.05]}>
          <mesh>
            <planeGeometry args={[0.9, 0.25]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.12}
            color="#38bdf8"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            {isMoving ? '▲ ELEVATOR MOVING...' : `FLOOR ${currentFloor === 0 ? 'G (FOOD)' : currentFloor}`}
          </Text>
        </group>
      </group>
    </group>
  );
};
