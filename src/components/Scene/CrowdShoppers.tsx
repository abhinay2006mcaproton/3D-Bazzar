import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations, Text } from '@react-three/drei';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { normalizeHumanoidModel } from '../../utils/modelNormalizer';
import { SCALE } from '../../config/scale';
import { useCameraStore } from '../../store/cameraStore';
import { useFloorStore } from '../../store/floorStore';

// Preload the diverse NPC shopper GLB models
useGLTF.preload('/models/shopper_f1.glb');
useGLTF.preload('/models/shopper_f2.glb');
useGLTF.preload('/models/shopper_m1.glb');
useGLTF.preload('/models/shopper_m2.glb');
useGLTF.preload('/models/shopper.glb');

interface ShopperDef {
  id: string;
  name: string;
  actionText: string;
  itemPicked: string;
  modelFile: string;
  basePos: [number, number, number];
  walkVector: [number, number];
  faceAngle: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hasTrolley?: boolean;
  hasBasket?: boolean;
  cycleDuration: number;
  phaseOffset: number;
}

const CROWD_SHOPPERS: ShopperDef[] = [
  // Ground Floor Aisles - Centred strictly along walkable aisle corridors
  // Aisle 1-2 center: X = -8.25
  // Aisle 2-3 center: X = -2.75
  // Aisle 3-4 center: X = +2.75
  // Aisle 4-5 center: X = +8.25
  // Rear concourses: Z = -5.8 to -6.2
  {
    id: 'shopper_1',
    name: 'Priya',
    actionText: 'Inspecting Fresh Produce',
    itemPicked: 'Shimla Apples',
    modelFile: 'shopper_f1.glb',
    basePos: [-8.25, 0, 1.2],
    walkVector: [0, 3.2],
    faceAngle: Math.PI / 2,
    shirtColor: '#db2777', // Pink Kurti
    pantsColor: '#fdf2f8',
    skinColor: '#a86e49',
    hasBasket: true,
    cycleDuration: 11,
    phaseOffset: 0
  },
  {
    id: 'shopper_2',
    name: 'Mrs. Sharma',
    actionText: 'Buying Daily Staples',
    itemPicked: 'Tata Sampann Dal',
    modelFile: 'shopper_f2.glb',
    basePos: [-2.75, 0, 1.0],
    walkVector: [0, 3.5],
    faceAngle: -Math.PI / 2,
    shirtColor: '#ea580c', // Saffron Kurta
    pantsColor: '#451a03',
    skinColor: '#935836',
    hasTrolley: true,
    cycleDuration: 13,
    phaseOffset: 2.5
  },
  {
    id: 'shopper_3',
    name: 'Ananya',
    actionText: 'Checking Cooking Oils',
    itemPicked: 'Fortune Sunflower Oil',
    modelFile: 'shopper_f1.glb',
    basePos: [2.75, 0, 1.2],
    walkVector: [0, 3.2],
    faceAngle: Math.PI / 2,
    shirtColor: '#0284c7', // Blue Denim
    pantsColor: '#1e293b',
    skinColor: '#b27852',
    hasBasket: true,
    cycleDuration: 10,
    phaseOffset: 4.8
  },
  {
    id: 'shopper_4',
    name: 'Rahul',
    actionText: 'Picking Chai Snacks',
    itemPicked: 'Britannia Good Day',
    modelFile: 'shopper_m1.glb',
    basePos: [8.25, 0, 1.0],
    walkVector: [0, 3.4],
    faceAngle: -Math.PI / 2,
    shirtColor: '#15803d', // Green Polo
    pantsColor: '#334155',
    skinColor: '#8a5231',
    hasTrolley: true,
    cycleDuration: 12,
    phaseOffset: 1.2
  },
  {
    id: 'shopper_5',
    name: 'Vikram',
    actionText: 'Choosing Masala Tea',
    itemPicked: 'Tata Tea Gold',
    modelFile: 'shopper_m2.glb',
    basePos: [2.75, 0, -5.6],
    walkVector: [0, 3.2],
    faceAngle: Math.PI / 2,
    shirtColor: '#7c3aed', // Purple Casual
    pantsColor: '#0f172a',
    skinColor: '#9e623f',
    hasBasket: true,
    cycleDuration: 10.5,
    phaseOffset: 6.0
  },
  {
    id: 'shopper_6',
    name: 'Sunita',
    actionText: 'Chilled Dairy Section',
    itemPicked: 'Amul Butter',
    modelFile: 'shopper_f2.glb',
    basePos: [-6.0, 0, -6.2],
    walkVector: [3.5, 0],
    faceAngle: 0,
    shirtColor: '#0891b2', // Teal Salwar
    pantsColor: '#ecfeff',
    skinColor: '#a36843',
    hasBasket: true,
    cycleDuration: 11.5,
    phaseOffset: 3.2
  },
  {
    id: 'shopper_7',
    name: 'Arjun',
    actionText: 'Laundry & Household Care',
    itemPicked: 'Surf Excel Matic',
    modelFile: 'shopper_m1.glb',
    basePos: [8.25, 0, -5.8],
    walkVector: [0, 3.4],
    faceAngle: -Math.PI / 2,
    shirtColor: '#475569', // Slate Grey
    pantsColor: '#1e293b',
    skinColor: '#8f5635',
    hasTrolley: true,
    cycleDuration: 12.5,
    phaseOffset: 7.4
  },
  // Upper Floors Shoppers
  {
    id: 'shopper_8',
    name: 'Kavita',
    actionText: 'Admiring Silk Sarees',
    itemPicked: 'Kanjivaram Saree',
    modelFile: 'shopper_f1.glb',
    basePos: [-8.0, 6, 4.2],
    walkVector: [3.0, 0],
    faceAngle: Math.PI,
    shirtColor: '#be185d', // Maroon Kurti
    pantsColor: '#fdf2f8',
    skinColor: '#b0754f',
    hasBasket: false,
    cycleDuration: 12,
    phaseOffset: 1.8
  },
  {
    id: 'shopper_9',
    name: 'Rohan',
    actionText: 'Trying Formal Shirts',
    itemPicked: 'Slim Fit Cotton Shirt',
    modelFile: 'shopper_m1.glb',
    basePos: [8.0, 6, 4.2],
    walkVector: [-2.8, 0],
    faceAngle: Math.PI,
    shirtColor: '#0369a1', // Royal Blue
    pantsColor: '#334155',
    skinColor: '#945b38',
    hasBasket: false,
    cycleDuration: 11,
    phaseOffset: 5.2
  },
  {
    id: 'shopper_10',
    name: 'Deepak',
    actionText: 'Testing 5G Smartphone',
    itemPicked: 'AMOLED Display Phone',
    modelFile: 'shopper_m2.glb',
    basePos: [0, 18, 4.2],
    walkVector: [2.5, 0],
    faceAngle: 0,
    shirtColor: '#0f172a', // Midnight Black
    pantsColor: '#475569',
    skinColor: '#a16541',
    hasBasket: false,
    cycleDuration: 10,
    phaseOffset: 2.0
  }
];

