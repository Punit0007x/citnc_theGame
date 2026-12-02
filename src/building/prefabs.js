import * as THREE from 'three';
import { createGateSignTexture } from './materials.js';

/**
 * Modular campus prefabs used both for the default CITNC campus layout
 * AND by the Full Sandbox Editor (move, rotate, scale, duplicate, delete, save/load).
 */

export function createHostelBuilding(materials) {
  const g = new THREE.Group();
  g.name = 'Hostel_4Floor';
  const w = 18;
  const d = 11;
  const floorH = 3.4;
  const floors = 4;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.8, 0.5, d + 0.8),
    materials.concrete
  );
  base.position.y = 0.25;
  base.receiveShadow = true;
  g.add(base);

  // Slope foundation skirt so downhill side never floats on sloped terrain
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.7, 4.0, d + 0.7),
    materials.darkConcrete
  );
  foundation.position.y = -2.0;
  g.add(foundation);

  for (let f = 0; f < floors; f++) {
    const y0 = 0.5 + f * floorH;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, floorH - 0.15, d - 1.6),
      materials.hostelWall
    );
    body.position.set(0, y0 + floorH / 2, -0.6);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const balc = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.22, 2.0),
      materials.whiteTrim
    );
    balc.position.set(0, y0 + 0.11, d / 2 - 0.6);
    balc.castShadow = true;
    g.add(balc);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.95, 0.12),
      materials.hostelAccent
    );
    rail.position.set(0, y0 + 0.68, d / 2 + 0.34);
    g.add(rail);

    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const winF = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 0.12),
        materials.glass
      );
      winF.position.set(i * 2.3, y0 + 1.9, d / 2 - 1.42);
      g.add(winF);

      const winB = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 0.12),
        materials.glass
      );
      winB.position.set(i * 2.3, y0 + 1.9, -d / 2 + 0.18);
      g.add(winB);
    }
  }

  const stairTower = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, floors * floorH + 1.8, 2.6),
    materials.hostelAccent
  );
  stairTower.position.set(0, 0.5 + (floors * floorH + 1.8) / 2, d / 2 - 0.8);
  stairTower.castShadow = true;
  g.add(stairTower);

  const totalH = 0.5 + floors * floorH;
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5),
    materials.whiteTrim
  );
  roofCap.position.set(0, totalH + 0.22, -0.2);
  g.add(roofCap);

  for (const tx of [-4.5, -2.5]) {
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 0.8, 1.6, 14),
      materials.darkMetal
    );
    tank.position.set(tx, totalH + 1.2, -2);
    tank.castShadow = true;
    g.add(tank);
  }

  g.userData.builderType = 'hostel';
  g.userData.info = {
    floorLabel: 'RESIDENTIAL · 4 FLOORS',
    name: 'Student Hostel Block (4 Floors)',
    description:
      '4-story residential hostel with front corridor balconies, shared & single student rooms, central staircase tower, and rooftop water tanks.',
    capacity: '160 Beds',
    area: '790 m²',
  };
  return g;
}

