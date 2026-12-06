import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useCameraStore } from '../store/cameraStore';
import { useFloorStore } from '../store/floorStore';
import { useCartStore, productsMap } from '../store/cartStore';
import { useInteractionStore, pointerGestureTracker } from '../store/interactionStore';
import { liveSync } from '../utils/liveSync';
import { soundFX } from '../utils/soundFX';
import { resolveMovementWithSliding } from '../utils/collision';
import { storePathfinder } from '../utils/pathfinder';
import { SCALE } from '../config/scale';

interface BoundingBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function useMovement(racksBoundingBoxes: BoundingBox[]) {
  const keys = useRef<{ [key: string]: boolean }>({});
  const joystickVector = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Mouse drag & steer states
  const isMouseDown = useRef(false);
  const mouseButton = useRef<number>(0);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const steerVelocity = useRef(0);
  const walkVelocity = useRef(0);
  const lastRollSoundTime = useRef(0);
  const freeLookPitch = useRef(0);
  const freeLookYaw = useRef(0);
  const isRightClickHolding = useRef(false);
  const pointerLockActive = useRef(false);
  const justEnteredLockRef = useRef(false);
  const shiftHeldRef = useRef(false);

  const [cursorStyle, setCursorStyle] = useState<'default' | 'steer-left' | 'steer-right' | 'steer-forward' | 'grab'>('default');

  const {
    mode,
    userPosition,
    userRotation,
    setUserPosition,
    setUserRotation,
    targetPosition,
    targetLookAt,
    clearTargetNavigation
  } = useCameraStore();

  // Keyboard listeners & pointer lock / focus lifecycle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      const lowerKey = e.key.toLowerCase();
      keys.current[lowerKey] = true;
      if (e.key === 'Shift') shiftHeldRef.current = true;

      // 'L' Key: Toggle Mouse Look Mode (Drag <-> Locked) without auto-locking
      if (lowerKey === 'l') {
        e.preventDefault();
        useInteractionStore.getState().toggleMouseLookMode();
        return;
      }

      // 'E' Key: Add aimed product in Locked mode (or escalator if near escalator)
      if (lowerKey === 'e') {
        const { aimedProductId, isOutOfReach, isPointerLocked } = useInteractionStore.getState();
        if (isPointerLocked && aimedProductId && !isOutOfReach) {
          const prod = productsMap[aimedProductId];
          if (prod) {
            soundFX.playScannerBeep();
            const qty = e.shiftKey ? 5 : 1;
            for (let i = 0; i < qty; i++) {
              useCartStore.getState().addItem(aimedProductId, 'You');
            }
            useInteractionStore.getState().showToast(aimedProductId, qty, prod.name);
            return;
          }
        }
      }

