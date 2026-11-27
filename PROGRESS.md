# Bazaar 3D - Implementation Progress

This document tracks the current status of the realistic supermarket transformation across all 7 phases, verified deliverables, known gaps, required assets, and next steps.

---

## 1. Phases Fully Done and Verified

### Phase 0 — Product Packaging Artworks, Materials & Store Lighting
- **Status**: **Fully Done & Verified** (Commit: `5da7c38`)
- **Deliverables**:
  - **`src/utils/productImages.ts`**: Resolved XML parsing failures across 42 products by introducing an XML escaping helper (`esc()`), global bare-ampersand sanitizer in `getProductImageUrl()`, and explicit pixel dimensions (`width="600" height="760"`) to resolve Firefox SVG-to-canvas rendering failures.
  - **`src/utils/textureGenerator.ts`**: Resized canvas to 512x648 (matching the 300x380 SVG aspect ratio), configured `texture.colorSpace = THREE.SRGBColorSpace` and `texture.anisotropy = 8`, added rich branded packaging fallback placeholders and `img.onerror` handlers.
  - **`src/components/Scene/ProductMesh.tsx`**: Replaced per-mesh geometry instantiations with shared geometries and cached materials. Bottles structured with cylindrical body + curved front-only label + neck/cap. Pouches and boxes textured strictly on the `+Z` face with brand colors on side faces.
  - **`src/components/Scene/StoreScene.tsx`**: Added procedural drei `<Environment resolution={256}>` with 4 `<Lightformer>` elements (zero external HDRI download requirement). Reduced ambient light (0.5 day, 0.3 night, 0.65 festive) to balance contrast.
  - **`src/components/Scene/RackComponent.tsx`**: Lightened upright frames (`#cbd5e1`, metalness 0.25) and shelf boards (`metalness 0.15`), eliminating black unlit metallic surfaces.
- **Verification Evidence**:
  - Labels face forward without inversion; bottle labels centered on front; back-side shelf items face rear aisle.
  - Browser inspection screenshots captured: Aisle overview, Shelf Inspection Mode (`RackOverlay`), Shopper view.
  - Lint and build: 0 warnings, 0 errors.

---

### Phase 1 — Realistic Shopper with Trolley & First-Person Default View
- **Status**: **Fully Done & Verified** (Commit: `fdcb0fe`)
- **Deliverables**:
  - **`public/models/shopper.glb`**: Rigged humanoid 3D character (16 bones, 103 KB) with 5 authored skeletal animations (`idle`, `walk`, `push_trolley`, `reach_shelf`, `pick_up`).
  - **`src/store/cameraStore.ts`**: Set `perspective: 'first_person'` as the default view on store entry.
  - **`src/components/Scene/HumanShopperWithTrolley.tsx`**:
    - **First-Person View**: Realistic visible forearms and hands resting on/gripping the red trolley handlebar directly in front of the camera, responding to steering gaze.
    - **Third-Person View**: Full rigged humanoid GLB character pushing the chrome wire trolley, driven by `useGLTF` + `SkeletonUtils.clone` + `useAnimations` state machine cross-fading between `idle`, `push_trolley` walk, and reach.
    - **Head & Torso Dynamics**: Head swivels (`lookYawDelta`, `lookPitchDelta`) and torso banks (`turnBanking`) smoothly tracking mouse movement.
    - **Visible Trolley Items**: Chrome wire basket renders stacked grocery products dynamically matching `useCartStore.items`.
    - **Item Addition / Reaching**: Picking reach animation triggers when items are added to the cart.
  - **`src/components/Scene/PartnerAvatarMesh.tsx`**: Companion shopper updated to rigged humanoid avatar with partner jacket color tinting.
  - **`CREDITS.md`**: Documented model origin (procedurally authored in code, MIT licensed, commercial/redistribution permitted).
- **Verification Evidence**:
  - Browser screenshots captured: First-person view pushing trolley with visible hands, shelf inspection add-to-cart, third-person avatar view.
  - Lint and build: 0 warnings, 0 errors.

---

### Phase 2 — Realistic NPC Shoppers (Crowd)
- **Status**: **Fully Done** (Commit: `0ac5a7f`)
- **Deliverables**:
  - **4 Distinct Humanoid Models** generated in `public/models/`:
    - `shopper_f1.glb` (Female 1: 1.64m, Kurti / Tunic style)
    - `shopper_f2.glb` (Female 2: 1.62m, Salwar / Traditional style)
    - `shopper_m1.glb` (Male 1: 1.76m, Polo / Jeans style)
    - `shopper_m2.glb` (Male 2: 1.74m, Kurta / Casual style)
  - **`src/components/Scene/CrowdShoppers.tsx`**:
    - Models cloned via `SkeletonUtils.clone` and clothed in distinct colors and skin tones.
    - Autonomous 4-phase shopping cycle: walking down aisle waypoints with trolleys or baskets, turning to face shelf, reaching out to pick grocery items, placing items in trolley/basket, and continuing along aisle waypoints avoiding racks.
    - Preserved 3D floating status badges ("Priya - Inspecting Fresh Produce", "Rahul - Picking Chai Snacks", etc.).
  - **`CREDITS.md`**: Updated with all 4 model specifications and provenance.
