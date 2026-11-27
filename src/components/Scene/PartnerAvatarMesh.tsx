import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useSocialStore } from '../../store/socialStore';

export const PartnerAvatarMesh: React.FC = () => {
  const partner = useSocialStore((s) => s.partner);
  const groupRef = useRef<THREE.Group>(null);

  // Subtle wandering animation for companion in the aisle
  useFrame(({ clock }) => {
    if (!groupRef.current || !partner) return;
    const t = clock.elapsedTime;
    // Gentle bobbing and breathing motion
    groupRef.current.position.y = partner.position[1] + Math.sin(t * 3) * 0.04;
    groupRef.current.rotation.y = partner.rotation + Math.sin(t * 0.8) * 0.15;
  });

  if (!partner) return null;

  return (
    <group ref={groupRef} position={partner.position}>
      {/* Name and Partner Tag above head */}
      <group position={[0, 1.25, 0]}>
        {/* Name pill background */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.2, 0.3]} />
          <meshBasicMaterial color="#0f172a" transparent opacity={0.85} />
        </mesh>
        <Text
          position={[0, 0, 0.01]}
          fontSize={0.13}
          color="#f472b6"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {partner.name} (Shopping)
        </Text>
      </group>

      {/* Floating Reaction / Ping Bubble */}
      {partner.lastPing && (
        <group position={[0, 1.65, 0]}>
          <mesh>
            <planeGeometry args={[1.5, 0.35]} />
            <meshBasicMaterial color="#ec4899" />
          </mesh>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.14}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            {partner.lastPing}
          </Text>
        </group>
      )}

      {/* Head Sphere */}
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.4} />
      </mesh>

      {/* Body Capsule / Cylinder */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.75, 16]} />
        <meshStandardMaterial color={partner.color} roughness={0.3} />
      </mesh>

      {/* Mini Shopping Basket held by partner */}
      <group position={[0.26, 0.2, 0.1]}>
        <mesh>
          <boxGeometry args={[0.22, 0.16, 0.18]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
      </group>

      {/* Shadow disc on floor */}
      <mesh position={[0, -partner.position[1] + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} />
      </mesh>
    </group>
  );
};
