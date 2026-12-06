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
import { InstancedShelfProducts } from './InstancedShelfProducts';
import { SupermarketFixtures } from './SupermarketFixtures';
import { AutomaticSlidingDoors } from './AutomaticSlidingDoors';
import { OutdoorMallPlaza } from './OutdoorMallPlaza';
import { CrowdShoppers } from './CrowdShoppers';
import { PostProcessingEffects } from './PostProcessingEffects';
import { DevCollisionOverlay } from './DevCollisionOverlay';
import { InteractionRaycaster } from './InteractionRaycaster';
import { PerfMonitor } from './PerfMonitor';
import { useCameraStore } from '../../store/cameraStore';
import { useFloorStore } from '../../store/floorStore';
import { useSocialStore } from '../../store/socialStore';
import { useThemeStore } from '../../store/themeStore';
import { usePerfStore } from '../../store/perfStore';
import { useMovement } from '../../hooks/useMovement';

const layoutData = layoutDataRaw as StoreLayout;

// Reusable vectors to avoid per-frame GC allocations
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _lookDir = new THREE.Vector3();

interface StoreSceneProps {
  setJoystickInputRef?: (fn: (x: number, y: number) => void) => void;
}

export const StoreScene: React.FC<StoreSceneProps> = ({ setJoystickInputRef }) => {
  const { camera, gl } = useThree();

  const currentTheme = useThemeStore((s) => s.currentTheme);
  const quality = useThemeStore((s) => s.quality);
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const perfToggles = usePerfStore((s) => s.toggles);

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
    const camState = useCameraStore.getState();

    if (camState.mode === 'rack_view') {
      if (camState.targetPosition) {
        _camTargetPos.set(camState.targetPosition[0], camState.targetPosition[1], camState.targetPosition[2]);
        camera.position.lerp(_camTargetPos, 0.08);

        if (camState.targetLookAt) {
          _camTargetLook.set(camState.targetLookAt[0], camState.targetLookAt[1], camState.targetLookAt[2]);
          camera.lookAt(_camTargetLook);
        }
      }
      return;
    }

    // Walking mode
    updateMovement(delta, camera);

    // Read latest position/rotation after movement without subscribing React to them
    const { userPosition, userRotation, targetPosition, perspective } = useCameraStore.getState();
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
      const effectiveYaw = userRotation + freeLookYaw.current;
      const pitch = freeLookPitch.current;
      const cosPitch = Math.cos(pitch);
      const lookDist = 6;
      _lookDir.set(
        camX - Math.sin(effectiveYaw) * cosPitch * lookDist,
        camY + Math.sin(pitch) * lookDist - (isFirstPerson ? 0.0 : 0.35),
        camZ - Math.cos(effectiveYaw) * cosPitch * lookDist
      );
      camera.lookAt(_lookDir);
    }
  });

  const aisleMap = useMemo(() => {
    return layoutData.aisles.reduce((acc, a) => {
      acc[a.id] = a;
      return acc;
    }, {} as Record<string, any>);
  }, []);

  return (
    <group
      onPointerDown={(e) =>
        handlePointerDown(
          e.clientX,
          e.clientY,
          e.button,
          gl.domElement,
          (e.nativeEvent as PointerEvent | undefined)?.pointerType
        )
      }
      onPointerMove={(e) =>
        handlePointerMove(
          e.clientX,
          e.clientY,
          window.innerWidth,
          window.innerHeight,
          e.movementX,
          e.movementY
        )
      }
      onPointerUp={handlePointerUp}
      onWheel={(e) => handleWheel(e.deltaY, e.shiftKey, camera)}
      onContextMenu={(e: any) => e.nativeEvent?.preventDefault?.()}
    >
      {/* Photorealistic Commercial Retail Lighting & Environment */}
      {perfToggles.environment && quality !== 'low' && (
        <Environment resolution={128}>
          <group rotation={[-Math.PI / 4, -0.2, 0]}>
            <Lightformer form="rect" intensity={1.5} color="#ffffff" scale={[10, 5, 1]} position={[0, 8, -5]} />
            <Lightformer form="rect" intensity={1.0} color="#f8fafc" scale={[10, 5, 1]} position={[0, 8, 5]} />
            <Lightformer form="circle" intensity={1.2} color="#fef3c7" scale={4} position={[-8, 6, 0]} />
            <Lightformer form="circle" intensity={1.2} color="#e0f2fe" scale={4} position={[8, 6, 0]} />
          </group>
        </Environment>
      )}

      <ambientLight
        intensity={currentTheme === 'festive' ? 0.65 : currentTheme === 'night' ? 0.3 : 0.5}
        color={currentTheme === 'festive' ? '#fed7aa' : currentTheme === 'night' ? '#bfdbfe' : '#f8fafc'}
      />
      <directionalLight
        position={[4, 14, 4]}
        intensity={currentTheme === 'night' ? 0.5 : 1.1}
        color={currentTheme === 'festive' ? '#fef3c7' : '#ffffff'}
        castShadow={quality === 'high' && perfToggles.shadows}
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

      {/* Multi-Floor Department Showrooms: Lazy-loaded only when visiting upper floors */}
      {currentFloor > 0 && <UpperFloorsShowrooms />}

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

      {/* Instanced Shelf Products & Price Tags (Gondolas + Wall Racks in ~14 draw calls) */}
      <InstancedShelfProducts />

      {/* Realistic Supermarket Department Fixtures: Glass Freezers, Produce Bins, Billing Bays */}
      <SupermarketFixtures />

      {/* Downlight Pools on Floor Along Central Supermarket Aisles */}
      {[-8, -2.5, 2.5, 8].map((lx) => (
        <pointLight
          key={`aisle-pool-${lx}`}
          position={[lx, 4.4, 0]}
          intensity={0.65}
          distance={9}
          color="#f8fafc"
        />
      ))}

      {/* Post-Processing Effects (Subtle Bloom, Vignette) only mounted on High Quality */}
      {quality === 'high' && perfToggles.postProcessing && <PostProcessingEffects />}

      {/* Visible Human Shopper Avatar Holding & Pushing Trolley */}
      <HumanShopperWithTrolley />

      {/* Automatic Sliding Glass Sensor Entrance Doors */}
      <AutomaticSlidingDoors position={[0, 0, 11.2]} />

      {/* Outdoor Street Plaza, Parking Driveway & Mall Exterior Facade */}
      <OutdoorMallPlaza />

      {/* Shared Shopping Partner Avatar in Aisle */}
      <PartnerAvatarMesh />

      {/* Autonomous Mall Crowd Shoppers (Browsing, Walking, Reaching & Picking Items) */}
      {perfToggles.npcs && <CrowdShoppers />}

      {/* Dev Collision Overlay (F4 Toggle) */}
      <DevCollisionOverlay />

      {/* Center Reticle Raycaster for Pointer-Lock Interactivity */}
      {perfToggles.hoverRaycast && <InteractionRaycaster />}

      {/* Dev Performance Monitor (F3 Overlay) */}
      <PerfMonitor />

      {/* Treasure Hunt Gift Boxes */}
      {treasures.map((t) => (
        <TreasureBox key={t.id} treasure={t} />
      ))}
    </group>
  );
};