export function createCanteenBuilding(materials) {
  const g = new THREE.Group();
  g.name = 'Canteen_SlopedRoof';
  const w = 15;
  const d = 10.5;
  const wallH = 3.8;

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.4, 0.35, d + 2.4),
    materials.limestone
  );
  floor.position.set(0, 0.175, 0.6);
  floor.receiveShadow = true;
  g.add(floor);

  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.3, 4.0, d + 2.3),
    materials.darkConcrete
  );
  foundation.position.set(0, -2.0, 0.6);
  g.add(foundation);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(w, wallH, 0.3),
    materials.creamStucco
  );
  backWall.position.set(0, wallH / 2 + 0.35, -d / 2 + 0.15);
  backWall.castShadow = true;
  g.add(backWall);

  for (const sx of [-w / 2 + 0.15, w / 2 - 0.15]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, wallH, d * 0.65),
      materials.creamStucco
    );
    sideWall.position.set(sx, wallH / 2 + 0.35, -d * 0.17);
    sideWall.castShadow = true;
    g.add(sideWall);
  }

  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, wallH, 10),
      materials.whiteTrim
    );
    col.position.set(i * 3.4, wallH / 2 + 0.35, d / 2 + 0.8);
    col.castShadow = true;
    g.add(col);
  }

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(w - 2.4, 1.05, 1.2),
    materials.accentWallAmber
  );
  counter.position.set(0, 0.88, -2.5);
  counter.castShadow = true;
  g.add(counter);

  for (const [tx, tz] of [
    [-4.2, 1.2],
    [0, 1.2],
    [4.2, 1.2],
    [-4.2, 4.0],
    [4.2, 4.0],
  ]) {
    const t = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.08, 1.1),
      materials.woodFurniture
    );
    t.position.set(tx, 1.05, tz);
    t.castShadow = true;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.7, 0.6),
      materials.darkMetal
    );
    base.position.set(tx, 0.7, tz);
    g.add(t, base);
  }

  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, wallH + 0.35, 0.4);
  const slopeW = w + 2.4;
  const slopeLen = d * 0.74;
  const slopeAngle = 0.42;

  const frontSlope = new THREE.Mesh(
    new THREE.BoxGeometry(slopeW, 0.2, slopeLen),
    materials.slopedRoofTile
  );
  frontSlope.position.set(0, 1.3, slopeLen * 0.43);
  frontSlope.rotation.x = slopeAngle;
  frontSlope.castShadow = true;

  const backSlope = new THREE.Mesh(
    new THREE.BoxGeometry(slopeW, 0.2, slopeLen),
    materials.slopedRoofTile
  );
  backSlope.position.set(0, 1.3, -slopeLen * 0.43);
  backSlope.rotation.x = -slopeAngle;
  backSlope.castShadow = true;

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(slopeW + 0.1, 0.24, 0.32),
    materials.whiteTrim
  );
  ridge.position.set(0, 2.75, 0);

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-d * 0.62, 0);
  gableShape.lineTo(d * 0.62, 0);
  gableShape.lineTo(0, 2.7);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.26, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gLeft = new THREE.Mesh(gableGeo, materials.creamStucco);
  gLeft.position.set(-w / 2, 0, 0);
  const gRight = new THREE.Mesh(gableGeo, materials.creamStucco);
  gRight.position.set(w / 2 - 0.26, 0, 0);

  roofGroup.add(frontSlope, backSlope, ridge, gLeft, gRight);
  g.add(roofGroup);

  g.userData.builderType = 'canteen';
  g.userData.info = {
    floorLabel: 'DINING · SLOPED ROOF',
    name: 'Campus Canteen & Food Court',
    description:
      'Open-air dining pavilion topped with a wide sloped terracotta roof, serving counter, and covered student tables.',
    capacity: '85 Seats',
    area: '165 m²',
  };
  return g;
}

export function createShedBuilding(materials) {
  const g = new THREE.Group();
  g.name = 'Workshop_Shed';
  const w = 13;
  const d = 9.5;
  const h = 4.2;

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.8, 0.24, d + 0.8),
    materials.concrete
  );
  pad.position.y = 0.12;
  pad.receiveShadow = true;
  g.add(pad);

  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.7, 3.6, d + 0.7),
    materials.darkConcrete
  );
  foundation.position.y = -1.8;
  g.add(foundation);

  for (const sx of [-w / 2 + 0.2, 0, w / 2 - 0.2]) {
    for (const sz of [-d / 2 + 0.2, d / 2 - 0.2]) {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, h, 0.24),
        materials.darkMetal
      );
      col.position.set(sx, h / 2 + 0.24, sz);
      col.castShadow = true;
      g.add(col);
    }
  }

  const backClad = new THREE.Mesh(
    new THREE.BoxGeometry(w, h - 0.3, 0.12),
    materials.corrugatedSteel
  );
  backClad.position.set(0, h / 2 + 0.24, -d / 2 + 0.15);
  backClad.castShadow = true;
  g.add(backClad);

  for (const sx of [-w / 2 + 0.15, w / 2 - 0.15]) {
    const sideClad = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, h - 0.3, d),
      materials.corrugatedSteel
    );
    sideClad.position.set(sx, h / 2 + 0.24, 0);
    sideClad.castShadow = true;
    g.add(sideClad);
  }

  const shedRoof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.4, 0.18, d + 1.6),
    materials.corrugatedSteel
  );
  shedRoof.position.set(0, h + 0.55, 0);
  shedRoof.rotation.x = 0.14;
  shedRoof.castShadow = true;
  g.add(shedRoof);

  for (const wx of [-3.5, 3.5]) {
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.95, 1.4),
      materials.steel
    );
    bench.position.set(wx, 0.72, -2.6);
    bench.castShadow = true;
    g.add(bench);
  }

  g.userData.builderType = 'shed';
  g.userData.info = {
    floorLabel: 'UTILITY / WORKSHOP',
    name: 'Campus Workshop & Bus Shed',
    description:
      'Steel-framed corrugated shed with open front bays for mechanical workshops, equipment storage, and vehicle parking.',
    capacity: '4 Bays',
    area: '125 m²',
  };
  return g;
}

