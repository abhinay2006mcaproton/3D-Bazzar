# Bazaar 3D — Performance Report (`PERF_REPORT.md`)

**GPU Measured**: `ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)`  
**Browser Tested**: Chromium WebView (`127.0.0.1:5173`). *(Firefox is installed locally at `C:\Program Files\Mozilla Firefox\firefox.exe`, but automated Firefox driving was not available without Playwright; please verify Firefox locally with `npm run dev`.)*

---

## 1. Before vs. After Comparison

### Baseline ("BEFORE" — `Quality: High`, Uninstanced Meshes + Per-Tag `<Text>`)

| View / State | FPS | Frame Time (ms) | Draw Calls | Triangles | Scene Meshes | Geometries | Textures |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Entrance (Initial settle, High)** | 1–2 fps | 574.4 – 939.8 ms | 26,882 – 34,735 | 368,274 – 435,790 | 18,073 | 15,267 – 16,494 | 151 |
| **Entrance (Settled idle, High)** | 1–2 fps | 609.4 – 694.7 ms | 7,794 – 7,798 | 113,456 – 113,576 | 18,073 | 16,494 | 151 |
| **Middle of Aisle (Standing / Walking)** | *Blocked* | — | — | — | — | — | — |

> **Why Aisle / Per-Toggle Baseline Was Blocked**: At 1–2 fps (`609–940 ms/frame`) with **18,073 scene meshes** and **7,794–34,735 draw calls**, the main thread was saturated by WebGL draw call submission and React re-renders, causing browser input dispatch to time out (`SUBFRAME_TREE_UNAVAILABLE`).

### Optimized ("AFTER" — InstancedMesh + Texture Atlases + Single Raycast + Quality Tiers)

| View / State | Quality | FPS | Frame Time (ms) | Draw Calls | Triangles | Scene Meshes | Geometries | Textures |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Entrance (Standing still)** | **Medium** (Default) | **25–35 fps** | **28.9–43.3 ms** | **213** | **314,006** | **1,245** | **1,092–1,102** | **65** |
| **Middle of Aisle (Walking `W`)** | **Medium** | **29–32 fps** | **31.0–34.3 ms** | **213** | **314,006** | **1,250** | **1,104** | **65** |
| **Middle of Aisle (Standing still)** | **Medium** | **30–33 fps** | **30.7–34.4 ms** | **213** | **314,006** | **1,250** | **1,108** | **67** |
| **Middle of Aisle (Standing still)** | **Low** | **31–32 fps** | **31.4–32.2 ms** | **213** | **314,006** | **1,250** | **1,104** | **65** |
| **Middle of Aisle (Standing still)** | **High** | **18–25 fps** | **39.5–56.8 ms** | **213–215** | **314,006–314,102** | **1,250** | **1,110** | **88** |

### Key Gains Summary
- **FPS (Entrance)**: **1–2 fps $\rightarrow$ 25–35 fps** (**~17× speedup**)
- **Frame Time**: **609–940 ms $\rightarrow$ 28.9–34.4 ms** (**~95% reduction**)
- **Draw Calls**: **7,794–34,735 $\rightarrow$ 213** (**97–99% reduction**, well below the `< 300` target)
- **Scene Meshes**: **18,073 $\rightarrow$ 1,245–1,250** (**93% reduction**)
- **Geometries**: **16,494 $\rightarrow$ 1,092–1,110** (**93% reduction**)
- **Triangles**: **~314k** (well below the `< 1.5M` target)

---

## 2. Root Causes Identified & Optimizations Applied

1. **InstancedMesh + Texture Atlas for All Shelf Products (`src/utils/productAtlas.ts`, `src/components/Scene/InstancedShelfProducts.tsx`, `src/utils/shelfSlotIndex.ts`)**:
   - Replaced **2,240+ individual `<ProductMesh>`** React components (which generated ~14,000+ meshes and ~15,000+ inline geometries) with **10 `InstancedMesh` batches** grouped by shape (`box`/`pouch`/`carton`, `bottle`, `jar`, `can`) and a single `2048×2048` 8×8 **Product Artwork Atlas** (`aUvRect` vertex attribute shader patch).
2. **Instanced Shelf-Edge Price Tags (`productAtlas.ts`, `InstancedShelfProducts.tsx`)**:
   - Replaced **2,240+ troika `<Text>`** instances and white background planes with **1 `InstancedMesh`** sampling a `1024×512` 8×8 **Price Tag Atlas**.
3. **Single-Raycast Rack-First Picking (`src/components/Scene/InteractionRaycaster.tsx`)**:
   - Removed all per-product `onClick` / `onPointerOver` / `onPointerOut` React handlers.
   - Now performs at most **1 raycast per frame** (and in Drag mode, **skips raycasting when the pointer has not moved**), testing ~22 rack AABBs first and then checking only the slots inside hit racks. Uses 1 shared wireframe highlight and 1 floating `<Text>` price tag.
4. **Eliminated Per-Frame Zustand Re-renders (`StoreScene.tsx`, `HumanShopperWithTrolley.tsx`, `RackComponent.tsx`, `AutomaticSlidingDoors.tsx`)**:
   - Removed whole-store `useCameraStore()` and `userPosition` subscriptions from 3D scene components; components now read `useCameraStore.getState()` inside `useFrame` with module-level reusable `THREE.Vector3` instances (zero per-frame allocations).
5. **Quality Tiers + DPR Cap + Auto-Downgrade (`themeStore.ts`, `PerfMonitor.tsx`, `FloorAndWalls.tsx`, `App.tsx`)**:
   - Defaulted Desktop to **`Quality: Medium`** (`dpr={1}`, glossy tile without `MeshReflectorMaterial` double-pass, no post-processing, no real-time shadow pass) and Mobile to **`Quality: Low`**.
   - `Quality: High` uses `dpr={[1, 1.5]}`, `MeshReflectorMaterial` at `256px` resolution, `EffectComposer` bloom/vignette (only mounted on High), and shadows.
   - `PerfMonitor` auto-downgrades one quality tier if FPS stays `< 30` for ~3 seconds.
6. **Upper Floor Lazy-Loading & Memory Disposal**:
   - `<UpperFloorsShowrooms />` only mounts when `currentFloor > 0`.
   - `InstancedShelfProducts` disposes all geometries, materials, and canvas atlases on unmount.

---

## 3. Step 3 — NPC Check (`CrowdShoppers.tsx`)
- **What `CrowdShoppers.tsx` renders**: It loads and clones rigged GLTF humanoid models (`shopper_f1.glb`, `shopper_f2.glb`, `shopper_m1.glb`, `shopper_m2.glb`) via `useGLTF` + `SkeletonUtils.clone` + `useAnimations` (not primitive block/stick code; the GLB meshes themselves were procedurally authored from skinned cylinders and spheres in `scripts/generate-shopper-model.cjs`).
- **Optimizations applied**: Filtered to the active floor, capped at **6 visible NPCs**, throttled updates to **20 Hz**, and paused animation mixers (`mixerRef.current.timeScale = 0`) for NPCs beyond 15 m or on other floors.
