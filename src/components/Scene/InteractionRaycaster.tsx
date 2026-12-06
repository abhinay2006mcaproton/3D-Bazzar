import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useInteractionStore, pointerGestureTracker } from '../../store/interactionStore';
import { useCameraStore } from '../../store/cameraStore';
import { useCartStore } from '../../store/cartStore';
import { SHELF_INDEX, type ShelfProductSlot } from '../../utils/shelfSlotIndex';
import { SCALE } from '../../config/scale';
import { formatINR } from '../../utils/format';
import { soundFX } from '../../utils/soundFX';

const _screenCenter = new THREE.Vector2(0, 0);
const _pointerNdc = new THREE.Vector2(0, 0);
const _hitPoint = new THREE.Vector3();

export const InteractionRaycaster: React.FC = () => {
  const { camera, raycaster, gl } = useThree();
  const mode = useCameraStore((s) => s.mode);
  const [activeSlot, setActiveSlot] = useState<ShelfProductSlot | null>(null);

  const lastPointerRef = useRef({ x: -9999, y: -9999, dirty: true });
  const activeSlotRef = useRef<ShelfProductSlot | null>(null);
  const lastAimedIdRef = useRef<string | null>(null);
  const lastOutOfReachRef = useRef<boolean>(false);

  // Track pointer movement in Drag mode so we only raycast when pointer moved (at most 1/frame)
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      _pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      lastPointerRef.current.x = e.clientX;
      lastPointerRef.current.y = e.clientY;
      lastPointerRef.current.dirty = true;
    };

    const onClick = (e: MouseEvent) => {
      const { mouseLookMode, isPointerLocked } = useInteractionStore.getState();
      if (mouseLookMode !== 'drag' || isPointerLocked) return;
      if (useCameraStore.getState().mode === 'rack_view') return;
      if (!pointerGestureTracker.wasClick) return;

      const slot = activeSlotRef.current;
      if (slot) {
        soundFX.playScannerBeep();
        const qty = e.shiftKey ? 5 : 1;
        for (let i = 0; i < qty; i++) {
          useCartStore.getState().addItem(
            slot.product.id,
            'You',
            i === 0 ? { x: e.clientX, y: e.clientY } : undefined
          );
        }
        useInteractionStore.getState().showToast(slot.product.id, qty, slot.product.name);
      }
    };

    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('click', onClick);
    return () => {
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('click', onClick);
    };
  }, [gl]);

  useFrame(() => {
    if (mode === 'rack_view') {
      if (activeSlotRef.current !== null) {
        activeSlotRef.current = null;
        setActiveSlot(null);
      }
      if (lastAimedIdRef.current !== null) {
        lastAimedIdRef.current = null;
        lastOutOfReachRef.current = false;
        useInteractionStore.getState().setAimedProduct(null, null, false);
      }
      return;
    }

    const { mouseLookMode, isPointerLocked } = useInteractionStore.getState();
    const isLocked = mouseLookMode === 'locked' && isPointerLocked;

    // In Drag mode, skip raycast if pointer hasn't moved since last check
    if (!isLocked && !lastPointerRef.current.dirty) {
      return;
    }
    lastPointerRef.current.dirty = false;

    // Single raycast setup: center reticle in Locked mode, cursor NDC in Drag mode
    raycaster.setFromCamera(isLocked ? _screenCenter : _pointerNdc, camera);
    const ray = raycaster.ray;

    let bestSlot: ShelfProductSlot | null = null;
    let bestDistSq = Infinity;
    const maxDist = isLocked ? 5.0 : 8.0;
    const maxDistSq = maxDist * maxDist;

    // Step 1: Broad-phase against ~22 rack bounding boxes
    const containers = SHELF_INDEX.rackContainers;
    for (let c = 0; c < containers.length; c++) {
      const container = containers[c];
      if (!ray.intersectsBox(container.box)) continue;

      // Step 2: Narrow-phase against only the slots in hit rack
      const slots = container.slots;
      for (let s = 0; s < slots.length; s++) {
        const slot = slots[s];
        const hit = ray.intersectBox(
          // Temporary inline min/max via Box3 without allocating:
          _tempBox.set(slot.aabbMin, slot.aabbMax),
          _hitPoint
        );
        if (hit) {
          const dSq = camera.position.distanceToSquared(_hitPoint);
          if (dSq < bestDistSq && dSq <= maxDistSq) {
            bestDistSq = dSq;
            bestSlot = slot;
          }
        }
      }
    }

    const bestDist = bestSlot ? Math.sqrt(bestDistSq) : null;
    const outOfReach = bestDist !== null ? bestDist > SCALE.REACH_DISTANCE : false;
    const foundId = bestSlot ? bestSlot.product.id : null;

    if (activeSlotRef.current !== bestSlot) {
      activeSlotRef.current = bestSlot;
      setActiveSlot(bestSlot);
    }

    if (foundId !== lastAimedIdRef.current || outOfReach !== lastOutOfReachRef.current) {
      lastAimedIdRef.current = foundId;
      lastOutOfReachRef.current = outOfReach;
      if (isLocked) {
        useInteractionStore.getState().setAimedProduct(foundId, bestDist, outOfReach);
      } else {
        useInteractionStore.getState().setAimedProduct(null, null, false);
      }
    }
  });

  if (!activeSlot) return null;

  return (
    <group position={[activeSlot.worldX, activeSlot.worldY, activeSlot.worldZ]} rotation={[0, activeSlot.rotationY, 0]}>
      {/* Highlight Wireframe Box */}
      <mesh position={[0, activeSlot.dimH * 0.5, 0]}>
        <boxGeometry args={[activeSlot.dimW * 1.08, activeSlot.dimH * 1.08, activeSlot.dimD * 1.08]} />
        <meshBasicMaterial color="#34d399" wireframe transparent opacity={0.75} />
      </mesh>

      {/* Single Floating Price Tag */}
      <group position={[0, activeSlot.dimH + 0.08, 0]}>
        <mesh>
          <planeGeometry args={[0.36, 0.13]} />
          <meshBasicMaterial color="#0f172a" transparent opacity={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, -0.001]}>
          <planeGeometry args={[0.366, 0.136]} />
          <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
        </mesh>
        <Text
          position={[0, 0.024, 0.01]}
          fontSize={0.036}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.34}
          fontWeight="bold"
        >
          {activeSlot.product.name.slice(0, 20)}
        </Text>
        <Text
          position={[0, -0.024, 0.01]}
          fontSize={0.04}
          color="#34d399"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {`${formatINR(activeSlot.product.price)}  •  + Add`}
        </Text>
      </group>
    </group>
  );
};

const _tempBox = new THREE.Box3();