      // Quick Key 'E' or 'Space' near escalator to ride up/down
      if (lowerKey === 'e' || e.code === 'Space') {
        const [x, , z] = useCameraStore.getState().userPosition;
        if (x >= 0.2 && x <= 3.8) {
          const currentF = useFloorStore.getState().currentFloor;
          if (z >= -2.8 && z <= -0.5 && currentF < 3) {
            useFloorStore.getState().rideEscalator(currentF + 1);
          } else if (z >= -9.8 && z <= -7.2 && currentF > 0) {
            useFloorStore.getState().rideEscalator(currentF - 1);
          }
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
      if (e.key === 'Shift') shiftHeldRef.current = false;
    };
    const handlePointerLockChange = () => {
      const isLocked = document.pointerLockElement !== null;
      pointerLockActive.current = isLocked;
      useInteractionStore.getState().setPointerLocked(isLocked);
    };
    const handleWindowBlur = () => {
      isMouseDown.current = false;
      isRightClickHolding.current = false;
      keys.current = {};
      shiftHeldRef.current = false;
      useInteractionStore.getState().releasePointerLock();
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleWindowBlur();
      }
    };
    const handleWindowPointerUp = () => {
      if (!isMouseDown.current) return;
      const elapsed = performance.now() - pointerGestureTracker.downTime;
      pointerGestureTracker.wasClick = !pointerGestureTracker.isDrag && elapsed < 250;

      // If already pointer-locked, left click (< 250ms) adds the aimed product
      if (pointerLockActive.current && mouseButton.current === 0 && !justEnteredLockRef.current && pointerGestureTracker.wasClick) {
        const { aimedProductId, isOutOfReach } = useInteractionStore.getState();
        if (aimedProductId && !isOutOfReach) {
          const prod = productsMap[aimedProductId];
          if (prod) {
            soundFX.playScannerBeep();
            const qty = shiftHeldRef.current ? 5 : 1;
            for (let i = 0; i < qty; i++) {
              useCartStore.getState().addItem(aimedProductId, 'You', i === 0 ? { x: window.innerWidth / 2, y: window.innerHeight / 2 } : undefined);
            }
            useInteractionStore.getState().showToast(aimedProductId, qty, prod.name);
          }
        }
      }
      justEnteredLockRef.current = false;
      isMouseDown.current = false;
      isRightClickHolding.current = false;
      setCursorStyle('default');
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const setJoystickInput = (x: number, y: number) => {
    joystickVector.current = { x, y };
  };

  const handlePointerMove = (
    clientX: number,
    clientY: number,
    _innerWidth: number,
    _innerHeight: number,
    movementX?: number,
    movementY?: number
  ) => {
    if (mode === 'rack_view') return;

    const maxPitch = (70 * Math.PI) / 180; // +/- 70 degrees

    // 1. Optional Locked Mode (only when pointer lock is actively engaged)
    if (pointerLockActive.current) {
      const sensitivity = 0.0022;
      const mX = movementX || 0;
      const mY = movementY || 0;

      const currentRot = useCameraStore.getState().userRotation;
      useCameraStore.getState().setUserRotation(currentRot - mX * sensitivity);
      freeLookPitch.current = Math.max(-maxPitch, Math.min(maxPitch, freeLookPitch.current - mY * sensitivity));
      return;
    }

    // 2. Default Drag Look Mode (or touch drag): only rotate while left mouse / touch is held
    // and pointer has moved > 6px so short clicks never trigger look
    if (!isMouseDown.current) {
      return;
    }

    const deltaX = clientX - pointerGestureTracker.downX;
    const deltaY = clientY - pointerGestureTracker.downY;
    const distMoved = Math.hypot(deltaX, deltaY);

    if (distMoved > 6) {
      pointerGestureTracker.isDrag = true;
      pointerGestureTracker.wasClick = false;
      setCursorStyle('grab');

      const stepX = clientX - lastMousePos.current.x;
      const stepY = clientY - lastMousePos.current.y;
      lastMousePos.current = { x: clientX, y: clientY };

      const dragSensitivityYaw = 0.0045;
      const dragSensitivityPitch = 0.004;
      const currentRot = useCameraStore.getState().userRotation;
      useCameraStore.getState().setUserRotation(currentRot - stepX * dragSensitivityYaw);
      freeLookPitch.current = Math.max(-maxPitch, Math.min(maxPitch, freeLookPitch.current - stepY * dragSensitivityPitch));
    }
  };

  const handlePointerDown = (
    clientX: number,
    clientY: number,
    button: number,
    glDomElement?: HTMLElement,
    pointerType?: string
  ) => {
    if (mode === 'rack_view') return;

    isMouseDown.current = true;
    mouseButton.current = button;
    lastMousePos.current = { x: clientX, y: clientY };

    pointerGestureTracker.downTime = performance.now();
    pointerGestureTracker.downX = clientX;
    pointerGestureTracker.downY = clientY;
    pointerGestureTracker.isDrag = false;
    pointerGestureTracker.wasClick = true;

    // Only request pointer lock if the user explicitly switched to Locked mode,
    // is using mouse (not touch), and clicked the 3D view while unlocked.
    const { mouseLookMode } = useInteractionStore.getState();
    if (
      mouseLookMode === 'locked' &&
      pointerType !== 'touch' &&
      button === 0 &&
      glDomElement &&
      !pointerLockActive.current
    ) {
      justEnteredLockRef.current = true;
      glDomElement.requestPointerLock?.();
    }
  };

  const handlePointerUp = () => {
    if (!isMouseDown.current) return;
    const elapsed = performance.now() - pointerGestureTracker.downTime;
    pointerGestureTracker.wasClick = !pointerGestureTracker.isDrag && elapsed < 250;
    isMouseDown.current = false;
    isRightClickHolding.current = false;
    setCursorStyle('default');
  };

  const handleWheel = (deltaY: number, isShiftKey: boolean, camera: THREE.Camera) => {
    if (mode === 'rack_view') return;

    if (isShiftKey) {
      if ((camera as THREE.PerspectiveCamera).fov !== undefined) {
        const cam = camera as THREE.PerspectiveCamera;
        cam.fov = Math.max(35, Math.min(72, cam.fov + deltaY * 0.02));
        cam.updateProjectionMatrix();
      }
      return;
    }

    const walkStep = deltaY < 0 ? 0.35 : -0.28;
    walkVelocity.current = Math.max(-0.8, Math.min(0.8, walkVelocity.current + walkStep));
    soundFX.playTrolleyRoll();
  };

  // Check collision with store walls, balustrades and racks
  const checkCollision = (nextX: number, nextZ: number, currentY: number): boolean => {
    const padding = 0.55;

    // Outer lateral walls
    if (nextX < -14.2 + padding || nextX > 14.2 - padding) return true;

    // Check if player is inside the central staircase / escalator corridor
    const inStairCorridor = nextX >= -3.8 && nextX <= 3.8;

    // Back wall:
    if (inStairCorridor) {
      // In the staircase corridor, allow walking up to the back landing wall at -10.6
      if (nextZ < -10.6 + padding) return true;
    } else {
      // Standard store back wall
      if (nextZ < -10.2 + padding) return true;
    }

    // Front wall (Entrance Doors on Ground Floor)
    if (currentY < 4.0 && nextZ > 10.8 - padding) {
      if (Math.abs(nextX) > 2.6 && nextZ < 11.6) return true;
      if (nextZ > 22.0) return true;
    } else if (currentY >= 4.0 && nextZ > 10.6 - padding) {
      return true; // Upper floors have solid front facade
    }

    // Upper Floor Atrium Balustrade Safety Collision:
    // Prevents player on upper floors from falling into the open atrium void from the sides!
    if (currentY >= 4.0) {
      const inAtriumZ = nextZ <= -1.4 && nextZ >= -8.6;
      if (inAtriumZ) {
        // Balustrade walls on left (X: -4.0) and right (X: +4.0)
        if (nextX > -4.2 && nextX < -3.6) return true;
        if (nextX > 3.6 && nextX < 4.2) return true;
      }
    }

    // Ground Floor Racks Collision:
    // Only applies when player is on the ground floor (Y < 4.0)!
    if (currentY < 4.0) {
      for (const box of racksBoundingBoxes) {
        if (
          nextX >= box.minX - padding &&
          nextX <= box.maxX + padding &&
          nextZ >= box.minZ - padding &&
          nextZ <= box.maxZ + padding
        ) {
          return true;
        }
      }
    }

    return false;
  };

  const navigationPath = useRef<[number, number][]>([]);
  const navigationIndex = useRef<number>(0);

  // Movement Frame Tick
  const updateMovement = (delta: number, camera: THREE.Camera) => {
    const { isElevatorMoving, isEscalatorRiding } = useFloorStore.getState();

    // 1. Automated Navigation (3D Lift / Escalator transitions vs 2D Ground Floor A* Pathfinding)
    if (targetPosition) {
      const is3DVerticalTransition =
        isElevatorMoving ||
        isEscalatorRiding ||
        Math.abs(targetPosition[1] - userPosition[1]) > 0.4 ||
        userPosition[1] > 4.0;

      if (is3DVerticalTransition) {
        navigationPath.current = [];
        navigationIndex.current = 0;

        const currentPos = new THREE.Vector3(userPosition[0], userPosition[1], userPosition[2]);
        const targetPos = new THREE.Vector3(targetPosition[0], targetPosition[1], targetPosition[2]);
        const lerpAlpha = Math.min(1, delta * 3.5);
        currentPos.lerp(targetPos, lerpAlpha);
        setUserPosition([currentPos.x, currentPos.y, currentPos.z]);

        if (targetLookAt) {
          const lookTarget = new THREE.Vector3(targetLookAt[0], targetLookAt[1], targetLookAt[2]);
          camera.lookAt(lookTarget);
        }

        if (currentPos.distanceTo(targetPos) < 0.15) {
          setUserPosition([targetPos.x, targetPos.y, targetPos.z]);
          clearTargetNavigation();
        }
        return;
      }

      // Ground Floor 2D A* Pathfinding Navigation around racks
      if (navigationPath.current.length === 0) {
        const path = storePathfinder.findPath(userPosition[0], userPosition[2], targetPosition[0], targetPosition[2]);
        navigationPath.current = path;
        navigationIndex.current = 0;
      }

      if (navigationIndex.current < navigationPath.current.length) {
        const [wpX, wpZ] = navigationPath.current[navigationIndex.current];
        const currentPos = new THREE.Vector2(userPosition[0], userPosition[2]);
        const targetPos = new THREE.Vector2(wpX, wpZ);
        const dist = currentPos.distanceTo(targetPos);

        if (dist < 0.3) {
          navigationIndex.current++;
        } else {
          const moveDir = targetPos.clone().sub(currentPos).normalize();
          const moveDist = Math.min(dist, 4.2 * delta);
          const next2D = moveDir.multiplyScalar(moveDist).add(currentPos);
          const [resolvedX, resolvedZ] = resolveMovementWithSliding(userPosition[0], userPosition[2], next2D.x, next2D.y);

          // Smoothly steer avatar orientation towards waypoint
          const targetYaw = Math.atan2(moveDir.x, -moveDir.y);
          setUserRotation(THREE.MathUtils.lerp(userRotation, targetYaw, 0.15));
          setUserPosition([resolvedX, userPosition[1], resolvedZ]);

          if (targetLookAt) {
            const lookTarget = new THREE.Vector3(targetLookAt[0], targetLookAt[1], targetLookAt[2]);
            camera.lookAt(lookTarget);
          }
          return;
        }
      } else {
        navigationPath.current = [];
        navigationIndex.current = 0;
        clearTargetNavigation();
      }
      return;
    } else {
      if (navigationPath.current.length > 0) {
        navigationPath.current = [];
        navigationIndex.current = 0;
      }
    }

    if (mode === 'rack_view') return;

    if (Math.abs(steerVelocity.current) > 0.00001) {
      setUserRotation(userRotation + steerVelocity.current);
      steerVelocity.current *= 0.8;
    }

    const banking = Math.max(-0.25, Math.min(0.25, steerVelocity.current * 80));
    useCameraStore.getState().setHeadGaze(freeLookYaw.current, freeLookPitch.current, banking);

    // Double speed when Shift is held
    const isShiftRunning = keys.current['shift'];
    const speedMultiplier = isShiftRunning ? 1.7 : 1.0;
    const baseSpeed = 3.6 * delta * speedMultiplier;
    let forwardImpulse = 0;
    let sidewaysImpulse = 0;

    if (isMouseDown.current && mouseButton.current === 0) {
      forwardImpulse += 0.8;
    }

    if (keys.current['w'] || keys.current['arrowup']) forwardImpulse += 1;
    if (keys.current['s'] || keys.current['arrowdown']) forwardImpulse -= 1;
    if (keys.current['a'] || keys.current['arrowleft']) sidewaysImpulse -= 1;
    if (keys.current['d'] || keys.current['arrowright']) sidewaysImpulse += 1;

    forwardImpulse -= joystickVector.current.y;
    sidewaysImpulse += joystickVector.current.x;

    forwardImpulse += walkVelocity.current;
    walkVelocity.current *= 0.72;

    if (Math.abs(forwardImpulse) > 0.01 || Math.abs(sidewaysImpulse) > 0.01) {
      const sin = Math.sin(userRotation);
      const cos = Math.cos(userRotation);

      const dx = (sidewaysImpulse * cos - forwardImpulse * sin) * baseSpeed;
      const dz = (-sidewaysImpulse * sin - forwardImpulse * cos) * baseSpeed;

      let nextX = userPosition[0] + dx;
      let nextZ = userPosition[2] + dz;

      // Circle-vs-OrientedBox with smooth surface sliding
      if (userPosition[1] < 4.0) {
        const [slidX, slidZ] = resolveMovementWithSliding(userPosition[0], userPosition[2], nextX, nextZ, SCALE.PLAYER_RADIUS);
        nextX = slidX;
        nextZ = slidZ;
      } else {
        if (checkCollision(nextX, userPosition[2], userPosition[1])) nextX = userPosition[0];
        if (checkCollision(userPosition[0], nextZ, userPosition[1])) nextZ = userPosition[2];
      }

      // ========================================================
      // REAL-TIME DYNAMIC STAIR & ESCALATOR ELEVATION PHYSICS
      // ========================================================
      let nextY = userPosition[1];
      const inStairCorridor = nextX >= -3.8 && nextX <= 3.8;

      if (inStairCorridor && nextZ <= -1.4 && nextZ >= -8.6) {
        // Walking on a staircase / escalator slope (t: 0.0 at Z=-1.4, 1.0 at Z=-8.6)
        // Pick the flight (0, 1, or 2) whose ramp height is closest to current elevation
        // so both walking UP from Z=-1.4 and walking DOWN from Z=-8.6 work seamlessly!
        const t = Math.max(0, Math.min(1, (-1.4 - nextZ) / 7.2));
        let bestRampY = t * 6.0 + 1.6;
        let minDiff = Math.abs(userPosition[1] - bestRampY);
        for (let f = 1; f <= 2; f++) {
          const candidateY = f * 6.0 + t * 6.0 + 1.6;
          const diff = Math.abs(userPosition[1] - candidateY);
          if (diff < minDiff) {
            minDiff = diff;
            bestRampY = candidateY;
          }
        }
        nextY = THREE.MathUtils.lerp(userPosition[1], bestRampY, 0.45);
      } else {
        // Snap smoothly to nearest floor level (0..3)
        const nearestFloor = Math.min(3, Math.max(0, Math.round((userPosition[1] - 1.6) / 6.0)));
        const targetFloorY = nearestFloor * 6.0 + 1.6;
        nextY = THREE.MathUtils.lerp(userPosition[1], targetFloorY, 0.35);
      }

      setUserPosition([nextX, nextY, nextZ]);

      // Automatically sync floor state based on player's current elevation
      const calculatedFloor = Math.min(3, Math.max(0, Math.round((nextY - 1.6) / 6.0)));
      if (useFloorStore.getState().currentFloor !== calculatedFloor) {
        useFloorStore.getState().setCurrentFloor(calculatedFloor);
      }

      const speedMagnitude = Math.sqrt(dx * dx + dz * dz) / (baseSpeed || 1);
      const now = performance.now();
      if (now - lastRollSoundTime.current > 320) {
        soundFX.playTrolleyRoll(speedMagnitude);
        lastRollSoundTime.current = now;
      }

      liveSync.broadcastMove([nextX, nextY, nextZ], userRotation);
    }
  };

  return {
    updateMovement,
    setJoystickInput,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    cursorStyle,
    freeLookPitch,
    freeLookYaw
  };
}
