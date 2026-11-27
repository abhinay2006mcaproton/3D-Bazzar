import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useCameraStore } from '../../store/cameraStore';
import { useCartStore } from '../../store/cartStore';
import { formatINR } from '../../utils/format';

export const HumanShopperWithTrolley: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const frontLeftWheelRef = useRef<THREE.Group>(null);
  const frontRightWheelRef = useRef<THREE.Group>(null);

  const { mode, userPosition, userRotation, lookYawDelta, lookPitchDelta, turnBanking, perspective } = useCameraStore();
  const itemCount = useCartStore((s) => s.getItemCount());
  const totalPrice = useCartStore((s) => s.getTotalPrice());

  const previousPos = useRef<THREE.Vector3>(new THREE.Vector3());
  const walkPhase = useRef(0);

  // Realistic human skin and fabric color palette
  const skinColor = '#a56a44'; // Natural warm South Asian skin tone
  const hairColor = '#18181b'; // Natural soft black hair
  const shirtColor = '#1e293b'; // Slate navy smart-casual jacket
  const pantsColor = '#334155'; // Dark charcoal chinos
  const shoeColor = '#0f172a'; // Urban sneaker

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    if (mode === 'rack_view') {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    const t = clock.elapsedTime;

    // Calculate walking velocity
    const currentPos = new THREE.Vector3(userPosition[0], 0, userPosition[2]);
    const distanceMoved = currentPos.distanceTo(previousPos.current);
    previousPos.current.copy(currentPos);

    const isWalking = distanceMoved > 0.005;

    // Dynamic vertical pelvis bounce and idle breathing
    const walkBounce = isWalking ? Math.abs(Math.sin(walkPhase.current)) * 0.035 : Math.sin(t * 2.2) * 0.008;
    groupRef.current.position.set(userPosition[0], userPosition[1] - 1.6 + walkBounce, userPosition[2]);
    groupRef.current.rotation.y = userRotation;

    // LIFELIKE HEAD SWIVEL (Turns right/left to track mouse gaze)
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookYawDelta * 0.95, 0.2);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, lookPitchDelta * 0.85, 0.2);
    }

    // LIFELIKE TORSO & SHOULDERS (Body follows head turning smoothly)
    if (torsoRef.current) {
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(torsoRef.current.rotation.y, lookYawDelta * 0.55, 0.15);
      torsoRef.current.rotation.z = THREE.MathUtils.lerp(torsoRef.current.rotation.z, turnBanking * 0.8, 0.12);
      // Subtle idle breathing expansion
      const breathe = isWalking ? 1 : 1 + Math.sin(t * 2.2) * 0.015;
      torsoRef.current.scale.set(breathe, 1, breathe);
      // Weight shift
      torsoRef.current.position.x = isWalking ? Math.sin(walkPhase.current * 0.5) * 0.025 : Math.sin(t * 0.8) * 0.012;
    }

    // ARMS STEERING (When steering right, arms flex and push handlebar into the turn)
    const steerArmOffset = lookYawDelta * 0.08;
    if (leftArmRef.current) {
      leftArmRef.current.position.z = -steerArmOffset + (isWalking ? Math.sin(walkPhase.current) * 0.025 : 0);
    }
    if (rightArmRef.current) {
      rightArmRef.current.position.z = steerArmOffset - (isWalking ? Math.sin(walkPhase.current) * 0.025 : 0);
    }

    // FRONT WHEEL CASTER SWIVEL (Wheels pivot in direction of turn)
    if (frontLeftWheelRef.current) {
      frontLeftWheelRef.current.rotation.y = THREE.MathUtils.lerp(frontLeftWheelRef.current.rotation.y, lookYawDelta * 0.85, 0.2);
    }
    if (frontRightWheelRef.current) {
      frontRightWheelRef.current.rotation.y = THREE.MathUtils.lerp(frontRightWheelRef.current.rotation.y, lookYawDelta * 0.85, 0.2);
    }

    if (isWalking) {
      walkPhase.current += delta * 9.0;
      const legAngle = Math.sin(walkPhase.current) * 0.44;

      if (leftLegRef.current) leftLegRef.current.rotation.x = legAngle;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -legAngle;

      // Wheel roll
      if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.x += delta * 12;
      if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.x += delta * 12;
    } else {
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.2);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.2);
    }
  });

  return (
    <group ref={groupRef}>
      {/* ========================================================
          REALISTIC HUMAN SHOPPER AVATAR
          ======================================================== */}
      <group position={[0, 0, 0.38]} visible={perspective !== 'first_person'}>
        {/* HEAD & FACIAL FEATURES */}
        <group ref={headRef} position={[0, 1.54, 0]}>
          {/* Natural Cranium & Face */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.115, 20, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} metalness={0.05} />
          </mesh>
          {/* Jaw / Chin structure */}
          <mesh position={[0, -0.05, 0.04]}>
            <boxGeometry args={[0.09, 0.08, 0.1]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>

          {/* Textured Modern Haircut */}
          <mesh position={[0, 0.06, -0.015]}>
            <sphereGeometry args={[0.122, 16, 16]} />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>
          {/* Hair Front Fringe */}
          <mesh position={[0, 0.09, 0.05]}>
            <boxGeometry args={[0.13, 0.04, 0.08]} />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>

          {/* Eyes (Natural whites & dark iris) */}
          <group position={[-0.042, 0.01, 0.1]}>
            <mesh>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <sphereGeometry args={[0.009, 8, 8]} />
              <meshBasicMaterial color="#18181b" />
            </mesh>
          </group>
          <group position={[0.042, 0.01, 0.1]}>
            <mesh>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <sphereGeometry args={[0.009, 8, 8]} />
              <meshBasicMaterial color="#18181b" />
            </mesh>
          </group>

          {/* Neck */}
          <mesh position={[0, -0.11, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.1, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.7} />
          </mesh>
        </group>

        {/* TORSO & JACKET */}
        <group ref={torsoRef}>
          {/* Smart Casual Collared Jacket */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.17, 0.2, 0.62, 16]} />
            <meshStandardMaterial color={shirtColor} roughness={0.8} />
          </mesh>
          {/* Jacket Collar */}
          <mesh position={[0, 1.42, 0.03]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.18, 0.06, 0.12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>

          {/* Arms Reaching to Trolley Handlebar */}
          <group ref={leftArmRef}>
            {/* Shoulder */}
            <mesh position={[-0.22, 1.34, 0]}>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[-0.23, 1.18, -0.15]} rotation={[0.78, 0.1, 0]}>
              <cylinderGeometry args={[0.042, 0.038, 0.38, 10]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            {/* Forearm (Skin tone sleeve rolled up) */}
            <mesh position={[-0.24, 1.02, -0.38]} rotation={[0.88, 0.1, 0]}>
              <cylinderGeometry args={[0.036, 0.032, 0.36, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
            {/* Hand gripping left handlebar */}
            <mesh position={[-0.24, 0.94, -0.56]}>
              <boxGeometry args={[0.06, 0.05, 0.08]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
          </group>

          <group ref={rightArmRef}>
            {/* Shoulder */}
            <mesh position={[0.22, 1.34, 0]}>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0.23, 1.18, -0.15]} rotation={[0.78, -0.1, 0]}>
              <cylinderGeometry args={[0.042, 0.038, 0.38, 10]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            {/* Forearm */}
            <mesh position={[0.24, 1.02, -0.38]} rotation={[0.88, -0.1, 0]}>
              <cylinderGeometry args={[0.036, 0.032, 0.36, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
            {/* Hand gripping right handlebar */}
            <mesh position={[0.24, 0.94, -0.56]}>
              <boxGeometry args={[0.06, 0.05, 0.08]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
          </group>
        </group>

        {/* LEGS & WALKING ANATOMY */}
        <group ref={leftLegRef} position={[-0.1, 0.8, 0]}>
          {/* Thigh & Chino Trouser */}
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.72, 12]} />
            <meshStandardMaterial color={pantsColor} roughness={0.85} />
          </mesh>
          {/* Realistic Urban Sneaker */}
          <group position={[0, -0.73, 0.04]}>
            <mesh>
              <boxGeometry args={[0.08, 0.07, 0.18]} />
              <meshStandardMaterial color={shoeColor} roughness={0.6} />
            </mesh>
            {/* White Rubber Sneaker Sole */}
            <mesh position={[0, -0.038, 0]}>
              <boxGeometry args={[0.086, 0.018, 0.186]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
          </group>
        </group>

        <group ref={rightLegRef} position={[0.1, 0.8, 0]}>
          {/* Thigh & Chino Trouser */}
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.72, 12]} />
            <meshStandardMaterial color={pantsColor} roughness={0.85} />
          </mesh>
          {/* Realistic Urban Sneaker */}
          <group position={[0, -0.73, 0.04]}>
            <mesh>
              <boxGeometry args={[0.08, 0.07, 0.18]} />
              <meshStandardMaterial color={shoeColor} roughness={0.6} />
            </mesh>
            {/* White Rubber Sneaker Sole */}
            <mesh position={[0, -0.038, 0]}>
              <boxGeometry args={[0.086, 0.018, 0.186]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ========================================================
          REALISTIC CHROME METAL WIRE SHOPPING TROLLEY
          ======================================================== */}
      <group position={[0, 0, -0.3]}>
        {/* Chrome Wire Basket Base & Walls */}
        <mesh position={[0, 0.62, -0.45]}>
          <boxGeometry args={[0.62, 0.44, 0.82]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.92}
            roughness={0.15}
            wireframe={true}
          />
        </mesh>
        {/* Basket Solid Bottom Tray */}
        <mesh position={[0, 0.41, -0.45]}>
          <boxGeometry args={[0.58, 0.02, 0.78]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Polished Chrome Tubular Chassis Frame */}
        <mesh position={[-0.28, 0.28, -0.42]}>
          <cylinderGeometry args={[0.016, 0.016, 0.54, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0.28, 0.28, -0.42]}>
          <cylinderGeometry args={[0.016, 0.016, 0.54, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.16, -0.42]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.58, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Ergonomic Red Branded Handlebar Grip */}
        <mesh position={[0, 0.94, -0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.62, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.3} />
        </mesh>

        {/* Realistic Digital Smart Cart Tablet / Scanner mounted on handlebar */}
        <group position={[0, 1.02, -0.22]} rotation={[-0.45, 0, 0]}>
          {/* Tablet Case */}
          <mesh>
            <boxGeometry args={[0.28, 0.18, 0.02]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          {/* Glowing Smart Screen */}
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.26, 0.16]} />
            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          <Text
            position={[0, 0.04, 0.015]}
            fontSize={0.028}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            SMART CART SCANNER
          </Text>
          <Text
            position={[0, -0.01, 0.015]}
            fontSize={0.038}
            color="#fef08a"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            {formatINR(totalPrice)}
          </Text>
          <Text
            position={[0, -0.05, 0.015]}
            fontSize={0.024}
            color="#e2e8f0"
            anchorX="center"
            anchorY="middle"
          >
            {itemCount} Items Scanned
          </Text>
        </group>

        {/* 4 Supermarket Heavy-Duty Swivel Caster Wheels */}
        <group ref={frontLeftWheelRef} position={[-0.26, 0.06, -0.8]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.06, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        </group>
        <group ref={frontRightWheelRef} position={[0.26, 0.06, -0.8]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.06, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        </group>
        <group position={[-0.26, 0.06, -0.1]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
        </group>
        <group position={[0.26, 0.06, -0.1]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
