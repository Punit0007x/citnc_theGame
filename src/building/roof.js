import * as THREE from 'three';
import { BUILDING } from './constants.js';
import { registerRoom } from './interiorHelpers.js';

const MIN_X = BUILDING.minX; // -22
const MAX_X = BUILDING.maxX; // +26
const MIN_Z = BUILDING.minZ; // -14
const MAX_Z = BUILDING.maxZ; // +6
const WMAX_X = BUILDING.wingMaxX; // -9
const WMAX_Z = BUILDING.wingMaxZ; // +20

export function buildRoof(materials, roomHitboxes) {
  const g = new THREE.Group();
  g.name = 'Floor_Roof';

  const roofShape = new THREE.Shape();
  roofShape.moveTo(MIN_X - 0.25, MIN_Z - 0.25);
  roofShape.lineTo(MAX_X + 0.25, MIN_Z - 0.25);
  roofShape.lineTo(MAX_X + 0.25, MAX_Z + 0.25);
  roofShape.lineTo(WMAX_X + 0.25, MAX_Z + 0.25);
  roofShape.lineTo(WMAX_X + 0.25, WMAX_Z + 0.25);
  roofShape.lineTo(MIN_X - 0.25, WMAX_Z + 0.25);
  roofShape.closePath();

  const skylightHole = new THREE.Path();
  skylightHole.moveTo(-2.2, -4.5);
  skylightHole.lineTo(6.6, -4.5);
  skylightHole.lineTo(6.6, 2.2);
  skylightHole.lineTo(-2.2, 2.2);
  skylightHole.closePath();
  roofShape.holes.push(skylightHole);

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 0.36,
    bevelEnabled: false,
  });
  roofGeo.rotateX(Math.PI / 2);
  const roofMesh = new THREE.Mesh(roofGeo, materials.roofMembrane);
  roofMesh.position.y = 0.25;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Perimeter parapet walls
  const parapetH = 0.85;
  const parapetSegments = [
    [2, MIN_Z - 0.1, 48.5, 0.34],
    [8.5, MAX_Z + 0.1, 35.5, 0.34],
    [MAX_X + 0.1, -4, 0.34, 20.5],
    [MIN_X - 0.1, 3, 0.34, 34.5],
    [-15.5, WMAX_Z + 0.1, 13.5, 0.34],
    [WMAX_X + 0.1, 13, 0.34, 14.5],
  ];
  for (const [px, pz, pw, pd] of parapetSegments) {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(pw, parapetH, pd),
      materials.whiteTrim
    );
    p.position.set(px, parapetH / 2 + 0.2, pz);
    p.castShadow = true;
    g.add(p);
  }

  // Rooftop floodlight poles matching CITNC skyline
  for (const [fx, fz] of [
    [8.5, MAX_Z + 0.1],
    [-18.0, WMAX_Z + 0.1],
    [21.0, MAX_Z + 0.1],
  ]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8),
      materials.steel
    );
    pole.position.set(fx, 1.85, fz);
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.32, 0.25),
      materials.darkMetal
    );
    head.position.set(fx, 3.05, fz + 0.1);
    head.rotation.x = 0.35;
    g.add(pole, head);
  }

  // Central pitched atrium skylight
  const skylightGroup = new THREE.Group();
  skylightGroup.position.set(2.2, 0.3, -1.15);

  for (const sx of [-4.45, 4.45]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.4, 6.8),
      materials.darkMetal
    );
    beam.position.set(sx, 0.2, 0);
    skylightGroup.add(beam);
  }
  for (const sz of [-3.35, 3.35]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.4, 0.22),
      materials.darkMetal
    );
    beam.position.set(0, 0.2, sz);
    skylightGroup.add(beam);
  }

  const paneGeo = new THREE.BoxGeometry(4.85, 0.08, 6.7);
  const leftPane = new THREE.Mesh(paneGeo, materials.skylightGlass);
  leftPane.position.set(-2.22, 1.05, 0);
  leftPane.rotation.z = 0.38;
  const rightPane = new THREE.Mesh(paneGeo, materials.skylightGlass);
  rightPane.position.set(2.22, 1.05, 0);
  rightPane.rotation.z = -0.38;
  skylightGroup.add(leftPane, rightPane);

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 6.9),
    materials.darkMetal
  );
  ridge.position.set(0, 1.92, 0);
  skylightGroup.add(ridge);
  g.add(skylightGroup);

  // Elevator penthouse
  const penthouse = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 2.2, 5.8),
    materials.creamStucco
  );
  penthouse.position.set(2.2, 1.3, -9.6);
  penthouse.castShadow = true;
  g.add(penthouse);

  // Solar PV Array (West Wing)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.08, 4.4),
        materials.solarPanel
      );
      panel.position.set(-18.2 + col * 4.8, 0.85, -7.5 + row * 8.5);
      panel.rotation.x = 0.28;
      panel.castShadow = true;
      g.add(panel);
    }
  }

  // East Eco Green-Roof Terrace
  const greenPatch = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 0.18, 13.5),
    materials.terraceGrass
  );
  greenPatch.position.set(17.5, 0.34, -4.0);
  greenPatch.receiveShadow = true;
  g.add(greenPatch);

  registerRoom(roomHitboxes, {
    floorId: 'roof',
    floorLabel: 'ROOF & SKYLIGHT',
    name: 'Solar Array, Atrium Skylight & Floodlit Roof',
    description:
      'Flat roof with cream parapet, floodlight poles, central atrium skylight, and east green terrace.',
    capacity: 'Solar / Maintenance',
    area: '1,140 m²',
    bounds: { x: 2, y: 1.0, z: -2, w: 48, h: 2.2, d: 28 },
    parentGroup: g,
  });

  return g;
}
