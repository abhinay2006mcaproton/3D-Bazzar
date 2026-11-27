const fs = require('fs');
const path = require('path');
const THREE = require('three');
const { GLTFExporter } = require('three/examples/jsm/exporters/GLTFExporter.js');

// Mock browser globals needed by GLTFExporter in Node
global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
};

async function createShopperGLB() {
  const root = new THREE.Group();
  root.name = 'Shopper';

  // 1. Bones Hierarchy
  const hips = new THREE.Bone();
  hips.name = 'Hips';
  hips.position.set(0, 0.9, 0);

  const spine = new THREE.Bone();
  spine.name = 'Spine';
  spine.position.set(0, 0.22, 0);
  hips.add(spine);

  const chest = new THREE.Bone();
  chest.name = 'Chest';
  chest.position.set(0, 0.22, 0);
  spine.add(chest);

  const neck = new THREE.Bone();
  neck.name = 'Neck';
  neck.position.set(0, 0.16, 0);
  chest.add(neck);

  const head = new THREE.Bone();
  head.name = 'Head';
  head.position.set(0, 0.14, 0);
  neck.add(head);

  // Left Arm
  const leftArm = new THREE.Bone();
  leftArm.name = 'LeftArm';
  leftArm.position.set(-0.22, 0.1, 0);
  chest.add(leftArm);

  const leftForeArm = new THREE.Bone();
  leftForeArm.name = 'LeftForeArm';
  leftForeArm.position.set(-0.02, -0.24, -0.15);
  leftArm.add(leftForeArm);

  const leftHand = new THREE.Bone();
  leftHand.name = 'LeftHand';
  leftHand.position.set(0, -0.22, -0.15);
  leftForeArm.add(leftHand);

  // Right Arm
  const rightArm = new THREE.Bone();
  rightArm.name = 'RightArm';
  rightArm.position.set(0.22, 0.1, 0);
  chest.add(rightArm);

  const rightForeArm = new THREE.Bone();
  rightForeArm.name = 'RightForeArm';
  rightForeArm.position.set(0.02, -0.24, -0.15);
  rightArm.add(rightForeArm);

  const rightHand = new THREE.Bone();
  rightHand.name = 'RightHand';
  rightHand.position.set(0, -0.22, -0.15);
  rightForeArm.add(rightHand);

  // Left Leg
  const leftLeg = new THREE.Bone();
  leftLeg.name = 'LeftLeg';
  leftLeg.position.set(-0.11, -0.05, 0);
  hips.add(leftLeg);

  const leftShin = new THREE.Bone();
  leftShin.name = 'LeftShin';
  leftShin.position.set(0, -0.42, 0);
  leftLeg.add(leftShin);

  const leftFoot = new THREE.Bone();
  leftFoot.name = 'LeftFoot';
  leftFoot.position.set(0, -0.38, 0.05);
  leftShin.add(leftFoot);

  // Right Leg
  const rightLeg = new THREE.Bone();
  rightLeg.name = 'RightLeg';
  rightLeg.position.set(0.11, -0.05, 0);
  hips.add(rightLeg);

  const rightShin = new THREE.Bone();
  rightShin.name = 'RightShin';
  rightShin.position.set(0, -0.42, 0);
  rightLeg.add(rightShin);

  const rightFoot = new THREE.Bone();
  rightFoot.name = 'RightFoot';
  rightFoot.position.set(0, -0.38, 0.05);
  rightShin.add(rightFoot);

  root.add(hips);

  const bones = [
    hips, spine, chest, neck, head,
    leftArm, leftForeArm, leftHand,
    rightArm, rightForeArm, rightHand,
    leftLeg, leftShin, leftFoot,
    rightLeg, rightShin, rightFoot
  ];
  const skeleton = new THREE.Skeleton(bones);

  // 2. Anatomical Skinned Meshes
  // Torso / Jacket
  const torsoGeo = new THREE.CylinderGeometry(0.18, 0.16, 0.52, 16, 4);
  const skinIndices = [];
  const skinWeights = [];
  const pos = torsoGeo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < -0.1) {
      skinIndices.push(0, 1, 0, 0);
      skinWeights.push(0.7, 0.3, 0, 0);
    } else if (y < 0.1) {
      skinIndices.push(1, 2, 0, 0);
      skinWeights.push(0.5, 0.5, 0, 0);
    } else {
      skinIndices.push(2, 3, 0, 0);
      skinWeights.push(0.8, 0.2, 0, 0);
    }
  }
  torsoGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  torsoGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

  const jacketMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
  const torsoMesh = new THREE.SkinnedMesh(torsoGeo, jacketMat);
  torsoMesh.position.set(0, 1.15, 0);
  torsoMesh.bind(skeleton);
  root.add(torsoMesh);

  // Head Mesh
  const headGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const headIndices = [];
  const headWeights = [];
  for (let i = 0; i < headGeo.attributes.position.count; i++) {
    headIndices.push(4, 3, 0, 0);
    headWeights.push(0.9, 0.1, 0, 0);
  }
  headGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(headIndices, 4));
  headGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(headWeights, 4));

  const skinMat = new THREE.MeshStandardMaterial({ color: '#a56a44', roughness: 0.65 });
  const headMesh = new THREE.SkinnedMesh(headGeo, skinMat);
  headMesh.position.set(0, 1.62, 0);
  headMesh.bind(skeleton);
  root.add(headMesh);

  // Hair
  const hairGeo = new THREE.SphereGeometry(0.126, 14, 14);
  const hairIndices = [];
  const hairWeights = [];
  for (let i = 0; i < hairGeo.attributes.position.count; i++) {
    hairIndices.push(4, 0, 0, 0);
    hairWeights.push(1.0, 0, 0, 0);
  }
  hairGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(hairIndices, 4));
  hairGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(hairWeights, 4));
  const hairMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.9 });
  const hairMesh = new THREE.SkinnedMesh(hairGeo, hairMat);
  hairMesh.position.set(0, 1.67, -0.01);
  hairMesh.bind(skeleton);
  root.add(hairMesh);

  // Arms Mesh
  const armGeo = new THREE.CylinderGeometry(0.045, 0.035, 0.45, 10, 4);
  const leftArmIndices = [];
  const leftArmWeights = [];
  for (let i = 0; i < armGeo.attributes.position.count; i++) {
    const y = armGeo.attributes.position.getY(i);
    if (y > 0) {
      leftArmIndices.push(5, 6, 0, 0);
      leftArmWeights.push(0.8, 0.2, 0, 0);
    } else {
      leftArmIndices.push(6, 7, 0, 0);
      leftArmWeights.push(0.8, 0.2, 0, 0);
    }
  }
  armGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(leftArmIndices, 4));
  armGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(leftArmWeights, 4));
  const leftArmMesh = new THREE.SkinnedMesh(armGeo, jacketMat);
  leftArmMesh.position.set(-0.24, 1.15, -0.2);
  leftArmMesh.bind(skeleton);
  root.add(leftArmMesh);

  const rightArmGeo = armGeo.clone();
  const rightArmIndices = [];
  const rightArmWeights = [];
  for (let i = 0; i < rightArmGeo.attributes.position.count; i++) {
    const y = rightArmGeo.attributes.position.getY(i);
    if (y > 0) {
      rightArmIndices.push(8, 9, 0, 0);
      rightArmWeights.push(0.8, 0.2, 0, 0);
    } else {
      rightArmIndices.push(9, 10, 0, 0);
      rightArmWeights.push(0.8, 0.2, 0, 0);
    }
  }
  rightArmGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(rightArmIndices, 4));
  rightArmGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(rightArmWeights, 4));
  const rightArmMesh = new THREE.SkinnedMesh(rightArmGeo, jacketMat);
  rightArmMesh.position.set(0.24, 1.15, -0.2);
  rightArmMesh.bind(skeleton);
  root.add(rightArmMesh);

  // Legs Mesh
  const legGeo = new THREE.CylinderGeometry(0.065, 0.05, 0.8, 12, 4);
  const leftLegIndices = [];
  const leftLegWeights = [];
  for (let i = 0; i < legGeo.attributes.position.count; i++) {
    const y = legGeo.attributes.position.getY(i);
    if (y > 0) {
      leftLegIndices.push(11, 12, 0, 0);
      leftLegWeights.push(0.8, 0.2, 0, 0);
    } else {
      leftLegIndices.push(12, 13, 0, 0);
      leftLegWeights.push(0.8, 0.2, 0, 0);
    }
  }
  legGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(leftLegIndices, 4));
  legGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(leftLegWeights, 4));
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 });
  const leftLegMesh = new THREE.SkinnedMesh(legGeo, pantsMat);
  leftLegMesh.position.set(-0.11, 0.45, 0);
  leftLegMesh.bind(skeleton);
  root.add(leftLegMesh);

  const rightLegGeo = legGeo.clone();
  const rightLegIndices = [];
  const rightLegWeights = [];
  for (let i = 0; i < rightLegGeo.attributes.position.count; i++) {
    const y = rightLegGeo.attributes.position.getY(i);
    if (y > 0) {
      rightLegIndices.push(14, 15, 0, 0);
      rightLegWeights.push(0.8, 0.2, 0, 0);
    } else {
      rightLegIndices.push(15, 16, 0, 0);
      rightLegWeights.push(0.8, 0.2, 0, 0);
    }
  }
  rightLegGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(rightLegIndices, 4));
  rightLegGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(rightLegWeights, 4));
  const rightLegMesh = new THREE.SkinnedMesh(rightLegGeo, pantsMat);
  rightLegMesh.position.set(0.11, 0.45, 0);
  rightLegMesh.bind(skeleton);
  root.add(rightLegMesh);

  // 3. Animation Clips
  function createRotTrack(boneName, times, quats) {
    return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, quats);
  }
  function q(x, y, z) {
    const e = new THREE.Euler(x, y, z);
    const quat = new THREE.Quaternion().setFromEuler(e);
    return [quat.x, quat.y, quat.z, quat.w];
  }

  // Clip 1: idle
  const idleTracks = [
    createRotTrack('Chest', [0, 1.2, 2.4], [...q(0.02, 0, 0), ...q(-0.02, 0, 0), ...q(0.02, 0, 0)]),
    createRotTrack('Spine', [0, 1.2, 2.4], [...q(0.01, 0, 0), ...q(-0.01, 0, 0), ...q(0.01, 0, 0)]),
    createRotTrack('Head', [0, 1.2, 2.4], [...q(-0.01, 0, 0), ...q(0.01, 0, 0), ...q(-0.01, 0, 0)]),
    createRotTrack('LeftArm', [0, 1.2, 2.4], [...q(0.8, 0.1, 0), ...q(0.82, 0.1, 0), ...q(0.8, 0.1, 0)]),
    createRotTrack('RightArm', [0, 1.2, 2.4], [...q(0.8, -0.1, 0), ...q(0.82, -0.1, 0), ...q(0.8, -0.1, 0)])
  ];
  const idleClip = new THREE.AnimationClip('idle', 2.4, idleTracks);

  // Clip 2: walk
  const walkTracks = [
    createRotTrack('LeftLeg', [0, 0.35, 0.7, 1.05, 1.4], [
      ...q(0.45, 0, 0), ...q(0, 0, 0), ...q(-0.45, 0, 0), ...q(0, 0, 0), ...q(0.45, 0, 0)
    ]),
    createRotTrack('RightLeg', [0, 0.35, 0.7, 1.05, 1.4], [
      ...q(-0.45, 0, 0), ...q(0, 0, 0), ...q(0.45, 0, 0), ...q(0, 0, 0), ...q(-0.45, 0, 0)
    ]),
    createRotTrack('LeftShin', [0, 0.35, 0.7, 1.05, 1.4], [
      ...q(0.1, 0, 0), ...q(0.4, 0, 0), ...q(0.05, 0, 0), ...q(0.3, 0, 0), ...q(0.1, 0, 0)
    ]),
    createRotTrack('RightShin', [0, 0.35, 0.7, 1.05, 1.4], [
      ...q(0.05, 0, 0), ...q(0.3, 0, 0), ...q(0.1, 0, 0), ...q(0.4, 0, 0), ...q(0.05, 0, 0)
    ]),
    createRotTrack('LeftArm', [0, 0.7, 1.4], [...q(0.75, 0.1, 0), ...q(0.85, 0.1, 0), ...q(0.75, 0.1, 0)]),
    createRotTrack('RightArm', [0, 0.7, 1.4], [...q(0.85, -0.1, 0), ...q(0.75, -0.1, 0), ...q(0.85, -0.1, 0)])
  ];
  const walkClip = new THREE.AnimationClip('walk', 1.4, walkTracks);

  // Clip 3: push_trolley
  const pushTracks = [
    ...walkTracks.slice(0, 4),
    createRotTrack('LeftArm', [0, 0.7, 1.4], [...q(0.82, 0.08, 0), ...q(0.8, 0.08, 0), ...q(0.82, 0.08, 0)]),
    createRotTrack('RightArm', [0, 0.7, 1.4], [...q(0.82, -0.08, 0), ...q(0.8, -0.08, 0), ...q(0.82, -0.08, 0)])
  ];
  const pushClip = new THREE.AnimationClip('push_trolley', 1.4, pushTracks);

  // Clip 4: reach_shelf
  const reachTracks = [
    createRotTrack('RightArm', [0, 0.4, 0.8, 1.2], [
      ...q(0.8, -0.08, 0), ...q(1.4, 0.35, -0.2), ...q(1.4, 0.35, -0.2), ...q(0.8, -0.08, 0)
    ]),
    createRotTrack('Chest', [0, 0.4, 0.8, 1.2], [
      ...q(0, 0, 0), ...q(0.08, 0.12, 0), ...q(0.08, 0.12, 0), ...q(0, 0, 0)
    ])
  ];
  const reachClip = new THREE.AnimationClip('reach_shelf', 1.2, reachTracks);

  // Clip 5: pick_up
  const pickupTracks = [
    createRotTrack('RightArm', [0, 0.5, 1.0], [
      ...q(0.8, -0.08, 0), ...q(0.4, 0.15, 0.1), ...q(0.8, -0.08, 0)
    ]),
    createRotTrack('Chest', [0, 0.5, 1.0], [
      ...q(0, 0, 0), ...q(0.12, 0, 0), ...q(0, 0, 0)
    ])
  ];
  const pickupClip = new THREE.AnimationClip('pick_up', 1.0, pickupTracks);

  const animations = [idleClip, walkClip, pushClip, reachClip, pickupClip];

  // 4. Export GLB
  const outDir = path.join(__dirname, '..', 'public', 'models');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'shopper.glb');

  const exporter = new GLTFExporter();
  try {
    const gltfBuffer = await exporter.parseAsync(root, { binary: true, animations });
    fs.writeFileSync(outPath, Buffer.from(gltfBuffer));
    console.log('Successfully generated rigged shopper model at:', outPath, 'size:', gltfBuffer.byteLength, 'bytes');
  } catch (err) {
    console.error('Error exporting GLB:', err);
  }
}

createShopperGLB();
