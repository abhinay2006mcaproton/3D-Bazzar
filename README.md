# Bazaar 3D (Mega Mart & Indian Supermarket)

An interactive, photorealistic 3D supermarket and multi-story mega mart shopping web application built with **React 19**, **Three.js (0.187)**, **@react-three/fiber 9**, and **@react-three/drei 10**.

Experience supermarket shopping from a realistic first-person or third-person perspective with authentic Indian grocery brands, rich physical packaging (bottles, jars, pouches, cartons, cans, boxes), smooth trolley navigation, autonomous crowd shoppers, voice search, escalators, and post-processing lighting.

---

## Key Features

1. **Realistic 3D Indian Supermarket Products**:
   - 60 authentic Indian grocery items across 6 departments (Staples, Spices & Oils, Dairy, Snacks, Beverages, Personal Care).
   - Real product dimensions scaled proportionally (e.g. 5 kg Atta pouches vs 100 g spice boxes).
   - Varied packaging geometries: contoured glass/plastic bottles, pouches with crimp seals, glass jars with threaded lids, cans with dual rims, tetra-pak cartons with spouts, and rigid boxes.
   - Dual texture pipeline: Loads photography (`public/products/<id>.webp`) with high-resolution SVG fallback.
   - Interactive 360° packshot inspection modal with EAN-13 barcodes and nutritional facts.

2. **First-Person & Third-Person Shopping Experience**:
   - **First-Person View (Default)**: Hands and forearms visibly rest on the red trolley handlebar directly in front of the camera, turning as you steer.
   - **Third-Person Avatar**: Rigged humanoid shopper model (`shopper.glb`) pushing a chrome wire shopping trolley with stacked grocery products.
   - **Natural Gaze & Banking**: Head swivels and torso banks dynamically to track mouse pointer movement.
   - **Dynamic Trolley Audio**: Pitch and volume of trolley wheel roll rumble modulate with walking speed. Barcode scanner sounds beep on picking items.

3. **Multi-Storey Mega Mart Architecture**:
   - **Ground Floor**: Full grocery supermarket with 9 departmental aisles, chilled reach-in glass freezers, produce timber bins, express billing checkout counters, and trolley bays.
   - **Upper Floors**: Departmental showrooms for Fashion & Apparel (Floor 1), Kids & Living (Floor 2), and Electronics & Tech (Floor 3).
   - **Realistic Navigation**: Working escalators, central grand stairs with dynamic elevation physics, and glass elevator.

4. **Crowd & Social Features**:
   - 4 autonomous crowd shoppers with distinct ethnic and casual attire styles, strolling aisles, inspecting shelves, and picking items.
   - Real-time multiplayer partner sync and reaction bar.
   - Treasure hunt mystery boxes hidden around the aisles.

5. **Audio & Ambiance**:
   - Procedural Web Audio synthesizer (0 external audio files required, instant load).
   - Supermarket public address system with two-tone chime and Indian English voice announcements.
   - Gentle supermarket background tone and billing cash register chimes.

6. **Controls & Immersive Mode**:
   - **WASD / Arrow Keys**: Walk forward, backward, strafe.
   - **Mouse Drag / Move**: Look around and steer avatar smoothly.
   - **'H' Key**: Toggle Immersive Mode (hides all HUD overlays for clean visual experience).
   - **2x Click**: Walk directly to any clicked floor point.
   - **Scroll Wheel**: Adjust FOV / Zoom.

---

## Getting Started

### Prerequisites
- Node.js 18+ or Node.js 20+
- npm or pnpm

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
```

### Production Build & Lint
```bash
npm run lint
npm run build
```

---

## Quality & Performance Settings

Bazaar 3D targets **60 FPS** on mid-range laptops and mobile devices:
- **Quality Toggle**: Available via the top navigation bar (`High` / `Low`).
  - **High Quality**: Soft floor reflections (`MeshReflectorMaterial`), subtle post-processing bloom, and vignette.
  - **Low Quality (Default on Mobile)**: Non-reflective matte tile and direct rendering without post-processing passes.
- **Level of Detail (LOD)**: Distant product racks (>24m) skip inner mesh rendering to conserve draw calls and vertex count.
- **Lazy Rendering**: Upper-floor showrooms are only rendered when within line-of-sight or visiting upper levels.
- **Shared Geometries**: Products share cached geometries and materials across all shelves to minimize GPU memory pressure.

---

## Asset Provenance & Credits

All assets used in Bazaar 3D comply with open licensing:
- **3D Humanoid Models (`public/models/`)**: Rigged character models (`shopper.glb`, `shopper_f1.glb`, `shopper_f2.glb`, `shopper_m1.glb`, `shopper_m2.glb`) and animation clips are procedurally generated in code via Three.js (MIT License). See [CREDITS.md](file:///d:/Projects/3D%20Websites/OnlineMart/CREDITS.md) for detailed bone hierarchy and animation facts.
- **Product Packaging & Barcodes**: Procedural vector artworks generated in code. Open Food Facts attribution details recorded in [ATTRIBUTION.md](file:///d:/Projects/3D%20Websites/OnlineMart/public/products/ATTRIBUTION.md).
- **Audio**: Synthesized at runtime via browser Web Audio API (zero external copyrighted MP3/WAV dependencies).

> [!NOTE]
> Brand names and packaging artworks depicted represent real Indian retail products for demonstration and educational purposes. Production public commercial deployment requires explicit licensing permission from respective trademark holders.
