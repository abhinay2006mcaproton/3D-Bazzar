import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SHELF_INDEX, type ShelfProductSlot } from '../../utils/shelfSlotIndex';
import {
  createAtlasStandardMaterial,
  disposeProductAtlases,
  getAtlasUvRect,
  getPriceTagAtlas,
  getProductArtworkAtlas,
} from '../../utils/productAtlas';
import { usePerfStore } from '../../store/perfStore';

function attachUvRectAttribute(geo: THREE.BufferGeometry, slots: { atlasIndex: number }[]) {
  const uvArray = new Float32Array(slots.length * 4);
  for (let i = 0; i < slots.length; i++) {
    const [u, v, su, sv] = getAtlasUvRect(slots[i].atlasIndex);
    uvArray[i * 4] = u;
    uvArray[i * 4 + 1] = v;
    uvArray[i * 4 + 2] = su;
    uvArray[i * 4 + 3] = sv;
  }
  geo.setAttribute('aUvRect', new THREE.InstancedBufferAttribute(uvArray, 4));
}

function populateBoxGroup(
  bodyMesh: THREE.InstancedMesh,
  labelMesh: THREE.InstancedMesh,
  slots: ShelfProductSlot[]
) {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const h = s.product.shape === 'pouch' ? s.dimH * 0.96 : s.dimH;

    // Body
    dummy.position.set(s.worldX, s.worldY + h * 0.5, s.worldZ);
    dummy.rotation.set(0, s.rotationY, 0);
    dummy.scale.set(s.dimW, h, s.dimD);
    dummy.updateMatrix();
    bodyMesh.setMatrixAt(i, dummy.matrix);
    color.set(s.product.imageColor || '#334155');
    bodyMesh.setColorAt(i, color);

    // Front artwork label slightly in front of +Z face
    const sin = Math.sin(s.rotationY);
    const cos = Math.cos(s.rotationY);
    const zOff = s.dimD * 0.506;
    dummy.position.set(s.worldX + zOff * sin, s.worldY + h * 0.5, s.worldZ + zOff * cos);
    dummy.rotation.set(0, s.rotationY, 0);
    dummy.scale.set(s.dimW * 0.96, h * 0.96, 1);
    dummy.updateMatrix();
    labelMesh.setMatrixAt(i, dummy.matrix);
  }
  bodyMesh.instanceMatrix.needsUpdate = true;
  if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
  labelMesh.instanceMatrix.needsUpdate = true;
}

function populateCylinderGroup(
  bodyMesh: THREE.InstancedMesh,
  labelMesh: THREE.InstancedMesh,
  capMesh: THREE.InstancedMesh | null,
  slots: ShelfProductSlot[],
  bodyHeightRatio: number,
  capHeightRatio: number | null
) {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];

    // Body
    dummy.position.set(s.worldX, s.worldY + s.dimH * (bodyHeightRatio * 0.5), s.worldZ);
    dummy.rotation.set(0, s.rotationY, 0);
    dummy.scale.set(s.dimW, s.dimH, s.dimW);
    dummy.updateMatrix();
    bodyMesh.setMatrixAt(i, dummy.matrix);
    if (bodyMesh.instanceColor !== undefined) {
      color.set(s.product.imageColor || '#f59e0b');
      bodyMesh.setColorAt(i, color);
    }

    // Label
    dummy.position.set(s.worldX, s.worldY + s.dimH * (bodyHeightRatio * 0.5), s.worldZ);
    dummy.rotation.set(0, s.rotationY, 0);
    dummy.scale.set(s.dimW, s.dimH, s.dimW);
    dummy.updateMatrix();
    labelMesh.setMatrixAt(i, dummy.matrix);

    // Cap / Lid
    if (capMesh && capHeightRatio !== null) {
      dummy.position.set(s.worldX, s.worldY + s.dimH * capHeightRatio, s.worldZ);
      dummy.rotation.set(0, s.rotationY, 0);
      dummy.scale.set(s.dimW, s.dimH, s.dimW);
      dummy.updateMatrix();
      capMesh.setMatrixAt(i, dummy.matrix);
    }
  }
  bodyMesh.instanceMatrix.needsUpdate = true;
  if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
  labelMesh.instanceMatrix.needsUpdate = true;
  if (capMesh) capMesh.instanceMatrix.needsUpdate = true;
}

