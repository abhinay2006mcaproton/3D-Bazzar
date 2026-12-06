import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations, Text } from '@react-three/drei';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useSocialStore } from '../../store/socialStore';
import { normalizeHumanoidModel } from '../../utils/modelNormalizer';
import { SCALE } from '../../config/scale';

export const PartnerAvatarMesh: React.FC = () => {
  const partner = useSocialStore((s) => s.partner);
  const partnerColor = partner?.color;
  const groupRef = useRef<THREE.Group>(null);
  const modelRef = useRef<THREE.Group>(null);

  // Load and clone rigged GLTF shopper model
  const gltf = useGLTF('/models/shopper.glb');
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const clone = SkeletonUtils.clone(gltf.scene);
    normalizeHumanoidModel(clone, SCALE.HUMAN_HEIGHT);
    // Tint jacket with partner's distinct color
    if (partnerColor) {
      clone.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.material) {
            const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
            if (mat.color.getHexString() === '1e293b') {
              mat.color.set(partnerColor);
            }
            mesh.material = mat;
          }
        }
      });
    }
    return clone;
  }, [gltf.scene, partnerColor]);

  const { actions, names } = useAnimations(gltf.animations, modelRef);

  useEffect(() => {
    if (actions && names.length > 0) {
      const idleAction = actions['idle'] || actions[names[0]];
      idleAction?.reset().fadeIn(0.3).play();
    }
  }, [actions, names]);

  // Gentle wandering animation in aisle
  useFrame(({ clock }) => {
    if (!groupRef.current || !partner) return;
    const t = clock.elapsedTime;
    groupRef.current.position.y = partner.position[1] + Math.sin(t * 2.5) * 0.02;
    groupRef.current.rotation.y = partner.rotation + Math.sin(t * 0.8) * 0.12;
  });

  if (!partner) return null;

  return (
    <group ref={groupRef} position={partner.position}>
      {/* Name and Partner Tag above head */}
      <group position={[0, 1.95, 0]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.4, 0.3]} />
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
        <group position={[0, 2.35, 0]}>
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

      {/* Rigged Humanoid Avatar */}
      <group ref={modelRef} position={[0, 0, 0]}>
        {clonedScene && <primitive object={clonedScene} />}
      </group>

      {/* Shopping Basket held by partner */}
      <group position={[0.26, 0.75, -0.15]}>
        <mesh>
          <boxGeometry args={[0.24, 0.18, 0.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#eab308" roughness={0.3} />
        </mesh>
      </group>

      {/* Soft Contact Shadow disc on floor */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} />
      </mesh>
    </group>
  );
};
