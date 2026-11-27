import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import layoutDataRaw from '../../data/store-layout.json';
import type { StoreLayout } from '../../types/store';
import { FloorAndWalls } from './FloorAndWalls';
import { RackComponent } from './RackComponent';
import { AisleSign } from './AisleSign';
import { HumanShopperWithTrolley } from './HumanShopperWithTrolley';
import { PartnerAvatarMesh } from './PartnerAvatarMesh';
import { TreasureBox } from './TreasureBox';
import { GlassElevator } from './GlassElevator';
import { CentralGrandStairs } from './CentralGrandStairs';
import { UpperFloorsShowrooms } from './UpperFloorsShowrooms';
import { PerimeterWallRacks } from './PerimeterWallRacks';
import { AutomaticSlidingDoors } from './AutomaticSlidingDoors';
import { OutdoorMallPlaza } from './OutdoorMallPlaza';
import { CrowdShoppers } from './CrowdShoppers';
import { useCameraStore } from '../../store/cameraStore';
import { useSocialStore } from '../../store/socialStore';
import { useThemeStore } from '../../store/themeStore';
import { useMovement } from '../../hooks/useMovement';

const layoutData = layoutDataRaw as StoreLayout;

interface StoreSceneProps {
  setJoystickInputRef?: (fn: (x: number, y: number) => void) => void;
}