export function createGrassField(materials) {
  const g = new THREE.Group();
  g.name = 'Grass_Sports_Field';
  const tilt = new THREE.Group();
  g.add(tilt);

  const w = 26;
  const d = 18;

  const turf = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.34, d),
    materials.sportsTurf
  );
  turf.position.y = -0.05;
  turf.receiveShadow = true;
  tilt.add(turf);

  const lineMat = materials.whiteboard;
  const lines = [
    [0, -d / 2 + 0.6, w - 1.2, 0.14],
    [0, d / 2 - 0.6, w - 1.2, 0.14],
    [-w / 2 + 0.6, 0, 0.14, d - 1.2],
    [w / 2 - 0.6, 0, 0.14, d - 1.2],
    [0, 0, 0.14, d - 1.2],
  ];
  for (const [lx, lz, lw, ld] of lines) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.02, ld), lineMat);
    line.position.set(lx, 0.13, lz);
    tilt.add(line);
  }

  for (const gx of [-w / 2 + 0.8, w / 2 - 0.8]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.2), lineMat);
    cross.position.set(gx, 2.2, 0);
    tilt.add(cross);
    for (const gz of [-2.05, 2.05]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), lineMat);
      post.position.set(gx, 1.1, gz);
      tilt.add(post);
    }
  }

  g.userData.tiltContainer = tilt;
  g.userData.builderType = 'grass';
  g.userData.info = {
    floorLabel: 'SPORTS & GROUNDS',
    name: 'Campus Grass Sports Field',
    description:
      'Maintained green sports turf with boundary markings and goalposts for football and campus recreation.',
    capacity: 'Outdoor Field',
    area: '468 m²',
  };
  return g;
}

export function createRoadSegment(materials, length = 16, width = 8.5) {
  const g = new THREE.Group();
  g.name = 'Road_Segment';

  const tilt = new THREE.Group();
  g.add(tilt);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.36, length),
    materials.asphalt
  );
  road.position.y = -0.06;
  road.receiveShadow = true;
  tilt.add(road);

  for (const cx of [-width / 2 - 0.15, width / 2 + 0.15]) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.4, length),
      materials.limestone
    );
    curb.position.set(cx, -0.02, 0);
    tilt.add(curb);
  }

  const dashCount = Math.max(2, Math.floor(length / 3.5));
  for (let i = 0; i < dashCount; i++) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.03, 1.4),
      materials.whiteboard
    );
    dash.position.set(0, 0.13, -length / 2 + (length * (i + 0.5)) / dashCount);
    tilt.add(dash);
  }

  g.userData.tiltContainer = tilt;
  g.userData.builderType = 'road';
  return g;
}

export function createMudRoad(materials, length = 16, width = 6.2) {
  const g = new THREE.Group();
  g.name = 'Mud_Road';

  const tilt = new THREE.Group();
  g.add(tilt);

  const track = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.34, length),
    materials.mudRoad
  );
  track.position.y = -0.07;
  track.receiveShadow = true;
  tilt.add(track);

  // Subtle earthy shoulder berms
  for (const cx of [-width / 2 - 0.2, width / 2 + 0.2]) {
    const shoulder = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.28, length),
      materials.waterBank
    );
    shoulder.position.set(cx, -0.08, 0);
    shoulder.receiveShadow = true;
    tilt.add(shoulder);
  }

  g.userData.tiltContainer = tilt;
  g.userData.builderType = 'mud_road';
  return g;
}

export function createFootpath(materials, length = 14, width = 2.6) {
  const g = new THREE.Group();
  g.name = 'Footpath';

  const tilt = new THREE.Group();
  g.add(tilt);

  const walk = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.32, length),
    materials.footpath
  );
  walk.position.y = -0.05;
  walk.receiveShadow = true;
  tilt.add(walk);

  for (const cx of [-width / 2 - 0.1, width / 2 + 0.1]) {
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.36, length),
      materials.limestone
    );
    edge.position.set(cx, -0.03, 0);
    tilt.add(edge);
  }

  g.userData.tiltContainer = tilt;
  g.userData.builderType = 'footpath';
  return g;
}

