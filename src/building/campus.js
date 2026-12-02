import * as THREE from 'three';
import { createPottedPlant } from './prefabs.js';

/**
 * Attaches front entrance steps, left West-Wing ramp, and flagpole onto the
 * movable CITNC Main Building root so moving/rotating the main block keeps them aligned.
 */
export function attachMainBuildingSteps(buildingRoot, materials) {
  const g = new THREE.Group();
  g.name = 'MainBuildingStepsAndRamp';

  const ramp = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.22, 11.5),
    materials.concrete
  );
  ramp.position.set(-23.4, 0.45, 14.5);
  ramp.rotation.x = -0.095;
  ramp.receiveShadow = true;
  g.add(ramp);

  const numSteps = 6;
  const stairW = 8.0;
  const stepD = 0.45;
  const stepH = 1.25 / numSteps;
  for (let i = 0; i < numSteps; i++) {
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(stairW, stepH * (i + 1), stepD),
      materials.limestone
    );
    s.position.set(4.0, (stepH * (i + 1)) / 2, 8.8 - i * stepD);
    s.castShadow = true;
    s.receiveShadow = true;
    g.add(s);
  }

  for (const cx of [-0.25, 8.25]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.35, 3.0),
      materials.creamStucco
    );
    cheek.position.set(cx, 0.675, 7.6);
    cheek.castShadow = true;
    g.add(cheek);

    for (let p = 0; p < 3; p++) {
      const pot = createPottedPlant(materials);
      pot.position.set(cx + (cx < 4 ? -0.45 : 0.45), 0.1, 8.5 - p * 0.85);
      g.add(pot);
    }
  }

  const flagpole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 10.5, 10),
    materials.steel
  );
  flagpole.position.set(8.6, 5.25, 10.2);
  flagpole.castShadow = true;
  g.add(flagpole);

  buildingRoot.add(g);
}

/**
 * Default CITNC Campus Layout entities (all editable, movable, rotatable, deletable, saveable).
 */
export function getDefaultCampusEntities() {
  const entities = [];
  const add = (type, x, z, rotY = 0, scale = 1, props = {}) => {
    entities.push({ type, x, y: 0, z, rotY, scale, props });
  };

  // Paved Forecourt Pads
  add('plaza', 2.6, 13.2, 0, 1, { width: 22.8, depth: 14.0 });
  add('plaza', 5.0, 25.0, 0, 1, { width: 44.0, depth: 10.5 });

  // Two interactive Campus Gates
  add('gate', -12, 56, 0, 1, { gateTitle: 'MAIN ENTRY · GATE 1' });
  add('gate', 26, 56, 0, 1, { gateTitle: 'BUS & EXIT · GATE 2' });

  // Perimeter Compound Walls
  add('wall', -54.5, 56, 0, 1, { length: 73 });
  add('wall', 7.0, 56, 0, 1, { length: 25.5 });
  add('wall', 61.5, 56, 0, 1, { length: 59 });

  // Outer Airport Road & Campus Boulevard Loop
  add('road', 0, 68, Math.PI / 2, 1, { length: 184, width: 10 });
  add('road', 3, 34, Math.PI / 2, 1, { length: 102, width: 8.5 });
  add('road', -48, 4, 0, 1, { length: 68, width: 7.5 });
  add('road', 52, 4, 0, 1, { length: 68, width: 7.5 });
  add('road', 2, -28, Math.PI / 2, 1, { length: 100, width: 7.5 });
  add('road', -12, 51, 0, 1, { length: 34, width: 8.5 });
  add('road', 26, 51, 0, 1, { length: 34, width: 8.5 });

  // Stone Footpaths connecting Canteen, Main Plaza & Hostel
  add('footpath', -20, 22, Math.PI / 2, 1, { length: 14, width: 2.6 });
  add('footpath', 59, -6, Math.PI / 2, 1, { length: 12, width: 2.6 });

  // Campus Buildings (4F Hostel, Sloped Canteen, Workshop Shed, Grass Sports Field)
  add('hostel', 68, -6, -Math.PI / 2, 1);
  add('canteen', -34, 14, Math.PI / 2, 1);
  add('shed', -34, -14, Math.PI / 2, 1);
  add('grass', 70, 22, 0, 1);

  // Yellow College Bus & Parked Cars
  add('bus', 22.5, 17.8, Math.PI / 2 - 0.08, 1);
  add('car', 6.8, 16.5, -0.1, 1, { color: 0xf8fafc });
  add('car', 10.2, 16.2, -0.25, 1, { color: 0x991b1b });
  add('car', 13.4, 16.6, -0.2, 1, { color: 0xdc2626 });
  add('car', 16.8, 17.1, -0.15, 1, { color: 0x7f1d1d });
  add('car', 20.2, 18.0, -0.1, 1, { color: 0xd1d5db });

  // Red & Green Hedge Borders around West Wing
  for (let x = -23; x <= -10; x += 2.6) {
    add('shrub', x, 21.6, 0, 1, { color: 0x6b1d24 });
  }
  for (let z = -10; z <= 20; z += 3.0) {
    add('shrub', -24.8, z, 0, 1, { color: Math.floor(z / 3) % 2 === 0 ? 0x6b1d24 : 0x4b7f36 });
  }

  // Campus Trees
  const treeCoords = [
    [29, 14],
    [32, 8],
    [30, 22],
    [-29, 25],
    [-29, 3],
    [-29, -18],
    [-18, 42],
    [-6, 42],
    [20, 42],
    [32, 42],
    [45, 20],
    [45, -10],
    [56, -24],
    [10, -20],
    [-15, -20],
    [-42, 42],
    [44, 42],
  ];
  for (const [tx, tz] of treeCoords) {
    const scale = Number((0.88 + Math.abs(Math.sin(tx * 1.7 + tz)) * 0.42).toFixed(2));
    add('tree', tx, tz, 0, scale);
  }

  // Campus Lampposts
  for (const [lx, lz] of [
    [-6, 29.5],
    [14, 29.5],
    [34, 29.5],
    [-17, 46],
    [-7, 46],
    [21, 46],
    [31, 46],
  ]) {
    add('lamp', lx, lz, 0, 1);
  }

  return entities;
}