export const StoreScene: React.FC<StoreSceneProps> = ({ setJoystickInputRef }) => {
  const { camera } = useThree();
  const {
    mode,
    userPosition,
    userRotation,
    targetPosition,
    targetLookAt
  } = useCameraStore();

  const currentTheme = useThemeStore((s) => s.currentTheme);

  // Compute collision bounding boxes for all racks
  const racksBoundingBoxes = useMemo(() => {
    return layoutData.racks.map((rack) => {
      const [x, , z] = rack.position;
      const isRotated = Math.abs(rack.rotation) > 0.1;
      const halfWidth = isRotated ? 0.6 : 1.9;
      const halfDepth = isRotated ? 1.9 : 0.6;
      return {
        minX: x - halfWidth,
        maxX: x + halfWidth,
        minZ: z - halfDepth,
        maxZ: z + halfDepth
      };
    });
  }, []);

  const {
    updateMovement,
    setJoystickInput,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    freeLookPitch,
    freeLookYaw
  } = useMovement(racksBoundingBoxes);

  const treasures = useSocialStore((s) => s.treasures);

  // Expose joystick input to parent UI
  React.useEffect(() => {
    if (setJoystickInputRef) {
      setJoystickInputRef(setJoystickInput);
    }
  }, [setJoystickInputRef, setJoystickInput]);

  // Frame update for walking & smooth rack-zoom camera transitions
  useFrame((_, delta) => {
    if (mode === 'rack_view') {
      if (targetPosition) {
        const curPos = camera.position;
        const targetPos = new THREE.Vector3(targetPosition[0], targetPosition[1], targetPosition[2]);
        curPos.lerp(targetPos, 0.08);

        if (targetLookAt) {
          const look = new THREE.Vector3(targetLookAt[0], targetLookAt[1], targetLookAt[2]);
          camera.lookAt(look);
        }
      }
      return;
    }

    // Walking mode
    updateMovement(delta, camera);

    // Apply player position to camera with 3rd-person over-the-shoulder offset
    // In our coordinate space: facing inward into the mall (towards -Z) has userRotation = 0.
    // Camera is positioned behind the player (+Z relative to avatar when facing -Z).
    const perspective = useCameraStore.getState().perspective;
    const isFirstPerson = perspective === 'first_person';

    const camBackOffset = isFirstPerson ? 0.05 : 2.1;
    const camHeightOffset = isFirstPerson ? 0.05 : 0.85;
    const sinYaw = Math.sin(userRotation);
    const cosYaw = Math.cos(userRotation);

    const camX = userPosition[0] + sinYaw * camBackOffset;
    const camY = userPosition[1] + camHeightOffset;
    const camZ = userPosition[2] + cosYaw * camBackOffset;

    camera.position.set(camX, camY, camZ);

    if (!targetPosition) {
      // Look forward towards the direction the avatar is facing
      const effectiveYaw = userRotation + freeLookYaw.current;
      const pitchOffset = Math.sin(freeLookPitch.current) * 3 - (isFirstPerson ? 0.05 : 0.35);
      const lookDir = new THREE.Vector3(
        userPosition[0] - Math.sin(effectiveYaw) * 6,
        userPosition[1] + pitchOffset,
        userPosition[2] - Math.cos(effectiveYaw) * 6
      );
      camera.lookAt(lookDir);
    }
  });

  // Map rack aisle to category name
  const aisleMap = useMemo(() => {
    return layoutData.aisles.reduce((acc, a) => {
      acc[a.id] = a;
      return acc;
    }, {} as Record<string, any>);
  }, []);

  // Double click on floor to walk there
  const handleDoubleClick = (e: any) => {
    e.stopPropagation();
    if (e.point && mode !== 'rack_view') {
      const clickX = Math.max(-13, Math.min(13, e.point.x));
      const clickZ = Math.max(-9, Math.min(9, e.point.z));
      useCameraStore.getState().setTargetNavigation([clickX, userPosition[1], clickZ]);
    }
  };

  return (
    <group
      onPointerDown={(e) => handlePointerDown(e.clientX, e.clientY, e.button, window.innerWidth)}
      onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY, window.innerWidth, window.innerHeight)}
      onPointerUp={handlePointerUp}
      onWheel={(e) => handleWheel(e.deltaY, e.shiftKey, camera)}
      onDoubleClick={handleDoubleClick}
      onContextMenu={(e: any) => e.nativeEvent?.preventDefault?.()}
    >
      {/* Photorealistic Commercial Retail Lighting & Environment */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, -0.2, 0]}>
          <Lightformer form="rect" intensity={1.5} color="#ffffff" scale={[10, 5, 1]} position={[0, 8, -5]} />
          <Lightformer form="rect" intensity={1.0} color="#f8fafc" scale={[10, 5, 1]} position={[0, 8, 5]} />
          <Lightformer form="circle" intensity={1.2} color="#fef3c7" scale={4} position={[-8, 6, 0]} />
          <Lightformer form="circle" intensity={1.2} color="#e0f2fe" scale={4} position={[8, 6, 0]} />
        </group>
      </Environment>

      <ambientLight
        intensity={currentTheme === 'festive' ? 0.65 : currentTheme === 'night' ? 0.3 : 0.5}
        color={currentTheme === 'festive' ? '#fed7aa' : currentTheme === 'night' ? '#bfdbfe' : '#f8fafc'}
      />
      <directionalLight
        position={[4, 14, 4]}
        intensity={currentTheme === 'night' ? 0.5 : 1.1}
        color={currentTheme === 'festive' ? '#fef3c7' : '#ffffff'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
      />
      <directionalLight
        position={[-6, 12, -4]}
        intensity={currentTheme === 'night' ? 0.3 : 0.65}
        color={currentTheme === 'festive' ? '#fed7aa' : '#ffffff'}
      />
      <directionalLight
        position={[0, 10, 8]}
        intensity={0.45}
        color="#ffffff"
      />

      {/* Building Structure */}
      <FloorAndWalls />

      {/* Hanging Aisle Signboards */}
      {layoutData.aisles.map((aisle) => (
        <AisleSign key={aisle.id} aisle={aisle} />
      ))}

      {/* 3D Glass Elevator Shaft & Moving Lift */}
      <GlassElevator />

      {/* Prominent Central Grand Stairs & Escalator Bay (Dedicated Grand Atrium at the back) */}
      <CentralGrandStairs />

      {/* Multi-Floor Department Showrooms (Fashion, Kids/Living, Tech) */}
      <UpperFloorsShowrooms />

      {/* Product Racks */}
      {layoutData.racks.map((rack) => {
        const aisle = aisleMap[rack.aisleId];
        return (
          <RackComponent
            key={rack.id}
            rack={rack}
            categoryName={aisle?.name || 'GROCERY'}
            categoryColor={aisle?.color || '#16a34a'}
          />
        );
      })}

      {/* Perimeter Wall Shelves Filled with Grocery Items */}
      <PerimeterWallRacks />

      {/* Visible Human Shopper Avatar Holding & Pushing Trolley */}
      <HumanShopperWithTrolley />

      {/* Automatic Sliding Glass Sensor Entrance Doors */}
      <AutomaticSlidingDoors position={[0, 0, 11.2]} />

      {/* Outdoor Street Plaza, Parking Driveway & Mall Exterior Facade */}
      <OutdoorMallPlaza />

      {/* Shared Shopping Partner Avatar in Aisle */}
      <PartnerAvatarMesh />

      {/* Autonomous Mall Crowd Shoppers (Browsing, Walking, Reaching & Picking Items) */}
      <CrowdShoppers />

      {/* Treasure Hunt Gift Boxes */}
      {treasures.map((t) => (
        <TreasureBox key={t.id} treasure={t} />
      ))}
    </group>
  );
};
