import { create } from 'zustand';

export interface PerfMetrics {
  fps: number;
  frameTimeMs: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  meshCount: number;
  gpuRenderer: string;
}

export interface PerfDebugToggles {
  reflectiveFloor: boolean;
  postProcessing: boolean;
  shadows: boolean;
  npcs: boolean;
  priceTags: boolean;
  hoverRaycast: boolean;
  environment: boolean;
}

interface PerfState {
  metrics: PerfMetrics;
  toggles: PerfDebugToggles;
  sceneCallsOverride: number | null;
  sceneTrianglesOverride: number | null;
  setMetrics: (m: PerfMetrics) => void;
  setSceneRenderStats: (calls: number | null, triangles: number | null) => void;
  setToggle: (key: keyof PerfDebugToggles, value: boolean) => void;
}

export const usePerfStore = create<PerfState>((set) => ({
  metrics: {
    fps: 0,
    frameTimeMs: 0,
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    meshCount: 0,
    gpuRenderer: 'Detecting...',
  },
  toggles: {
    reflectiveFloor: true,
    postProcessing: true,
    shadows: true,
    npcs: true,
    priceTags: true,
    hoverRaycast: true,
    environment: true,
  },
  sceneCallsOverride: null,
  sceneTrianglesOverride: null,

  setMetrics: (metrics) => set({ metrics }),
  setSceneRenderStats: (sceneCallsOverride, sceneTrianglesOverride) =>
    set({ sceneCallsOverride, sceneTrianglesOverride }),
  setToggle: (key, value) =>
    set((state) => ({
      toggles: { ...state.toggles, [key]: value },
    })),
}));
