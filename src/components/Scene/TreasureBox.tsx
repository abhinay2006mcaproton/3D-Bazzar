import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useSocialStore } from '../../store/socialStore';
import type { TreasureCoupon } from '../../store/socialStore';

interface TreasureBoxProps {
  treasure: TreasureCoupon;
}

export const TreasureBox: React.FC<TreasureBoxProps> = ({ treasure }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const claimTreasure = useSocialStore((s) => s.claimTreasure);

  useFrame(({ clock }) => {
    if (!meshRef.current || treasure.claimed) return;
    const t = clock.elapsedTime;
    meshRef.current.rotation.y = t * 1.5;
    meshRef.current.position.y = treasure.position[1] + Math.sin(t * 4) * 0.08;
  });

  if (treasure.claimed) return null;

  return (
    <group
      ref={meshRef}
      position={treasure.position}
      onClick={(e) => {
        e.stopPropagation();
        claimTreasure(treasure.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Floating Gift / Coupon Tag */}
      <mesh>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#fbbf24"
          emissiveIntensity={hovered ? 0.8 : 0.4}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Gift Ribbon */}
      <mesh>
        <boxGeometry args={[0.32, 0.32, 0.08]} />
        <meshStandardMaterial color="#ef4444" roughness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.08, 0.32, 0.32]} />
        <meshStandardMaterial color="#ef4444" roughness={0.3} />
      </mesh>

      {/* Floating Tag */}
      <group position={[0, 0.35, 0]}>
        <Text
          fontSize={0.12}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          🎁 TAP FOR COUPON!
        </Text>
      </group>
    </group>
  );
};