- **Verification Evidence**:
  - Code compiled and verified: `npm run lint` (0 warnings), `npm run build` (0 errors).

---

## 2. Phases Partly Done & Exactly What Remains

### Phase 3 — Real Products & Realistic Packaging Shapes
- **Status**: **Not Started** (Planned next)
- **What Remains**:
  1. **Schema Extension**: Add `ean` (barcode), `image` (path under `public/products/`), `shape` (`"bottle"` | `"pouch"` | `"box"` | `"jar"` | `"can"` | `"carton"`), and real `dimensions` `{w, h, d}` in cm to `src/types/store.ts` and `src/data/products.json`.
  2. **Replace Heuristics**: Remove category string matching (`isBottle`, `isPouch`) in `ProductMesh.tsx` and drive meshes strictly from `product.shape`.
  3. **New 3D Shapes in `ProductMesh.tsx`**:
     - Glass/plastic jars with lid and wrap-around label (e.g. jams, pickles).
     - Metal/beverage cans (e.g. ghee tins, sodas).
     - Tetra-Pak cartons (e.g. milk, fruit juices).
     - Dimension scaling: 5 kg atta pouch scales larger than a 100 g spice box based on `dimensions`.
  4. **Texture Loading Order**: Load real photography (`public/products/<id>.webp`) first, falling back to procedural SVG.
  5. **Fetch Script**: Create `scripts/fetch-product-images.ts` to query Open Food Facts by EAN/name and download WebP packshots with licensing records.
  6. **Performance**: Implement instancing / batching for shelf items and 3D interactive rotation in `ProductDetailModal`.

### Phase 4 — Environment Realism
- **Status**: **Partially Done** (Procedural `<Environment>` and `<Lightformer>` lighting implemented in Phase 0)
- **What Remains**:
  1. **Floor**: Glossy tile material with roughness map, subtle reflections, and contact shadows under gondolas.
  2. **Ceiling**: Modular LED troffer light panels that cast pools of light on aisles.
  3. **Fixtures**: Realistic shelf-edge price tags (name + price), chilled glass-door freezers in Dairy/Frozen, produce display crates in Fruits & Vegetables, billing checkout bays with trolley park.
  4. **Post-Processing**: Subtle SSAO/N8AO, light bloom, and vignette via `@react-three/postprocessing` with Low/High UI quality toggle.

### Phase 5 — Sound and UI Polish
- **Status**: **Partially Done** (Basic sound FX in `soundFX.ts`)
- **What Remains**:
  1. **Audio**: Ambient supermarket background murmur, trolley wheel rumble that scales with walking velocity, billing barcode scanner beeps, and periodic PA announcements (`storePA.ts`).
  2. **HUD**: Softer, less neon supermarket HUD, one-key toggle to hide all UI (immersive mode), cursor-hover 3D shelf price tag tooltip.
  3. **Signage**: Clear overhead aisle signs so they never clip into top-tier shelf products.

### Phase 6 — Performance and Clean-Up
- **Status**: **Partially Done** (Shared geometries, 0 lint warnings)
- **What Remains**:
  1. Profile draw calls and triangle counts (`renderer.info`).
  2. LOD for distant product racks and lazy-loading upper-floor showrooms.
  3. Remove unused template assets (`react.svg`, `vite.svg`).
  4. Update `README.md` with operational guide, asset licences, and quality settings.

---

## 3. Known Bugs & Things Not Yet Verified

1. **Phase 2 Subagent Visual Interruption**: During the Phase 2 browser verification run, the user pressed "Stop" in the browser panel, which stopped subagent `2cede21c-54f6-4e92-9e43-a16d9d6b1859`. The code compiles and builds cleanly with 0 errors/warnings, but screenshot capture of NPC shoppers in action was paused.
2. **Sandbox Network Isolation**: The sandbox environment blocks outgoing HTTP requests. Running scripts that fetch external assets (like Open Food Facts in Phase 3) requires either running outside sandbox (`BypassSandbox: true`) or staging images locally.
3. **Bundle Chunk Size**: Vite reports `index-*.js` is ~1.58 MB minified. This is standard for Three.js + Drei + Framer Motion in a single chunk, but can be split into dynamic chunks in Phase 6.

---

## 4. Assets User Still Needs to Supply

1. **Brand Packshots (Optional)**: If you prefer specific real-world photographic packshots rather than Open Food Facts or procedural packaging SVGs, provide `.webp` or `.png` images in `public/products/`.
2. **External 3D Character Models (Optional)**: If you prefer artist-modeled 3D characters (e.g. from Mixamo, Quaternius, or Sketchfab) over the procedurally generated rigged models, provide `.glb` files to replace `public/models/shopper.glb`.
3. **Brand Permissions**: Note that while procedural packaging and CC0 assets are safe for development, using real brand names and packshots in a public production commercial deployment requires brand permission.

---

## 5. The Next Step

When resuming, begin with **Phase 3 (Real Products)**:
1. Update `src/types/store.ts` and `src/data/products.json` with `ean`, `image`, `shape`, and `dimensions`.
2. Update `ProductMesh.tsx` to handle jars, cans, cartons, and physical dimensions scaling.
3. Add `scripts/fetch-product-images.ts` for Open Food Facts image retrieval.
4. Run `npm run lint` and `npm run build`, verify in browser, capture screenshots, and commit Phase 3.