// Single Autonomous AI Shopper Component using Rigged GLTF Body
const AIShopperInstance: React.FC<{ def: ShopperDef }> = ({ def }) => {
  const rootRef = useRef<THREE.Group>(null);
  const characterRef = useRef<THREE.Group>(null);
  const pickedItemRef = useRef<THREE.Mesh>(null);
  const currentAction = useRef<string>('');

  const gltf = useGLTF(`/models/${def.modelFile}`);

  const defShirtColor = def.shirtColor;
  const defPantsColor = def.pantsColor;
  const defSkinColor = def.skinColor;

  // Clone character scene and customize colors
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const clone = SkeletonUtils.clone(gltf.scene);
    normalizeHumanoidModel(clone, SCALE.HUMAN_HEIGHT);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          if (mat.name === 'ShirtMaterial') {
            mat.color.set(defShirtColor);
          } else if (mat.name === 'PantsMaterial') {
            mat.color.set(defPantsColor);
          } else if (mat.name === 'SkinMaterial') {
            mat.color.set(defSkinColor);
          }
          mesh.material = mat;
        }
      }
    });
    return clone;
  }, [gltf.scene, defShirtColor, defPantsColor, defSkinColor]);

  const { actions, mixer } = useAnimations(gltf.animations, characterRef);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  React.useEffect(() => {
    mixerRef.current = mixer;
  }, [mixer]);
  const accumDeltaRef = useRef(0);

  // Behavior cycle in frame update (throttled to ~20 Hz, paused beyond 15m or on different floor)
  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;

    accumDeltaRef.current += delta;
    if (accumDeltaRef.current < 0.05) return; // 20 Hz update rate
    accumDeltaRef.current = 0;

    const userPos = useCameraStore.getState().userPosition;
    const dx = userPos[0] - rootRef.current.position.x;
    const dy = Math.abs(userPos[1] - 1.6 - def.basePos[1]);
    const dz = userPos[2] - rootRef.current.position.z;
    const isNear = dy < 3.5 && (dx * dx + dz * dz) <= 225; // Within 15m on same floor

    rootRef.current.visible = isNear;
    if (mixerRef.current) {
      mixerRef.current.timeScale = isNear ? 1 : 0;
    }
    if (!isNear) return;

    const t = (clock.elapsedTime + def.phaseOffset) % def.cycleDuration;
    const progress = t / def.cycleDuration;

    let posX = def.basePos[0];
    let posZ = def.basePos[2];
    let rotY = 0;
    let targetAnim = 'idle';

    if (progress < 0.4) {
      // Phase 1: Walking Forward down aisle
      const walkP = progress / 0.4;
      posX = def.basePos[0] + def.walkVector[0] * walkP;
      posZ = def.basePos[2] + def.walkVector[1] * walkP;
      rotY = Math.atan2(def.walkVector[0], def.walkVector[1]);
      targetAnim = def.hasTrolley ? 'push_trolley' : 'walk';
      if (pickedItemRef.current) pickedItemRef.current.visible = false;
    } else if (progress < 0.55) {
      // Phase 2: Turn to face shelf & inspect items
      const turnP = (progress - 0.4) / 0.15;
      const startRot = Math.atan2(def.walkVector[0], def.walkVector[1]);
      rotY = THREE.MathUtils.lerp(startRot, def.faceAngle, turnP);
      posX = def.basePos[0] + def.walkVector[0];
      posZ = def.basePos[2] + def.walkVector[1];
      targetAnim = 'idle';
      if (pickedItemRef.current) pickedItemRef.current.visible = false;
    } else if (progress < 0.78) {
      // Phase 3: Reach hand out, grab product, pull into cart
      posX = def.basePos[0] + def.walkVector[0];
      posZ = def.basePos[2] + def.walkVector[1];
      rotY = def.faceAngle;
      targetAnim = 'reach_shelf';

      const pickP = (progress - 0.55) / 0.23;
      if (pickedItemRef.current) {
        pickedItemRef.current.visible = pickP > 0.35 && pickP < 0.95;
        const reach = Math.sin(pickP * Math.PI);
        pickedItemRef.current.position.set(0.24, 1.25 - reach * 0.2, 0.3 + reach * 0.35);
      }
    } else {
      // Phase 4: Walk back down aisle
      const returnP = (progress - 0.78) / 0.22;
      const targetRot = Math.atan2(-def.walkVector[0], -def.walkVector[1]);
      rotY = THREE.MathUtils.lerp(def.faceAngle, targetRot, returnP);
      posX = def.basePos[0] + def.walkVector[0] * (1 - returnP);
      posZ = def.basePos[2] + def.walkVector[1] * (1 - returnP);
      targetAnim = def.hasTrolley ? 'push_trolley' : 'walk';
      if (pickedItemRef.current) pickedItemRef.current.visible = false;
    }

    // Play action smoothly
    if (actions && currentAction.current !== targetAnim) {
      const prev = currentAction.current ? actions[currentAction.current] : null;
      const next = actions[targetAnim] || actions['walk'] || actions['idle'];
      if (prev && prev !== next) prev.fadeOut(0.25);
      if (next) {
        next.reset().fadeIn(0.25).play();
        if (targetAnim === 'reach_shelf') {
          next.setLoop(THREE.LoopOnce, 1);
        } else {
          next.setLoop(THREE.LoopRepeat, Infinity);
        }
      }
      currentAction.current = targetAnim;
    }

    rootRef.current.position.set(posX, def.basePos[1], posZ);
    rootRef.current.rotation.y = rotY;
  });

  return (
    <group ref={rootRef} position={def.basePos}>
      {/* 3D Floating Name & Action Tag above head */}
      <group position={[0, 2.05, 0]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.6, 0.32]} />
          <meshBasicMaterial color="#0f172a" transparent opacity={0.85} />
        </mesh>
        <Text
          position={[0, 0.05, 0.01]}
          fontSize={0.11}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {def.name}
        </Text>
        <Text
          position={[0, -0.06, 0.01]}
          fontSize={0.08}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
        >
          {def.actionText}
        </Text>
      </group>

      {/* Rigged Humanoid GLB Character */}
      <group ref={characterRef} position={[0, 0, 0]}>
        {clonedScene && <primitive object={clonedScene} />}
      </group>

      {/* Trolley attached in front if hasTrolley */}
      {def.hasTrolley && (
        <group position={[0, 0, -0.4]}>
          <mesh position={[0, 0.55, -0.3]}>
            <boxGeometry args={[0.55, 0.38, 0.7]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} wireframe />
          </mesh>
          <mesh position={[0, 0.36, -0.3]}>
            <boxGeometry args={[0.52, 0.02, 0.66]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.86, -0.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.56, 10]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Shopping Basket held if hasBasket */}
      {def.hasBasket && (
        <group position={[0.26, 0.75, 0]}>
          <mesh>
            <boxGeometry args={[0.22, 0.16, 0.2]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.1, 0.08, 0.1]} />
            <meshStandardMaterial color="#eab308" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Floating 3D Picked Item during Reach Phase */}
      <mesh ref={pickedItemRef} visible={false}>
        <boxGeometry args={[0.12, 0.16, 0.12]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Soft Contact Floor Shadow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} />
      </mesh>
    </group>
  );
};

export const CrowdShoppers: React.FC = () => {
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const floorElevation = currentFloor * 6;
  const visibleShoppers = CROWD_SHOPPERS.filter(
    (s) => Math.abs(s.basePos[1] - floorElevation) < 1.0
  ).slice(0, 6);

  return (
    <group>
      {visibleShoppers.map((shopper) => (
        <AIShopperInstance key={shopper.id} def={shopper} />
      ))}
    </group>
  );
};
