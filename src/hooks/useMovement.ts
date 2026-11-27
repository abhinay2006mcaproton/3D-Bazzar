import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useCameraStore } from '../store/cameraStore';
import { useFloorStore } from '../store/floorStore';
import { liveSync } from '../utils/liveSync';
import { soundFX } from '../utils/soundFX';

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

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      keys.current[e.key.toLowerCase()] = true;

      // Quick Key 'E' or 'Space' near escalator to ride up/down
      if (e.key.toLowerCase() === 'e' || e.code === 'Space') {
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
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const setJoystickInput = (x: number, y: number) => {
    joystickVector.current = { x, y };
  };

  const handlePointerMove = (clientX: number, clientY: number, innerWidth: number, innerHeight: number) => {
    const normX = clientX / innerWidth;
    const normY = clientY / innerHeight;
    const mouseFollow = useCameraStore.getState().mouseFollowEnabled;

    if (!isMouseDown.current) {
      if (normX < 0.28) {
        setCursorStyle('steer-left');
      } else if (normX > 0.72) {
        setCursorStyle('steer-right');
      } else {
        setCursorStyle('steer-forward');
      }

      // HIGHLY RESPONSIVE POINTER-DRIVE GAZE & BODY ORIENTATION:
      // Moving cursor to the right turns the head and body to the right!
      if (mouseFollow && mode !== 'rack_view') {
        const centerOffsetX = (normX - 0.5) * 2; // -1.0 (left) to +1.0 (right)
        const centerOffsetY = (normY - 0.5) * 2; // -1.0 (top) to +1.0 (bottom)

        // Head and gaze smoothly swivel to track mouse cursor
        freeLookYaw.current = -centerOffsetX * 0.95; // Up to ~55 degrees
        freeLookPitch.current = -centerOffsetY * 0.45;

        // Dynamic steering momentum: steers body smoothly in direction of mouse pointer
        if (Math.abs(centerOffsetX) > 0.15) {
          const sign = Math.sign(centerOffsetX);
          const intensity = Math.pow(Math.abs(centerOffsetX) - 0.15, 1.3);
          steerVelocity.current = -sign * intensity * 0.028;
        } else {
          steerVelocity.current = 0;
        }
      }
      return;
    }

    if (mode === 'rack_view') return;

    const deltaX = clientX - lastMousePos.current.x;
    const deltaY = clientY - lastMousePos.current.y;
    lastMousePos.current = { x: clientX, y: clientY };

    if (mouseButton.current === 2 || isRightClickHolding.current) {
      // Right-click free look
      freeLookYaw.current = Math.max(-1.3, Math.min(1.3, freeLookYaw.current - deltaX * 0.008));
      freeLookPitch.current = Math.max(-0.7, Math.min(0.7, freeLookPitch.current - deltaY * 0.006));
    } else if (mouseButton.current === 0) {
      // Left-click drag steering
      steerVelocity.current = -deltaX * 0.006;
      freeLookYaw.current = Math.max(-0.8, Math.min(0.8, freeLookYaw.current - deltaX * 0.004));
    }
  };

  const handlePointerDown = (clientX: number, clientY: number, button: number, innerWidth: number) => {
    if (mode === 'rack_view') return;

    isMouseDown.current = true;
    mouseButton.current = button;
    lastMousePos.current = { x: clientX, y: clientY };
    setCursorStyle('grab');

    if (button === 2) {
      isRightClickHolding.current = true;
      return;
    }

    const normX = clientX / innerWidth;
    if (normX < 0.3) {
      steerVelocity.current = 0.025;
    } else if (normX > 0.7) {
      steerVelocity.current = -0.025;
    }
  };

  const handlePointerUp = () => {
    isMouseDown.current = false;
    isRightClickHolding.current = false;
    setCursorStyle('default');
    freeLookYaw.current = 0;
    freeLookPitch.current = 0;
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

  // Movement Frame Tick
  const updateMovement = (delta: number, camera: THREE.Camera) => {
    if (targetPosition) {
      const currentPos = new THREE.Vector3(userPosition[0], userPosition[1], userPosition[2]);
      const targetPos = new THREE.Vector3(targetPosition[0], targetPosition[1], targetPosition[2]);

      currentPos.lerp(targetPos, 0.08);
      setUserPosition([currentPos.x, currentPos.y, currentPos.z]);

      if (targetLookAt) {
        const lookTarget = new THREE.Vector3(targetLookAt[0], targetLookAt[1], targetLookAt[2]);
        camera.lookAt(lookTarget);
      }

      if (currentPos.distanceTo(targetPos) < 0.15) {
        clearTargetNavigation();
      }
      return;
    }

    if (mode === 'rack_view') return;

    if (Math.abs(steerVelocity.current) > 0.00001) {
      setUserRotation(userRotation + steerVelocity.current);
      steerVelocity.current *= 0.8;
    }

    const banking = Math.max(-0.25, Math.min(0.25, steerVelocity.current * 80));
    useCameraStore.getState().setHeadGaze(freeLookYaw.current, freeLookPitch.current, banking);

    const baseSpeed = 3.6 * delta;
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
      const dz = (sidewaysImpulse * sin - forwardImpulse * cos) * baseSpeed;

      let nextX = userPosition[0] + dx;
      let nextZ = userPosition[2] + dz;

      if (checkCollision(nextX, userPosition[2], userPosition[1])) nextX = userPosition[0];
      if (checkCollision(userPosition[0], nextZ, userPosition[1])) nextZ = userPosition[2];

      // ========================================================
      // REAL-TIME DYNAMIC STAIR & ESCALATOR ELEVATION PHYSICS
      // ========================================================
      let nextY = userPosition[1];
      const inStairCorridor = nextX >= -3.8 && nextX <= 3.8;
      const floorIndex = Math.min(2, Math.max(0, Math.floor((userPosition[1] - 0.2) / 6.0)));
      const baseFloorY = floorIndex * 6.0;

      if (inStairCorridor) {
        if (nextZ <= -1.4 && nextZ >= -8.6) {
          // Walking on the staircase / escalator slope!
          // Ratio t: 0.0 at Z = -1.4, 1.0 at Z = -8.6
          const t = Math.max(0, Math.min(1, (-1.4 - nextZ) / 7.2));
          const stairY = baseFloorY + t * 6.0 + 1.6;
          nextY = THREE.MathUtils.lerp(userPosition[1], stairY, 0.45);
        } else if (nextZ < -8.6 && nextZ >= -10.6) {
          // Upper floor landing
          const landingY = (floorIndex + 1) * 6.0 + 1.6;
          nextY = THREE.MathUtils.lerp(userPosition[1], landingY, 0.45);
        } else if (nextZ > -1.4) {
          // Bottom concourse floor
          const groundY = baseFloorY + 1.6;
          nextY = THREE.MathUtils.lerp(userPosition[1], groundY, 0.3);
        }
      } else {
        // Normal floor surface outside stair bay
        const normalFloorIndex = Math.min(3, Math.max(0, Math.round((userPosition[1] - 1.6) / 6.0)));
        const targetFloorY = normalFloorIndex * 6.0 + 1.6;
        nextY = THREE.MathUtils.lerp(userPosition[1], targetFloorY, 0.25);
      }

      setUserPosition([nextX, nextY, nextZ]);

      // Automatically sync floor state based on player's current elevation
      const calculatedFloor = Math.min(3, Math.max(0, Math.round((nextY - 1.6) / 6.0)));
      if (useFloorStore.getState().currentFloor !== calculatedFloor) {
        useFloorStore.getState().setCurrentFloor(calculatedFloor);
      }

      const now = performance.now();
      if (now - lastRollSoundTime.current > 380) {
        soundFX.playTrolleyRoll();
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
