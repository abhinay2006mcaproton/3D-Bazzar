import { create } from 'zustand';
import type { Rack } from '../types/store';

export type CameraMode = 'walk' | 'rack_view';

interface CameraState {
  mode: CameraMode;
  userPosition: [number, number, number]; // [x, y, z]
  userRotation: number; // yaw in radians
  selectedRack: Rack | null;
  targetPosition: [number, number, number] | null;
  targetLookAt: [number, number, number] | null;
  viewingShelfIndex: number;
  viewMode: '3d' | 'classic'; // toggle for 2D classic grid vs 3D store
  highlightedProductId: string | null;
  lookYawDelta: number; // Head gaze yaw offset from mouse
  lookPitchDelta: number; // Head gaze pitch offset from mouse
  turnBanking: number; // Torso banking angle when steering left/right
  mouseFollowEnabled: boolean; // True: Avatar automatically steers towards mouse pointer
  perspective: 'first_person' | 'third_person'; // 1st Person direct immersion vs 3rd Person avatar
  hideHUD: boolean; // Immersive retail shopping view (one-key toggle 'H')

  setMode: (mode: CameraMode) => void;
  setUserPosition: (pos: [number, number, number]) => void;
  setUserRotation: (yaw: number) => void;
  setHeadGaze: (yawDelta: number, pitchDelta: number, turnBanking: number) => void;
  toggleMouseFollow: () => void;
  togglePerspective: () => void;
  toggleHideHUD: () => void;
  selectRack: (rack: Rack | null, shelfIndex?: number) => void;
  setTargetNavigation: (pos: [number, number, number], lookAt?: [number, number, number]) => void;
  clearTargetNavigation: () => void;
  setViewingShelfIndex: (idx: number) => void;
  toggleViewMode: () => void;
  setHighlightedProductId: (id: string | null) => void;
}

export const useCameraStore = create<CameraState>((set) => ({
  mode: 'walk',
  userPosition: [0, 1.6, 18.0], // Starting outdoors on the sidewalk
  userRotation: 0, // 0 = facing inward into the mall towards -Z
  selectedRack: null,
  targetPosition: null,
  targetLookAt: null,
  viewingShelfIndex: 0,
  viewMode: '3d',
  highlightedProductId: null,
  lookYawDelta: 0,
  lookPitchDelta: 0,
  turnBanking: 0,
  mouseFollowEnabled: true, // Default to intuitive mouse pointer following
  perspective: 'first_person', // Default to 1st Person view with hands on trolley handle
  hideHUD: false,

  setMode: (mode) => set({ mode }),
  setUserPosition: (userPosition) => set({ userPosition }),
  setUserRotation: (userRotation) => set({ userRotation }),
  setHeadGaze: (lookYawDelta, lookPitchDelta, turnBanking) => set({ lookYawDelta, lookPitchDelta, turnBanking }),
  toggleMouseFollow: () => set((state) => ({ mouseFollowEnabled: !state.mouseFollowEnabled })),
  togglePerspective: () => set((state) => ({ perspective: state.perspective === 'third_person' ? 'first_person' : 'third_person' })),
  toggleHideHUD: () => set((state) => ({ hideHUD: !state.hideHUD })),

  selectRack: (rack, shelfIndex = 0) => {
    if (!rack) {
      set({
        selectedRack: null,
        mode: 'walk',
        targetPosition: null,
        targetLookAt: null
      });
      return;
    }

    // Compute viewing position right in front of rack
    const [rx, , rz] = rack.position;
    // For horizontal racks, face Z; for vertical racks, face X
    const offsetDistance = 2.2;
    let targetX = rx;
    let targetZ = rz;

    if (Math.abs(rack.rotation) > 0.1) {
      targetZ = rz + offsetDistance;
    } else {
      targetZ = rz + (rz > 0 ? 2.0 : -2.0);
    }

    set({
      selectedRack: rack,
      mode: 'rack_view',
      viewingShelfIndex: shelfIndex,
      targetPosition: [targetX, 1.7, targetZ],
      targetLookAt: [rx, 1.5, rz]
    });
  },

  setTargetNavigation: (pos, lookAt) => {
    set({
      targetPosition: pos,
      targetLookAt: lookAt || [pos[0], pos[1], pos[2] - 2],
      mode: 'walk'
    });
  },

  clearTargetNavigation: () => set({ targetPosition: null, targetLookAt: null }),
  setViewingShelfIndex: (viewingShelfIndex) => set({ viewingShelfIndex }),
  toggleViewMode: () => set((state) => ({ viewMode: state.viewMode === '3d' ? 'classic' : '3d' })),
  setHighlightedProductId: (highlightedProductId) => set({ highlightedProductId })
}));
