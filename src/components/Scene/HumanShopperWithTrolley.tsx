import React, { useRef, useMemo, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations, Text } from '@react-three/drei';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useCameraStore } from '../../store/cameraStore';
import { useCartStore, productsMap } from '../../store/cartStore';
import { formatINR } from '../../utils/format';
import { normalizeHumanoidModel } from '../../utils/modelNormalizer';
import { SCALE } from '../../config/scale';

// Preload the rigged humanoid shopper GLB
useGLTF.preload('/models/shopper.glb');

const _shopperPosVec = new THREE.Vector3();

export const HumanShopperWithTrolley: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const shopperRef = useRef<THREE.Group>(null);
  const frontLeftWheelRef = useRef<THREE.Group>(null);
  const frontRightWheelRef = useRef<THREE.Group>(null);
  const fpLeftArmRef = useRef<THREE.Group>(null);
  const fpRightArmRef = useRef<THREE.Group>(null);

  const mode = useCameraStore((s) => s.mode);
  const perspective = useCameraStore((s) => s.perspective);
  const itemCount = useCartStore((s) => s.getItemCount());
  const totalPrice = useCartStore((s) => s.getTotalPrice());
  const cartItems = useCartStore((s) => s.items);
  const flyingProduct = useCartStore((s) => s.flyingProduct);

  const previousPos = useRef<THREE.Vector3>(new THREE.Vector3());
  const walkPhase = useRef(0);
  const isWalkingRef = useRef(false);

  // Picking / reaching animation state
  const [pickingState, setPickingState] = useState<'none' | 'reach' | 'pickup'>('none');
  const prevItemCount = useRef(itemCount);

  // Trigger reaching animation when an item is added
  useEffect(() => {
    if (itemCount > prevItemCount.current || flyingProduct) {
      setPickingState('reach');
      const t1 = setTimeout(() => {
        setPickingState('pickup');
      }, 500);
      const t2 = setTimeout(() => {
        setPickingState('none');
      }, 1000);
      prevItemCount.current = itemCount;
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    prevItemCount.current = itemCount;
  }, [itemCount, flyingProduct]);

  // Load and clone rigged GLTF model, normalized to real-world HUMAN_HEIGHT (1.70m)
  const gltf = useGLTF('/models/shopper.glb');
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const clone = SkeletonUtils.clone(gltf.scene);
    normalizeHumanoidModel(clone, SCALE.HUMAN_HEIGHT);
    return clone;
  }, [gltf.scene]);

  const { actions, names } = useAnimations(gltf.animations, shopperRef);
  const currentAction = useRef<string>('');

  // Find head and spine bones for gaze tracking
  const bonesMap = useMemo(() => {
    const map = new Map<string, THREE.Bone>();
    if (clonedScene) {
      clonedScene.traverse((obj) => {
        if ((obj as THREE.Bone).isBone) {
          map.set(obj.name, obj as THREE.Bone);
        }
      });
    }
    return map;
  }, [clonedScene]);

  // Animation State Machine Cross-fades
  useEffect(() => {
    if (!actions || names.length === 0) return;

    let targetAction = 'idle';
    if (pickingState === 'reach' && actions['reach_shelf']) {
      targetAction = 'reach_shelf';
    } else if (pickingState === 'pickup' && actions['pick_up']) {
      targetAction = 'pick_up';
    } else if (isWalkingRef.current) {
      targetAction = actions['push_trolley'] ? 'push_trolley' : actions['walk'] ? 'walk' : 'idle';
    } else {
      targetAction = actions['idle'] ? 'idle' : names[0];
    }

    if (currentAction.current !== targetAction) {
      const prev = currentAction.current ? actions[currentAction.current] : null;
      const next = actions[targetAction];

      if (prev && prev !== next) {
        prev.fadeOut(0.2);
      }
      if (next) {
        next.reset().fadeIn(0.2).play();
        if (targetAction === 'reach_shelf' || targetAction === 'pick_up') {
          next.setLoop(THREE.LoopOnce, 1);
        } else {
          next.setLoop(THREE.LoopRepeat, Infinity);
        }
      }
      currentAction.current = targetAction;
    }
  }, [actions, names, pickingState]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const { userPosition, userRotation, lookYawDelta, lookPitchDelta, turnBanking } = useCameraStore.getState();

    if (mode === 'rack_view') {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    const t = clock.elapsedTime;

    // Calculate walking velocity without allocating
    _shopperPosVec.set(userPosition[0], 0, userPosition[2]);
    const distanceMoved = _shopperPosVec.distanceTo(previousPos.current);
    previousPos.current.copy(_shopperPosVec);

    const isWalking = distanceMoved > 0.005;
    isWalkingRef.current = isWalking;

    // Check if walk state needs updating in animation mixer
    if (pickingState === 'none' && actions) {
      const neededAction = isWalking
        ? (actions['push_trolley'] ? 'push_trolley' : 'walk')
        : 'idle';
      if (currentAction.current !== neededAction && actions[neededAction]) {
        if (currentAction.current && actions[currentAction.current]) {
          actions[currentAction.current]!.fadeOut(0.2);
        }
        actions[neededAction]!.reset().fadeIn(0.2).play();
        currentAction.current = neededAction;
      }
    }

    // Dynamic vertical pelvis bounce and idle breathing
    const walkBounce = isWalking ? Math.abs(Math.sin(walkPhase.current)) * 0.03 : Math.sin(t * 2.2) * 0.006;
    groupRef.current.position.set(userPosition[0], userPosition[1] - 1.6 + walkBounce, userPosition[2]);
    groupRef.current.rotation.y = userRotation;

    // Dynamic bone rotations for lifelike head swivel & torso banking
    const headBone = bonesMap.get('Head');
    if (headBone) {
      headBone.rotation.y = THREE.MathUtils.lerp(headBone.rotation.y, lookYawDelta * 0.95, 0.2);
      headBone.rotation.x = THREE.MathUtils.lerp(headBone.rotation.x, lookPitchDelta * 0.85, 0.2);
    }
    const spineBone = bonesMap.get('Spine');
    if (spineBone) {
      spineBone.rotation.y = THREE.MathUtils.lerp(spineBone.rotation.y, lookYawDelta * 0.45, 0.15);
      spineBone.rotation.z = THREE.MathUtils.lerp(spineBone.rotation.z, turnBanking * 0.7, 0.12);
    }

    // First-person arms steering response
    const steerArmOffset = lookYawDelta * 0.08;
    if (fpLeftArmRef.current) {
      fpLeftArmRef.current.position.z = -steerArmOffset + (isWalking ? Math.sin(walkPhase.current) * 0.015 : 0);
    }
    if (fpRightArmRef.current) {
      fpRightArmRef.current.position.z = steerArmOffset - (isWalking ? Math.sin(walkPhase.current) * 0.015 : 0);
    }

    // Front wheel caster swivel
    if (frontLeftWheelRef.current) {
      frontLeftWheelRef.current.rotation.y = THREE.MathUtils.lerp(frontLeftWheelRef.current.rotation.y, lookYawDelta * 0.85, 0.2);
    }
    if (frontRightWheelRef.current) {
      frontRightWheelRef.current.rotation.y = THREE.MathUtils.lerp(frontRightWheelRef.current.rotation.y, lookYawDelta * 0.85, 0.2);
    }

    if (isWalking) {
      walkPhase.current += delta * 9.0;
      if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.x += delta * 12;
      if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.x += delta * 12;
    }
  });

  const skinColor = '#a56a44';
  const shirtColor = '#1e293b';

  return (
    <group ref={groupRef}>
      {/* ========================================================
          1. RIGGED HUMANOID CHARACTER (3RD PERSON VIEW)
          ======================================================== */}
      {perspective === 'third_person' && (
        <group ref={shopperRef} position={[0, 0, 0.38]}>
          {clonedScene && <primitive object={clonedScene} />}
        </group>
      )}

      {/* ========================================================
          2. FIRST-PERSON HANDS & FOREARMS RESTING ON TROLLEY HANDLE
          ======================================================== */}
      {perspective === 'first_person' && (
        <group position={[0, 0, -0.3]}>
          {/* Left Forearm & Hand */}
          <group ref={fpLeftArmRef} position={[-0.24, 0.94, -0.2]}>
            {/* Forearm angled down to grip the red bar */}
            <mesh position={[0, 0.12, 0.22]} rotation={[0.88, 0.1, 0]}>
              <cylinderGeometry args={[0.038, 0.034, 0.36, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
            {/* Rolled sleeve cuff */}
            <mesh position={[0, 0.24, 0.34]} rotation={[0.88, 0.1, 0]}>
              <cylinderGeometry args={[0.046, 0.044, 0.1, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            {/* Left Hand gripping handle */}
            <mesh position={[0, 0, 0.02]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[0.065, 0.05, 0.08]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
          </group>

          {/* Right Forearm & Hand (with reach-to-shelf animation if picking) */}
          <group
            ref={fpRightArmRef}
            position={[
              0.24,
              pickingState === 'reach' ? 1.25 : 0.94,
              pickingState === 'reach' ? -0.55 : -0.2
            ]}
          >
            <mesh
              position={[0, 0.12, 0.22]}
              rotation={[pickingState === 'reach' ? 0.3 : 0.88, -0.1, 0]}
            >
              <cylinderGeometry args={[0.038, 0.034, 0.36, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
            <mesh
              position={[0, 0.24, 0.34]}
              rotation={[pickingState === 'reach' ? 0.3 : 0.88, -0.1, 0]}
            >
              <cylinderGeometry args={[0.046, 0.044, 0.1, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.02]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[0.065, 0.05, 0.08]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
          </group>
        </group>
      )}

      {/* ========================================================
          3. REALISTIC CHROME METAL WIRE SHOPPING TROLLEY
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

        {/* ========================================================
            ITEMS VISIBLY STACKED INSIDE TROLLEY BASKET
            ======================================================== */}
        <group position={[0, 0.42, -0.45]}>
          {cartItems.map((cartItem, idx) => {
            const product = productsMap[cartItem.productId];
            if (!product) return null;

            // Stack items in a neat grid (2 across, 3 deep, multiple layers)
            const col = idx % 2; // 0 or 1
            const row = Math.floor((idx % 6) / 2); // 0, 1, 2
            const layer = Math.floor(idx / 6); // 0, 1, ...

            const x = -0.14 + col * 0.28;
            const z = -0.24 + row * 0.24;
            const y = 0.08 + layer * 0.14;

            const isBottle = product.category.includes('Oils') || product.category.includes('Beverages') || product.name.includes('Oil');

            return (
              <group key={`trolley-item-${cartItem.productId}-${idx}`} position={[x, y, z]}>
                {isBottle ? (
                  <mesh rotation={[0, (idx * 0.4) % Math.PI, 0]}>
                    <cylinderGeometry args={[0.06, 0.06, 0.16, 12]} />
                    <meshStandardMaterial color={product.imageColor || '#f59e0b'} roughness={0.3} metalness={0.2} />
                  </mesh>
                ) : (
                  <mesh rotation={[0, (idx * 0.5) % Math.PI, 0]}>
                    <boxGeometry args={[0.18, 0.14, 0.16]} />
                    <meshStandardMaterial color={product.imageColor || '#b45309'} roughness={0.4} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>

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
          <mesh>
            <boxGeometry args={[0.28, 0.18, 0.02]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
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
