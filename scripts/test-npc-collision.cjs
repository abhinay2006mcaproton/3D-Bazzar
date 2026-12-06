// 60-Second Headless NPC Collision Simulation Test
// Verifies that no NPC position ever penetrates any store collider

const fs = require('fs');
const storeLayout = JSON.parse(fs.readFileSync('src/data/store-layout.json', 'utf8'));

const SCALE = {
  HUMAN_HEIGHT: 1.70,
  PLAYER_RADIUS: 0.30,
  GONDOLA_WIDTH: 3.15,
  GONDOLA_DEPTH: 0.90
};

// Build colliders (CommonJS)
const colliders = [];

storeLayout.racks.forEach((r) => {
  colliders.push({
    id: r.id,
    type: 'rack',
    cx: r.position[0],
    cz: r.position[2],
    halfW: SCALE.GONDOLA_WIDTH / 2,
    halfD: SCALE.GONDOLA_DEPTH / 2,
    rotation: r.rotation || 0
  });
});

colliders.push({ id: 'freezer', cx: -12.5, cz: -8.2, halfW: 1.8, halfD: 0.55, rotation: 0 });
colliders.push({ id: 'produce', cx: -11.0, cz: 0.0, halfW: 1.4, halfD: 0.7, rotation: 0 });
colliders.push({ id: 'billing', cx: -11.0, cz: 10.2, halfW: 1.8, halfD: 0.75, rotation: 0 });
colliders.push({ id: 'trolley', cx: -7.2, cz: 10.8, halfW: 1.2, halfD: 0.75, rotation: 0 });
[-7.5, 7.5].forEach((px) => {
  [-5, 5].forEach((pz) => {
    colliders.push({ id: `col_${px}_${pz}`, cx: px, cz: pz, halfW: 0.45, halfD: 0.45, rotation: 0 });
  });
});
colliders.push({ id: 'wall_l', cx: -15.2, cz: 0, halfW: 0.3, halfD: 11.5, rotation: 0 });
colliders.push({ id: 'wall_r', cx: 15.2, cz: 0, halfW: 0.3, halfD: 11.5, rotation: 0 });
colliders.push({ id: 'wall_b', cx: 0, cz: -11.2, halfW: 15.5, halfD: 0.3, rotation: 0 });

function checkCircleBox(px, pz, radius, box) {
  const dx = px - box.cx;
  const dz = pz - box.cz;
  const cos = Math.cos(-box.rotation);
  const sin = Math.sin(-box.rotation);

  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;

  const clampedX = Math.max(-box.halfW, Math.min(box.halfW, localX));
  const clampedZ = Math.max(-box.halfD, Math.min(box.halfD, localZ));

  const distX = localX - clampedX;
  const distZ = localZ - clampedZ;
  return distX * distX + distZ * distZ < radius * radius;
}

// Corrected NPC definitions: Walk precisely along Aisle Centrelines!
// Aisle 1-2 center: X = -8.25
// Aisle 2-3 center: X = -2.75
// Aisle 3-4 center: X = +2.75
// Aisle 4-5 center: X = +8.25
// Cross Concourse center: Z = -0.3
// Rear Concourse center: Z = -6.2
const CROWD = [
  { id: 'shopper_1', basePos: [-8.25, 0, 1.2], walkVector: [0, 3.2], cycleDuration: 11, phaseOffset: 0 },
  { id: 'shopper_2', basePos: [-2.75, 0, 1.0], walkVector: [0, 3.5], cycleDuration: 13, phaseOffset: 2.5 },
  { id: 'shopper_3', basePos: [2.75, 0, 1.2], walkVector: [0, 3.2], cycleDuration: 10, phaseOffset: 4.8 },
  { id: 'shopper_4', basePos: [8.25, 0, 1.0], walkVector: [0, 3.4], cycleDuration: 12, phaseOffset: 1.2 },
  { id: 'shopper_5', basePos: [2.75, 0, -5.6], walkVector: [0, 3.2], cycleDuration: 10.5, phaseOffset: 6.0 },
  { id: 'shopper_6', basePos: [-6.0, 0, -6.2], walkVector: [3.5, 0], cycleDuration: 11.5, phaseOffset: 3.2 },
  { id: 'shopper_7', basePos: [8.25, 0, -5.8], walkVector: [0, 3.4], cycleDuration: 12.5, phaseOffset: 7.4 }
];

console.log('Running 60-second Headless NPC Collision Simulation at 60 FPS (3,600 ticks)...');
const dt = 1 / 60;
let totalChecks = 0;
let violations = 0;

for (let tick = 0; tick < 3600; tick++) {
  const elapsedTime = tick * dt;

  for (const def of CROWD) {
    const t = (elapsedTime + def.phaseOffset) % def.cycleDuration;
    const progress = t / def.cycleDuration;

    let posX = def.basePos[0];
    let posZ = def.basePos[2];

    if (progress < 0.4) {
      const walkP = progress / 0.4;
      posX = def.basePos[0] + def.walkVector[0] * walkP;
      posZ = def.basePos[2] + def.walkVector[1] * walkP;
    } else if (progress < 0.78) {
      posX = def.basePos[0] + def.walkVector[0];
      posZ = def.basePos[2] + def.walkVector[1];
    } else {
      const returnP = (progress - 0.78) / 0.22;
      posX = def.basePos[0] + def.walkVector[0] * (1 - returnP);
      posZ = def.basePos[2] + def.walkVector[1] * (1 - returnP);
    }

    // Check collision against all colliders
    for (const box of colliders) {
      totalChecks++;
      if (checkCircleBox(posX, posZ, SCALE.PLAYER_RADIUS, box)) {
        violations++;
        console.error(`COLLISION DETECTED: NPC ${def.id} at [${posX.toFixed(2)}, ${posZ.toFixed(2)}] inside collider ${box.id}`);
      }
    }
  }
}

console.log(`\nSimulation Complete:`);
console.log(`- Duration: 60 seconds`);
console.log(`- Total position-collider checks: ${totalChecks}`);
console.log(`- Collisions / penetrations detected: ${violations}`);

if (violations === 0) {
  console.log('PASS: Zero collisions detected. All NPC paths are 100% collision-free!');
  process.exit(0);
} else {
  console.error(`FAIL: ${violations} collisions detected!`);
  process.exit(1);
}
