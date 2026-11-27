import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';

interface ShopperDef {
  id: string;
  name: string;
  actionText: string;
  itemPicked: string;
  basePos: [number, number, number]; // [X, Y, Z]
  walkVector: [number, number];       // [deltaX, deltaZ]
  faceAngle: number;                  // angle towards shelf
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hasTrolley?: boolean;
  hasBasket?: boolean;
  cycleDuration: number;
  phaseOffset: number;
}

const CROWD_SHOPPERS: ShopperDef[] = [
  // Ground Floor Aisles
  {
    id: 'shopper_1',
    name: 'Priya',
    actionText: 'Inspecting Fresh Produce',
    itemPicked: 'Shimla Apples',
    basePos: [-11.0, 0, 1.8],
    walkVector: [0, 2.8],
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
    basePos: [-5.5, 0, 1.2],
    walkVector: [0, 3.2],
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
    basePos: [0.0, 0, 1.5],
    walkVector: [0, 2.6],
    faceAngle: Math.PI / 2,
    shirtColor: '#0284c7', // Blue Denim Shirt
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
    basePos: [5.5, 0, 1.0],
    walkVector: [0, 3.0],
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
    basePos: [11.0, 0, 1.5],
    walkVector: [0, 2.5],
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
    basePos: [-8.5, 0, -6.8],
    walkVector: [3.2, 0],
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
    basePos: [5.5, 0, -6.5],
    walkVector: [0, 2.4],
    faceAngle: -Math.PI / 2,
    shirtColor: '#475569', // Slate Grey Jacket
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

// Single Autonomous AI Shopper Component
const AIShopperInstance: React.FC<{ def: ShopperDef }> = ({ def }) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const pickedItemRef = useRef<THREE.Mesh>(null);
  const statusBadgeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!rootRef.current) return;
    const t = (clock.elapsedTime + def.phaseOffset) % def.cycleDuration;
    const progress = t / def.cycleDuration;

    // 4-Phase AI Shopper Behavior Cycle:
    // Phase 1: 0.00 to 0.40 -> Walking down aisle (trolley / basket moving)
    // Phase 2: 0.40 to 0.55 -> Stop at rack & look at shelves
    // Phase 3: 0.55 to 0.78 -> Reach hand out, grab product, pull into cart!
    // Phase 4: 0.78 to 1.00 -> Look into cart with satisfaction, turn and walk back

    let posX = def.basePos[0];
    let posZ = def.basePos[2];
    let rotY = 0;
    let isWalking = false;

    if (progress < 0.4) {
      // Phase 1: Walking Forward down aisle
      const walkP = progress / 0.4;
      posX = def.basePos[0] + def.walkVector[0] * walkP;
      posZ = def.basePos[2] + def.walkVector[1] * walkP;
      rotY = Math.atan2(def.walkVector[0], def.walkVector[1]);
      isWalking = true;
    } else if (progress < 0.55) {
      // Phase 2: Turn to face shelf & inspect items
      const turnP = (progress - 0.4) / 0.15;
      const startRot = Math.atan2(def.walkVector[0], def.walkVector[1]);
      rotY = THREE.MathUtils.lerp(startRot, def.faceAngle, turnP);
      posX = def.basePos[0] + def.walkVector[0];
      posZ = def.basePos[2] + def.walkVector[1];

      // Head scanning shelves vertically
      if (headRef.current) {
        headRef.current.rotation.x = Math.sin(turnP * Math.PI * 2) * 0.25;
        headRef.current.rotation.y = Math.sin(turnP * Math.PI) * 0.15;
      }
    } else if (progress < 0.78) {
      // Phase 3: REACH ARM OUT & PICK PRODUCT FROM SHELF!
      posX = def.basePos[0] + def.walkVector[0];
      posZ = def.basePos[2] + def.walkVector[1];
      rotY = def.faceAngle;

      const pickP = (progress - 0.55) / 0.23; // 0.0 to 1.0
      // Reach forward curve: sin(pickP * PI) reaches peak at middle
      const reach = Math.sin(pickP * Math.PI);

      if (rightArmRef.current) {
        // Arm extends outward towards shelf
        rightArmRef.current.rotation.x = -reach * 1.35;
        rightArmRef.current.rotation.z = -reach * 0.25;
        rightArmRef.current.position.z = reach * 0.25;
      }

      if (pickedItemRef.current) {
        // Item is visible when hand touches shelf and carries it back
        pickedItemRef.current.visible = pickP > 0.35 && pickP < 0.95;
        pickedItemRef.current.position.set(0.24, 0.95 - reach * 0.3, 0.2 + reach * 0.35);
      }

      // Torso leans slightly towards shelf
      if (torsoRef.current) {
        torsoRef.current.rotation.x = reach * 0.12;
      }
    } else {
      // Phase 4: Put item in trolley/basket and turn back
      const returnP = (progress - 0.78) / 0.22;
      const targetRot = Math.atan2(-def.walkVector[0], -def.walkVector[1]);
      rotY = THREE.MathUtils.lerp(def.faceAngle, targetRot, returnP);
      posX = def.basePos[0] + def.walkVector[0] * (1 - returnP);
      posZ = def.basePos[2] + def.walkVector[1] * (1 - returnP);
      isWalking = true;

      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0.6, 0.15);
      }
      if (pickedItemRef.current) pickedItemRef.current.visible = false;
    }

    // Apply root transform
    const walkBob = isWalking ? Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.03 : Math.sin(clock.elapsedTime * 2) * 0.008;
    rootRef.current.position.set(posX, def.basePos[1] + walkBob, posZ);
    rootRef.current.rotation.y = rotY;

    // Leg walk strides
    if (leftLegRef.current && rightLegRef.current) {
      if (isWalking) {
        const legAngle = Math.sin(clock.elapsedTime * 8) * 0.42;
        leftLegRef.current.rotation.x = legAngle;
        rightLegRef.current.rotation.x = -legAngle;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.2);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.2);
      }
    }

    // Status bubble visibility / text
    if (statusBadgeRef.current) {
      statusBadgeRef.current.visible = true;
    }
  });

  return (
    <group ref={rootRef} position={def.basePos}>
      {/* 3D Floating Name & Current Action Pill Tag */}
      <group ref={statusBadgeRef} position={[0, 1.95, 0]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.5, 0.28]} />
          <meshBasicMaterial color="#0f172a" transparent opacity={0.85} />
        </mesh>
        <Text
          position={[0, 0.04, 0.01]}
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

      {/* ========================================================
          SHOPPER AVATAR BODY
          ======================================================== */}
      {/* HEAD */}
      <group ref={headRef} position={[0, 1.52, 0]}>
        {/* Face & Head */}
        <mesh>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color={def.skinColor} roughness={0.7} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 0.05, -0.015]}>
          <sphereGeometry args={[0.118, 12, 12]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.038, 0.01, 0.095]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshBasicMaterial color="#18181b" />
        </mesh>
        <mesh position={[0.038, 0.01, 0.095]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshBasicMaterial color="#18181b" />
        </mesh>
      </group>

      {/* TORSO & CLOTHES */}
      <group ref={torsoRef}>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.16, 0.19, 0.6, 14]} />
          <meshStandardMaterial color={def.shirtColor} roughness={0.75} />
        </mesh>

        {/* Left Arm */}
        <mesh position={[-0.22, 1.05, 0.08]} rotation={[0.6, 0.1, 0]}>
          <cylinderGeometry args={[0.038, 0.034, 0.58, 8]} />
          <meshStandardMaterial color={def.shirtColor} roughness={0.75} />
        </mesh>

        {/* Right Arm (Reaches out to pick items from shelves!) */}
        <group ref={rightArmRef} position={[0.22, 1.3, 0]}>
          <mesh position={[0, -0.26, 0]} rotation={[0.5, -0.1, 0]}>
            <cylinderGeometry args={[0.038, 0.034, 0.58, 8]} />
            <meshStandardMaterial color={def.shirtColor} roughness={0.75} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.55, 0.15]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color={def.skinColor} roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* LEGS */}
      <group ref={leftLegRef} position={[-0.09, 0.78, 0]}>
        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.7, 10]} />
          <meshStandardMaterial color={def.pantsColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.71, 0.04]}>
          <boxGeometry args={[0.075, 0.065, 0.16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      <group ref={rightLegRef} position={[0.09, 0.78, 0]}>
        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.7, 10]} />
          <meshStandardMaterial color={def.pantsColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.71, 0.04]}>
          <boxGeometry args={[0.075, 0.065, 0.16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* ========================================================
          SHOPPING EQUIPMENT: TROLLEY OR HANDHELD BASKET
          ======================================================== */}
      {def.hasTrolley && (
        <group position={[0, 0, 0.65]}>
          {/* Chrome Wire Basket */}
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[0.55, 0.38, 0.75]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} wireframe={true} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.52, 0.02, 0.72]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          {/* Red Handlebar */}
          <mesh position={[0, 0.88, -0.38]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.58, 8]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          {/* Wheels */}
          {[-0.24, 0.24].map((wx, wi) => (
            <mesh key={wi} position={[wx, 0.05, 0.3]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.05, 0.05, 0.03, 8]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
          ))}
          {/* Items accumulating in cart */}
          <mesh position={[0.05, 0.48, 0.1]}>
            <boxGeometry args={[0.22, 0.18, 0.28]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          <mesh position={[-0.08, 0.46, -0.1]}>
            <boxGeometry args={[0.18, 0.14, 0.22]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        </group>
      )}

      {def.hasBasket && (
        <group position={[-0.28, 0.72, 0.15]}>
          {/* Red Supermarket Handheld Basket */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.28, 0.22, 0.42]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          {/* Basket Handle */}
          <mesh position={[0, 0.16, 0]}>
            <torusGeometry args={[0.14, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Items inside basket */}
          <mesh position={[0, 0.04, 0.05]}>
            <boxGeometry args={[0.18, 0.12, 0.22]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>
        </group>
      )}

      {/* Dynamic Picked Product Package in Hand when reaching */}
      <mesh ref={pickedItemRef} visible={false}>
        <boxGeometry args={[0.18, 0.22, 0.12]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  );
};

export const CrowdShoppers: React.FC = () => {
  return (
    <group>
      {CROWD_SHOPPERS.map((shopper) => (
        <AIShopperInstance key={shopper.id} def={shopper} />
      ))}
    </group>
  );
};
