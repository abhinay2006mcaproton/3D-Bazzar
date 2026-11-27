import { create } from 'zustand';
import { MALL_FLOORS } from '../data/floors';
import type { FloorInfo } from '../data/floors';
import { useCameraStore } from './cameraStore';
import { soundFX } from '../utils/soundFX';

interface MallFloorState {
  currentFloor: number; // 0, 1, 2, 3
  targetFloor: number | null;
  isElevatorMoving: boolean;
  elevatorDoorsOpen: boolean;
  isEscalatorRiding: boolean;
  floors: FloorInfo[];

  setCurrentFloor: (floorNumber: number) => void;
  goToFloor: (floorNumber: number) => void;
  rideEscalator: (targetFloorNumber: number) => void;
  setElevatorMoving: (moving: boolean) => void;
  setElevatorDoorsOpen: (open: boolean) => void;
}

export const useFloorStore = create<MallFloorState>((set, get) => ({
  currentFloor: 0,
  targetFloor: null,
  isElevatorMoving: false,
  elevatorDoorsOpen: true,
  isEscalatorRiding: false,
  floors: MALL_FLOORS,

  setCurrentFloor: (floorNumber) => {
    const { currentFloor } = get();
    if (currentFloor !== floorNumber) {
      set({ currentFloor: floorNumber });
      soundFX.playCashRegister();
    }
  },

  // Interactive Escalator Incline Glide Transition
  rideEscalator: (targetFloorNumber) => {
    const { currentFloor, isEscalatorRiding } = get();
    if (isEscalatorRiding || currentFloor === targetFloorNumber) return;

    const targetFloorData = MALL_FLOORS.find((f) => f.floorNumber === targetFloorNumber);
    if (!targetFloorData) return;

    set({ isEscalatorRiding: true, targetFloor: targetFloorNumber });
    soundFX.playTrolleyRoll();

    const isGoingUp = targetFloorNumber > currentFloor;
    const escalatorX = isGoingUp ? 1.8 : 2.6; // Up escalator vs Down escalator
    const destZ = isGoingUp ? -9.2 : -0.8;
    const destY = targetFloorData.elevation + 1.6;

    // Smooth traversal along escalator incline
    useCameraStore.getState().setTargetNavigation(
      [escalatorX, destY, destZ],
      [escalatorX, destY, isGoingUp ? destZ - 4 : destZ + 4]
    );

    setTimeout(() => {
      set({
        currentFloor: targetFloorNumber,
        targetFloor: null,
        isEscalatorRiding: false
      });
      soundFX.playCashRegister();
    }, 2200);
  },

  // Glass Elevator Ride Transition
  goToFloor: (floorNumber) => {
    const { currentFloor, isElevatorMoving } = get();
    if (currentFloor === floorNumber || isElevatorMoving) return;

    const targetFloorData = MALL_FLOORS.find((f) => f.floorNumber === floorNumber);
    if (!targetFloorData) return;

    set({ targetFloor: floorNumber, isElevatorMoving: true, elevatorDoorsOpen: false });
    soundFX.playTreasure();

    const targetY = targetFloorData.elevation + 1.6;
    const currentCameraPos = useCameraStore.getState().userPosition;

    useCameraStore.getState().setTargetNavigation(
      [currentCameraPos[0], targetY, currentCameraPos[2]],
      [currentCameraPos[0], targetY, currentCameraPos[2] - 4]
    );

    setTimeout(() => {
      set({
        currentFloor: floorNumber,
        targetFloor: null,
        isElevatorMoving: false,
        elevatorDoorsOpen: true
      });
      soundFX.playCashRegister();
    }, 1800);
  },

  setElevatorMoving: (isElevatorMoving) => set({ isElevatorMoving }),
  setElevatorDoorsOpen: (elevatorDoorsOpen) => set({ elevatorDoorsOpen })
}));
