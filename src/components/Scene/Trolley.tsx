import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useCameraStore } from '../../store/cameraStore';
import { useCartStore } from '../../store/cartStore';

export const Trolley: React.FC = () => {
  const trolleyRef = useRef<THREE.Group>(null);
  const { mode } = useCameraStore();
  const itemCount = useCartStore((s) => s.getItemCount());

  // Follow camera in first-person view
  useFrame(({ camera }) => {
    if (!trolleyRef.current) return;

    if (mode === 'rack_view') {
      // Hide or push down trolley when zoomed into rack
      trolleyRef.current.visible = false;
      return;
    }

    trolleyRef.current.visible = true;

    // Position trolley relative to camera
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);

    // Place trolley roughly 0.8 units in front of camera, slightly lower
    const trolleyPos = camera.position
      .clone()
      .add(cameraDirection.clone().multiplyScalar(0.85))
      .add(new THREE.Vector3(0, -0.65, 0));

    trolleyRef.current.position.copy(trolleyPos);
    trolleyRef.current.rotation.y = camera.rotation.y;
  });

  return (
    <group ref={trolleyRef}>
      {/* Red Handle Bar */}
      <mesh position={[0, 0.45, -0.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Handle frame posts */}
      <mesh position={[-0.26, 0.25, -0.15]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.45, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0.26, 0.25, -0.15]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.45, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Wireframe Basket Wire Mesh */}
      <mesh position={[0, 0.1, 0.1]}>
        <boxGeometry args={[0.55, 0.35, 0.65]} />
        <meshStandardMaterial
          color="#cbd5e1"
          wireframe
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Basket Solid Bottom Tray */}
      <mesh position={[0, -0.08, 0.1]}>
        <boxGeometry args={[0.53, 0.02, 0.63]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Dynamic Products in Trolley based on itemCount */}
      {itemCount > 0 && (
        <group position={[0, 0.02, 0.1]}>
          <mesh position={[-0.12, 0, -0.1]}>
            <boxGeometry args={[0.16, 0.14, 0.14]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
          {itemCount > 1 && (
            <mesh position={[0.12, 0, -0.05]}>
              <boxGeometry args={[0.15, 0.18, 0.12]} />
              <meshStandardMaterial color="#eab308" />
            </mesh>
          )}
          {itemCount > 2 && (
            <mesh position={[0, 0, 0.12]}>
              <boxGeometry args={[0.18, 0.16, 0.16]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>
          )}
          {itemCount > 4 && (
            <mesh position={[-0.05, 0.12, 0.02]}>
              <boxGeometry args={[0.14, 0.12, 0.12]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
          )}
        </group>
      )}

      {/* Trolley Wheels Base */}
      <mesh position={[-0.22, -0.22, -0.15]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.22, -0.22, -0.15]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[-0.22, -0.22, 0.35]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.22, -0.22, 0.35]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
};