export function createWaterBody(materials, width = 22, depth = 14) {
  const g = new THREE.Group();
  g.name = 'Water_Body';
  populateWaterBody(g, materials, width, depth);
  g.userData.builderType = 'water';
  g.userData.info = {
    floorLabel: 'LANDSCAPE · WATER BODY',
    name: 'Campus Pond / Water Body',
    description:
      'Custom-sized reflective water body with natural shoreline bank. Adjust Width and Depth in the Sandbox Inspector.',
    capacity: 'Landscape Feature',
    area: `${Math.round(width * depth)} m²`,
  };
  return g;
}

export function populateWaterBody(g, materials, width = 22, depth = 14) {
  while (g.children.length > 0) {
    g.remove(g.children[0]);
  }
  const w = Math.max(4, Math.min(120, Number(width) || 22));
  const d = Math.max(4, Math.min(120, Number(depth) || 14));

  // Dark lakebed base
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.6, 0.4, d + 1.6),
    materials.waterBank
  );
  bed.position.y = -0.18;
  bed.receiveShadow = true;
  g.add(bed);

  // Shoreline rim borders
  const rimThick = 0.7;
  const rims = [
    [0, -(d / 2 + rimThick / 2), w + rimThick * 2, rimThick],
    [0, d / 2 + rimThick / 2, w + rimThick * 2, rimThick],
    [-(w / 2 + rimThick / 2), 0, rimThick, d],
    [w / 2 + rimThick / 2, 0, rimThick, d],
  ];
  for (const [rx, rz, rw, rd] of rims) {
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(rw, 0.42, rd),
      materials.waterBank
    );
    rim.position.set(rx, 0.06, rz);
    rim.receiveShadow = true;
    rim.castShadow = true;
    g.add(rim);
  }

  // Translucent water surface
  const waterGeo = new THREE.PlaneGeometry(w, d, 12, 12);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, materials.waterSurface);
  waterMesh.position.y = 0.18;
  waterMesh.receiveShadow = true;
  g.add(waterMesh);

  g.userData.waterMesh = waterMesh;
  g.userData.waterSize = { width: w, depth: d };
  if (g.userData.info) {
    g.userData.info.area = `${Math.round(w * d)} m²`;
  }
}

export function createCampusGate(materials, gateTitle = 'MAIN ENTRY · GATE 1') {
  const g = new THREE.Group();
  g.name = gateTitle;

  const span = 10.5;
  for (const px of [-span / 2, span / 2]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 5.2, 1.15),
      materials.creamStucco
    );
    pillar.position.set(px, 2.6, 0);
    pillar.castShadow = true;
    g.add(pillar);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.35, 1.35),
      materials.accentWallBlue
    );
    trim.position.set(px, 5.15, 0);
    g.add(trim);
  }

  const signTex = createGateSignTexture(gateTitle);
  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(span + 1.4, 1.35, 0.55),
    materials.accentWallBlue
  );
  arch.position.set(0, 5.65, 0);
  arch.castShadow = true;
  g.add(arch);

  const faceF = new THREE.Mesh(
    new THREE.PlaneGeometry(span + 1.1, 1.22),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  faceF.position.set(0, 5.65, 0.29);
  const faceB = faceF.clone();
  faceB.position.z = -0.29;
  faceB.rotation.y = Math.PI;
  g.add(faceF, faceB);

  const booth = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.9, 2.6),
    materials.creamStucco
  );
  booth.position.set(-span / 2 - 2.3, 1.45, 0);
  booth.castShadow = true;
  g.add(booth);

  const boothWindow = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.1, 2.7),
    materials.glass
  );
  boothWindow.position.set(-span / 2 - 2.3, 1.9, 0);
  g.add(boothWindow);

  const boothRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 0.25, 3.1),
    materials.accentWallBlue
  );
  boothRoof.position.set(-span / 2 - 2.3, 2.95, 0);
  g.add(boothRoof);

  const barrierPivot = new THREE.Group();
  barrierPivot.position.set(-span / 2 + 0.7, 1.15, 0);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(span - 1.6, 0.14, 0.14),
    materials.barrierRed
  );
  arm.position.set((span - 1.6) / 2, 0, 0);
  arm.castShadow = true;
  barrierPivot.add(arm);

  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.15, 0.15),
      materials.whiteboard
    );
    stripe.position.set(1.2 + i * 2.1, 0, 0);
    barrierPivot.add(stripe);
  }
  g.add(barrierPivot);

  g.userData.barrierPivot = barrierPivot;
  g.userData.isOpen = false;
  g.userData.openProgress = 0;
  g.userData.builderType = 'gate';
  g.userData.gateTitle = gateTitle;
  return g;
}

