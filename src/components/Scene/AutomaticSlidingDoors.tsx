import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useCameraStore } from '../../store/cameraStore';

interface AutomaticSlidingDoorsProps {
  position?: [number, number, number];
}

export const AutomaticSlidingDoors: React.FC<AutomaticSlidingDoorsProps> = ({
  position = [0, 0, 11]
}) => {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const sensorLightRef = useRef<THREE.PointLight>(null);

  const userPosition = useCameraStore((s) => s.userPosition);

  // Sensor zone: check distance of player to the entrance doors
  // Door is at Z = 11. If user is within Z: [8.5 .. 13.5] and X: [-3.5 .. 3.5], open doors!
  const isNearDoor =
    Math.abs(userPosition[0] - position[0]) < 3.8 &&
    Math.abs(userPosition[2] - position[2]) < 3.2;

  useFrame((_, delta) => {
    if (!leftDoorRef.current || !rightDoorRef.current) return;

    // Target slide offsets: 0 (closed) to 1.4m (fully open)
    const targetSlide = isNearDoor ? 1.4 : 0.0;
    const lerpSpeed = delta * 4;

    leftDoorRef.current.position.x = THREE.MathUtils.lerp(
      leftDoorRef.current.position.x,
      -0.75 - targetSlide,
      lerpSpeed
    );

    rightDoorRef.current.position.x = THREE.MathUtils.lerp(
      rightDoorRef.current.position.x,
      0.75 + targetSlide,
      lerpSpeed
    );

    // Sensor LED indicator: green when detected & opening, amber when idle
    if (sensorLightRef.current) {
      sensorLightRef.current.color.set(isNearDoor ? '#10b981' : '#f59e0b');
    }
  });

  return (
    <group position={position}>
      {/* ========================================================
          PORTAL ENTRANCE ARCH & SENSOR HOUSING
          ======================================================== */}
      {/* Top Header Beam with Motion Sensor */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[4.8, 0.45, 0.35]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Modern Mall Entrance Brand Header */}
      <group position={[0, 3.85, 0.05]}>
        <mesh>
          <boxGeometry args={[5.2, 0.75, 0.15]} />
          <meshStandardMaterial color="#0284c7" metalness={0.6} roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.1, 0.09]}
          fontSize={0.24}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="black"
        >
          ⬇ MAIN MALL ENTRY ⬇
        </Text>
        <Text
          position={[0, -0.16, 0.09]}
          fontSize={0.13}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          WELCOME • ENTRY ONLY • PUSH TROLLEY INSIDE
        </Text>
      </group>

      {/* Overhead Motion Detector Eye with Indicator LED */}
      <mesh position={[0, 2.95, 0.12]}>
        <boxGeometry args={[0.4, 0.1, 0.15]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <pointLight
        ref={sensorLightRef}
        position={[0, 2.88, 0.2]}
        intensity={1.2}
        distance={3.5}
        color="#10b981"
      />

      {/* Side Fixed Glass Panels & Stainless Mullions */}
      {/* Left Outer Mullion */}
      <mesh position={[-2.35, 1.5, 0]}>
        <boxGeometry args={[0.1, 3.0, 0.25]} />
        <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Left Fixed Glass Pane */}
      <mesh position={[-1.9, 1.5, 0]}>
        <boxGeometry args={[0.8, 2.95, 0.05]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          transparent
          opacity={0.3}
          roughness={0.1}
          transmission={0.9}
        />
      </mesh>

      {/* Right Fixed Glass Pane */}
      <mesh position={[1.9, 1.5, 0]}>
        <boxGeometry args={[0.8, 2.95, 0.05]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          transparent
          opacity={0.3}
          roughness={0.1}
          transmission={0.9}
        />
      </mesh>
      {/* Right Outer Mullion */}
      <mesh position={[2.35, 1.5, 0]}>
        <boxGeometry args={[0.1, 3.0, 0.25]} />
        <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Stainless Steel Overhead Door Track */}
      <mesh position={[0, 3.0, 0]}>
        <boxGeometry args={[4.6, 0.06, 0.18]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>

      {/* Floor Threshold Guide Strip */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 0.25]} />
        <meshStandardMaterial color="#475569" metalness={0.8} />
      </mesh>

      {/* ========================================================
          SLIDING AUTOMATIC GLASS DOORS (LEFT & RIGHT)
          ======================================================== */}
      {/* Left Glass Door Panel */}
      <group ref={leftDoorRef} position={[-0.75, 0, 0]}>
        {/* Stainless Steel Frame */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[1.45, 2.95, 0.06]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.35}
            roughness={0.05}
            transmission={0.85}
            ior={1.52}
          />
        </mesh>
        {/* Left Frame Border */}
        <mesh position={[-0.7, 1.5, 0]}>
          <boxGeometry args={[0.04, 2.95, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        <mesh position={[0.7, 1.5, 0]}>
          <boxGeometry args={[0.04, 2.95, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        {/* Red Warning / Push Safety Bar on Glass */}
        <mesh position={[0, 1.1, 0.035]}>
          <boxGeometry args={[1.3, 0.04, 0.02]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
        {/* Automatic Door Icon Decal */}
        <Text
          position={[0, 1.5, 0.035]}
          fontSize={0.12}
          color="#ffffff"
          fontWeight="bold"
        >
          AUTOMATIC DOOR
        </Text>
      </group>

      {/* Right Glass Door Panel */}
      <group ref={rightDoorRef} position={[0.75, 0, 0]}>
        {/* Stainless Steel Frame */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[1.45, 2.95, 0.06]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.35}
            roughness={0.05}
            transmission={0.85}
            ior={1.52}
          />
        </mesh>
        {/* Right Frame Border */}
        <mesh position={[-0.7, 1.5, 0]}>
          <boxGeometry args={[0.04, 2.95, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        <mesh position={[0.7, 1.5, 0]}>
          <boxGeometry args={[0.04, 2.95, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        {/* Red Warning / Push Safety Bar on Glass */}
        <mesh position={[0, 1.1, 0.035]}>
          <boxGeometry args={[1.3, 0.04, 0.02]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
        {/* Automatic Door Icon Decal */}
        <Text
          position={[0, 1.5, 0.035]}
          fontSize={0.12}
          color="#ffffff"
          fontWeight="bold"
        >
          AUTOMATIC DOOR
        </Text>
      </group>

      {/* ========================================================
          SECURITY RFID SENSOR GATES & TURNSTILES
          ======================================================== */}
      {/* Modern White Security Antenna Gate Posts */}
      <group position={[-1.8, 0, -1.2]}>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.12, 1.6, 0.4]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.42]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
      <group position={[1.8, 0, -1.2]}>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.12, 1.6, 0.4]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.42]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* Entrance Welcome Floor Carpet / Walkway Mat (Facing outside towards arrival) */}
      <mesh position={[0, 0.012, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 3.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Front Entry Welcome Text: facing the arriving shopper */}
      <Text
        position={[0, 0.02, 1.8]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={0.24}
        color="#38bdf8"
        fontWeight="black"
      >
        WELCOME TO BAZAAR MALL
      </Text>
      <Text
        position={[0, 0.02, 2.6]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={0.16}
        color="#10b981"
        fontWeight="bold"
      >
        ▲ ENTER HERE • PUSH TROLLEY IN ▲
      </Text>
    </group>
  );
};