export const InstancedShelfProducts: React.FC = () => {
  const showPriceTags = usePerfStore((s) => s.toggles.priceTags);

  const boxBodyRef = useRef<THREE.InstancedMesh>(null);
  const boxLabelRef = useRef<THREE.InstancedMesh>(null);

  const bottleBodyRef = useRef<THREE.InstancedMesh>(null);
  const bottleLabelRef = useRef<THREE.InstancedMesh>(null);
  const bottleCapRef = useRef<THREE.InstancedMesh>(null);

  const jarBodyRef = useRef<THREE.InstancedMesh>(null);
  const jarLabelRef = useRef<THREE.InstancedMesh>(null);
  const jarLidRef = useRef<THREE.InstancedMesh>(null);

  const canBodyRef = useRef<THREE.InstancedMesh>(null);
  const canLabelRef = useRef<THREE.InstancedMesh>(null);

  const priceTagRef = useRef<THREE.InstancedMesh>(null);

  // Partition slots by shape
  const groups = useMemo(() => {
    const boxes: ShelfProductSlot[] = [];
    const bottles: ShelfProductSlot[] = [];
    const jars: ShelfProductSlot[] = [];
    const cans: ShelfProductSlot[] = [];

    for (const slot of SHELF_INDEX.allProducts) {
      const sh = slot.product.shape || 'box';
      if (sh === 'bottle') bottles.push(slot);
      else if (sh === 'jar') jars.push(slot);
      else if (sh === 'can') cans.push(slot);
      else boxes.push(slot); // box, pouch, carton
    }
    return { boxes, bottles, jars, cans };
  }, []);

  // Build shared geometries & atlas materials once
  const resources = useMemo(() => {
    const artworkAtlas = getProductArtworkAtlas();
    const priceTagAtlas = getPriceTagAtlas();

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const boxLabelGeo = new THREE.PlaneGeometry(1, 1);
    attachUvRectAttribute(boxLabelGeo, groups.boxes);

    const bottleBodyGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.78, 12);
    const bottleLabelGeo = new THREE.CylinderGeometry(0.47, 0.49, 0.48, 12, 1, true, 0.55 * Math.PI, 0.9 * Math.PI);
    attachUvRectAttribute(bottleLabelGeo, groups.bottles);
    const bottleCapGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.14, 10);

    const jarBodyGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.88, 12);
    const jarLabelGeo = new THREE.CylinderGeometry(0.495, 0.495, 0.65, 12, 1, true, 0.55 * Math.PI, 0.9 * Math.PI);
    attachUvRectAttribute(jarLabelGeo, groups.jars);
    const jarLidGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.12, 12);

    const canBodyGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.0, 12);
    const canLabelGeo = new THREE.CylinderGeometry(0.495, 0.495, 0.84, 12, 1, true, 0.55 * Math.PI, 0.9 * Math.PI);
    attachUvRectAttribute(canLabelGeo, groups.cans);

    const priceTagGeo = new THREE.PlaneGeometry(1, 1);
    attachUvRectAttribute(priceTagGeo, SHELF_INDEX.allPriceTags);

    const bodyColoredMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.1 });
    const bottleCapMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.25 });
    const jarGlassMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.14,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const jarLidMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.3, metalness: 0.55 });
    const canMetalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.22, metalness: 0.8 });

    const labelFrontMat = createAtlasStandardMaterial(artworkAtlas, { roughness: 0.28, metalness: 0.08 });
    const labelCurvedMat = createAtlasStandardMaterial(artworkAtlas, {
      roughness: 0.25,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const priceTagMat = createAtlasStandardMaterial(priceTagAtlas, { roughness: 0.3, metalness: 0.05 });

    return {
      boxGeo,
      boxLabelGeo,
      bottleBodyGeo,
      bottleLabelGeo,
      bottleCapGeo,
      jarBodyGeo,
      jarLabelGeo,
      jarLidGeo,
      canBodyGeo,
      canLabelGeo,
      priceTagGeo,
      bodyColoredMat,
      bottleCapMat,
      jarGlassMat,
      jarLidMat,
      canMetalMat,
      labelFrontMat,
      labelCurvedMat,
      priceTagMat,
    };
  }, [groups]);

  // Populate instance matrices & colors
  useEffect(() => {
    if (boxBodyRef.current && boxLabelRef.current && groups.boxes.length > 0) {
      populateBoxGroup(boxBodyRef.current, boxLabelRef.current, groups.boxes);
    }
    if (bottleBodyRef.current && bottleLabelRef.current && groups.bottles.length > 0) {
      populateCylinderGroup(
        bottleBodyRef.current,
        bottleLabelRef.current,
        bottleCapRef.current,
        groups.bottles,
        0.78,
        0.88
      );
    }
    if (jarBodyRef.current && jarLabelRef.current && groups.jars.length > 0) {
      populateCylinderGroup(
        jarBodyRef.current,
        jarLabelRef.current,
        jarLidRef.current,
        groups.jars,
        0.88,
        0.92
      );
    }
    if (canBodyRef.current && canLabelRef.current && groups.cans.length > 0) {
      populateCylinderGroup(canBodyRef.current, canLabelRef.current, null, groups.cans, 1.0, null);
    }

    if (priceTagRef.current && SHELF_INDEX.allPriceTags.length > 0) {
      const dummy = new THREE.Object3D();
      const tags = SHELF_INDEX.allPriceTags;
      for (let i = 0; i < tags.length; i++) {
        const t = tags[i];
        dummy.position.set(t.worldX, t.worldY, t.worldZ);
        dummy.rotation.set(0, t.rotationY, 0);
        dummy.scale.set(t.width, t.height, 1);
        dummy.updateMatrix();
        priceTagRef.current.setMatrixAt(i, dummy.matrix);
      }
      priceTagRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [groups]);

  // Dispose geometries, materials & atlases on unmount
  useEffect(() => {
    return () => {
      resources.boxGeo.dispose();
      resources.boxLabelGeo.dispose();
      resources.bottleBodyGeo.dispose();
      resources.bottleLabelGeo.dispose();
      resources.bottleCapGeo.dispose();
      resources.jarBodyGeo.dispose();
      resources.jarLabelGeo.dispose();
      resources.jarLidGeo.dispose();
      resources.canBodyGeo.dispose();
      resources.canLabelGeo.dispose();
      resources.priceTagGeo.dispose();
      resources.bodyColoredMat.dispose();
      resources.bottleCapMat.dispose();
      resources.jarGlassMat.dispose();
      resources.jarLidMat.dispose();
      resources.canMetalMat.dispose();
      resources.labelFrontMat.dispose();
      resources.labelCurvedMat.dispose();
      resources.priceTagMat.dispose();
      disposeProductAtlases();
    };
  }, [resources]);

  return (
    <group>
      {/* Boxes, Pouches & Cartons */}
      {groups.boxes.length > 0 && (
        <>
          <instancedMesh
            ref={boxBodyRef}
            args={[resources.boxGeo, resources.bodyColoredMat, groups.boxes.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={boxLabelRef}
            args={[resources.boxLabelGeo, resources.labelFrontMat, groups.boxes.length]}
            frustumCulled={false}
          />
        </>
      )}

      {/* Bottles */}
      {groups.bottles.length > 0 && (
        <>
          <instancedMesh
            ref={bottleBodyRef}
            args={[resources.bottleBodyGeo, resources.bodyColoredMat, groups.bottles.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={bottleLabelRef}
            args={[resources.bottleLabelGeo, resources.labelCurvedMat, groups.bottles.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={bottleCapRef}
            args={[resources.bottleCapGeo, resources.bottleCapMat, groups.bottles.length]}
            frustumCulled={false}
          />
        </>
      )}

      {/* Glass Jars */}
      {groups.jars.length > 0 && (
        <>
          <instancedMesh
            ref={jarBodyRef}
            args={[resources.jarBodyGeo, resources.jarGlassMat, groups.jars.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={jarLabelRef}
            args={[resources.jarLabelGeo, resources.labelCurvedMat, groups.jars.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={jarLidRef}
            args={[resources.jarLidGeo, resources.jarLidMat, groups.jars.length]}
            frustumCulled={false}
          />
        </>
      )}

      {/* Metal Cans */}
      {groups.cans.length > 0 && (
        <>
          <instancedMesh
            ref={canBodyRef}
            args={[resources.canBodyGeo, resources.canMetalMat, groups.cans.length]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={canLabelRef}
            args={[resources.canLabelGeo, resources.labelCurvedMat, groups.cans.length]}
            frustumCulled={false}
          />
        </>
      )}

      {/* Instanced Shelf-Edge Price Tags */}
      {showPriceTags && SHELF_INDEX.allPriceTags.length > 0 && (
        <instancedMesh
          ref={priceTagRef}
          args={[resources.priceTagGeo, resources.priceTagMat, SHELF_INDEX.allPriceTags.length]}
          frustumCulled={false}
        />
      )}
    </group>
  );
};