export function createTree(materials) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.36, 2.6, 8),
    materials.woodFurniture
  );
  trunk.position.y = 1.3;
  trunk.castShadow = true;
  group.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x347539,
    roughness: 0.9,
  });
  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), foliageMat);
  crown1.position.y = 3.7;
  crown1.castShadow = true;
  group.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), foliageMat);
  crown2.position.set(0.7, 4.6, 0.35);
  crown2.castShadow = true;
  group.add(crown2);

  group.userData.builderType = 'tree';
  return group;
}

export function createCollegeBus(materials) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.3, 8.8),
    materials.busYellow
  );
  body.position.y = 1.65;
  body.castShadow = true;
  g.add(body);

  const windows = new THREE.Mesh(
    new THREE.BoxGeometry(2.66, 0.85, 7.6),
    materials.darkMetal
  );
  windows.position.set(0, 2.1, 0.1);
  g.add(windows);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.25, 8.82),
    materials.accentWallBlue
  );
  stripe.position.set(0, 1.35, 0);
  g.add(stripe);

  const tireMat = materials.darkMetal;
  for (const [wx, wz] of [
    [-1.25, 2.7],
    [1.25, 2.7],
    [-1.25, -2.5],
    [1.25, -2.5],
  ]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.32, 14),
      tireMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.48, wz);
    g.add(wheel);
  }
  g.userData.builderType = 'bus';
  return g;
}

export function createCar(bodyColor = 0xd1d5db) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.55,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.15,
    metalness: 0.4,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.65, 4.1), bodyMat);
  chassis.position.y = 0.52;
  chassis.castShadow = true;
  g.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.58, 2.2), bodyMat);
  cabin.position.set(0, 1.08, -0.15);
  cabin.castShadow = true;
  g.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.46, 2.24), glassMat);
  windshield.position.set(0, 1.08, -0.15);
  g.add(windshield);

  for (const [wx, wz] of [
    [-0.9, 1.25],
    [0.9, 1.25],
    [-0.9, -1.25],
    [0.9, -1.25],
  ]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14),
      tireMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.32, wz);
    g.add(wheel);
  }
  g.userData.builderType = 'car';
  g.userData.carColor = bodyColor;
  return g;
}

export function createCompoundWall(materials, length = 16) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(length, 2.2, 0.45),
    materials.creamStucco
  );
  wall.position.y = 1.1;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.2, 0.6),
    materials.accentWallBlue
  );
  cap.position.y = 2.25;
  g.add(cap);
  g.userData.builderType = 'wall';
  g.userData.wallLength = length;
  return g;
}

export function createLamppost(materials, lampBulbs = null) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 3.8, 8),
    materials.darkMetal
  );
  pole.position.y = 1.9;
  pole.castShadow = true;
  group.add(pole);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), bulbMat);
  lantern.position.y = 3.92;
  group.add(lantern);

  if (lampBulbs) lampBulbs.push(bulbMat);
  group.userData.builderType = 'lamp';
  return group;
}

export function createShrub(color = 0x6b1d24, radius = 0.85) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius, 1),
    new THREE.MeshStandardMaterial({ color, roughness: 0.92 })
  );
  m.position.y = radius * 0.65;
  m.scale.set(1.25, 0.78, 1.15);
  m.castShadow = true;
  g.add(m);
  g.userData.builderType = 'shrub';
  g.userData.shrubColor = color;
  return g;
}

export function createPottedPlant(materials) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.36, 10),
    materials.accentWallAmber
  );
  pot.position.y = 0.18;
  const leaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.32, 1),
    new THREE.MeshStandardMaterial({ color: 0x2f6f3e, roughness: 0.88 })
  );
  leaf.position.y = 0.48;
  leaf.castShadow = true;
  g.add(pot, leaf);
  return g;
}

export function createPlazaPad(materials, width = 24, depth = 14) {
  const g = new THREE.Group();
  const tilt = new THREE.Group();
  g.add(tilt);

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.34, depth),
    materials.paving
  );
  mesh.position.y = -0.05;
  mesh.receiveShadow = true;
  tilt.add(mesh);

  g.userData.tiltContainer = tilt;
  g.userData.builderType = 'plaza';
  g.userData.plazaSize = { width, depth };
  return g;
}
