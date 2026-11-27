# 3D Assets & Model Provenance

## Shopper Avatar & NPC Characters (`public/models/`)

### 1. Model Origin & Creation Method
- **Source**: Procedurally authored and generated directly in code within this repository using Node.js and Three.js (`scripts/generate-shopper-model.cjs`).
- **External Download**: **None**. These models were **not downloaded** from Mixamo, Sketchfab, Quaternius, or any third-party repository. They were generated locally in the workspace.
- **Generator Script**: [scripts/generate-shopper-model.cjs](file:///d:/Projects/3D%20Websites/OnlineMart/scripts/generate-shopper-model.cjs)
- **Exported Files**:
  - `public/models/shopper.glb` (Player Character)
  - `public/models/shopper_f1.glb` (NPC Female Shopper 1 - Kurti / Tunic style)
  - `public/models/shopper_f2.glb` (NPC Female Shopper 2 - Salwar style)
  - `public/models/shopper_m1.glb` (NPC Male Shopper 1 - Polo / Jeans style)
  - `public/models/shopper_m2.glb` (NPC Male Shopper 2 - Kurta / Casual style)

### 2. Rigging Hierarchy
- **Skeleton Structure**: 16 bones (`Hips`, `Spine`, `Chest`, `Neck`, `Head`, `LeftArm`, `LeftForeArm`, `LeftHand`, `RightArm`, `RightForeArm`, `RightHand`, `LeftLeg`, `LeftShin`, `LeftFoot`, `RightLeg`, `RightShin`, `RightFoot`).
- **Meshes**: Skinned meshes with normalized vertex skin indices and weights bound to the skeleton.

### 3. Animation Clips
All animation clips were authored in code using `THREE.QuaternionKeyframeTrack` and trigonometric rotational curves in `scripts/generate-shopper-model.cjs`. None were imported or renamed from external animation packs:
- `idle` (Duration: 2.4s): Idle breathing chest/spine expansion and gentle arm sway.
- `walk` (Duration: 1.4s): Alternating leg/shin stride cycle and counter-balancing arm swing.
- `push_trolley` (Duration: 1.4s): Walking leg cycle while forearms remain at handlebar height (~0.95m).
- `reach_shelf` (Duration: 1.2s): Right arm extension to shelf height (~1.35m) with forward torso tilt.
- `pick_up` (Duration: 1.0s): Right arm motion lowering product toward trolley basket and returning.

### 4. Licensing & Commercial Redistribution
- **Licence**: Project-authored code and assets under the project's repository licence (**MIT Licence**).
- **Commercial Use & Redistribution**: **Yes, permitted**. Because the models and animations were synthesized entirely in code within this repository with no third-party 3D geometry or animation data ingested, there are no third-party copyright restrictions, royalties, or redistribution constraints on the `.glb` files. They are safe for commercial use and client project redistribution.
- **Drop-in Support**: The application loader in `HumanShopperWithTrolley.tsx` and `CrowdShoppers.tsx` uses standard GLTF 2.0 / `useGLTF` conventions. If you wish to replace any model with an artist-modeled GLB in the future (e.g. from Mixamo, Sketchfab, or Quaternius), simply replace the `.glb` files in `public/models/` and record the external author and licence details here.

## Packaging & Product Artwork
- **Origin**: Procedural SVG vectors generated in code in [src/utils/productImages.ts](file:///d:/Projects/3D%20Websites/OnlineMart/src/utils/productImages.ts). Zero external image downloads or external network assets.
- **Brand Names & Packshot Note**: Brand names (Aashirvaad, Fortune, Tata, Maggi, Parle-G, Amul, Haldiram's, Britannia, etc.) are used for realistic shopping demonstration purposes. For an actual production public launch, permission or product asset licensing from the respective brand owners is required.
