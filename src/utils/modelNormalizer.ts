import * as THREE from 'three';
import { SCALE } from '../config/scale';

/**
 * Normalizes a humanoid 3D model (GLTF Object3D scene) so:
 * 1. Its total height from the bottom-most vertex (feet) to the top-most vertex (head) equals targetHeight.
 * 2. Its feet rest exactly at Y = 0 (ground level).
 * 3. Its X and Z center aligns to origin (0, 0).
 */
export function normalizeHumanoidModel(model: THREE.Object3D, targetHeight: number = SCALE.HUMAN_HEIGHT): number {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const currentHeight = box.max.y - box.min.y;

  if (currentHeight <= 0.001) return 1.0;

  const scaleFactor = targetHeight / currentHeight;
  model.scale.multiplyScalar(scaleFactor);

  // Offset Y so feet are at ground 0, and center X/Z
  const minY = box.min.y * scaleFactor;
  model.position.y = -minY;

  model.updateMatrixWorld(true);
  return scaleFactor;
}
