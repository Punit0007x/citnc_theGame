import * as THREE from 'three';
import { BUILDING } from './constants.js';
import {
  addCitncWindowBay,
  addWall,
  addWindowWall,
  createBookshelf,
  createStaircaseFlight,
  createStudyTable,
  createWorkstation,
  registerRoom,
} from './interiorHelpers.js';

const H = BUILDING.floorHeight; // 4.2
const MIN_X = BUILDING.minX; // -22
const MAX_X = BUILDING.maxX; // +26
const MIN_Z = BUILDING.minZ; // -14
const MAX_Z = BUILDING.maxZ; // +6
const WMAX_X = BUILDING.wingMaxX; // -9
const WMAX_Z = BUILDING.wingMaxZ; // +20
const WT = BUILDING.wallThickness; // 0.26

/**
 * L-shaped floor slab matching the panoramic CITNC Academic Block:
 * Main block (X: -22..+26, Z: -14..+6) + Projecting West Wing (X: -22..-9, Z: +6..+20)
 */
function createLShapedSlab(material, { hasAtriumVoid = false, hasStairVoid = true } = {}) {
  const shape = new THREE.Shape();
  shape.moveTo(MIN_X, MIN_Z);
  shape.lineTo(MAX_X, MIN_Z);
  shape.lineTo(MAX_X, MAX_Z);
  shape.lineTo(WMAX_X, MAX_Z);
  shape.lineTo(WMAX_X, WMAX_Z);
  shape.lineTo(MIN_X, WMAX_Z);
  shape.closePath();

  if (hasStairVoid) {
    const stairHole = new THREE.Path();
    stairHole.moveTo(-1.0, -12.4);
    stairHole.lineTo(5.4, -12.4);
    stairHole.lineTo(5.4, -6.8);
    stairHole.lineTo(-1.0, -6.8);
    stairHole.closePath();
    shape.holes.push(stairHole);
  }

  if (hasAtriumVoid) {
    const atriumHole = new THREE.Path();
    atriumHole.moveTo(-2.2, -4.5);
    atriumHole.lineTo(6.6, -4.5);
    atriumHole.lineTo(6.6, 2.2);
    atriumHole.lineTo(-2.2, 2.2);
    atriumHole.closePath();
    shape.holes.push(atriumHole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: BUILDING.slabThickness,
    bevelEnabled: false,
  });
  geo.rotateX(Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = BUILDING.slabThickness / 2;
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

function addCoreToFloor(floorGroup, materials, includeStairs = true) {
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, H, 2.2),
    materials.elevatorGlass
  );
  shaft.position.set(0.3, H / 2, -9.6);
  floorGroup.add(shaft);

  for (const [ex, ez] of [
    [-0.7, -10.65],
    [1.3, -10.65],
    [-0.7, -8.55],
    [1.3, -8.55],
  ]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, H, 0.14),
      materials.darkMetal
    );
    post.position.set(ex, H / 2, ez);
    floorGroup.add(post);
  }

  if (includeStairs) {
    const stairs = createStaircaseFlight(materials, H, 2.5, 14);
    stairs.position.set(3.7, 0, -9.6);
    floorGroup.add(stairs);
  }
}

function addFloorLighting(floorGroup, nightLights, intensity = 14) {
  for (const lx of [-15, 2, 17]) {
    const fixture = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.08, 0.5),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 0.35,
      })
    );
    fixture.position.set(lx, H - 0.22, -2);
    floorGroup.add(fixture);

    const pt = new THREE.PointLight(0xffdfb0, 0, 26, 1.5);
    pt.position.set(lx, H - 0.65, -2);
    floorGroup.add(pt);
    nightLights.push({ light: pt, fixtureMat: fixture.material, maxIntensity: intensity });
  }
}

function addBasementStripWindow(parent, materials, x, y, z, width, axis = 'x', panes = 3, cutawayList = null) {
  const g = new THREE.Group();
  const h = 0.78;
  const glassGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(width, h, 0.08)
      : new THREE.BoxGeometry(0.08, h, width);
  const glass = new THREE.Mesh(glassGeo, materials.glass);
  g.add(glass);

  for (let i = 0; i <= panes; i++) {
    const offset = -width / 2 + (width * i) / panes;
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, h + 0.06, 0.16),
      materials.whiteTrim
    );
    if (axis === 'x') mullion.position.x = offset;
    else mullion.position.z = offset;
    g.add(mullion);
  }

  const barGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(width + 0.14, 0.1, 0.2)
      : new THREE.BoxGeometry(0.2, 0.1, width + 0.14);
  const topBar = new THREE.Mesh(barGeo, materials.whiteTrim);
  topBar.position.y = h / 2;
  const botBar = new THREE.Mesh(barGeo, materials.whiteTrim);
  botBar.position.y = -h / 2;
  g.add(topBar, botBar);

  g.position.set(x, y, z);
  parent.add(g);
  if (cutawayList) cutawayList.push(g);
}

/**
 * UNDERGROUND FLOOR (B1) — Semi-sunken base (-2.95m to +1.25m)
 */
export function buildBasementFloor(materials, roomHitboxes, cutawayList, nightLights) {
  const g = new THREE.Group();
  g.name = 'Floor_B1';

  const slab = createLShapedSlab(materials.basementFloor, { hasAtriumVoid: false, hasStairVoid: false });
  g.add(slab);

  // Exterior retaining & plinth walls
  addWall(g, materials.darkConcrete, 2, H / 2, MIN_Z + WT / 2, 48, H, WT); // Back
  addWall(g, materials.darkConcrete, MIN_X + WT / 2, 1.45, 3, WT, 2.9, 34); // West lower
  addWall(g, materials.creamStucco, MIN_X + WT / 2, H - 0.65, 3, WT, 1.3, 34); // West above-grade plinth
  addWall(g, materials.darkConcrete, MAX_X - WT / 2, H / 2, -4, WT, H, 20); // East

  // West wing front & inner corner plinth
  addWall(g, materials.darkConcrete, -15.5, 1.45, WMAX_Z - WT / 2, 13.0, 2.9, WT, true, cutawayList);
  addWall(g, materials.creamStucco, -15.5, H - 0.65, WMAX_Z - WT / 2, 13.0, 1.3, WT, true, cutawayList);
  addWall(g, materials.darkConcrete, WMAX_X - WT / 2, 1.45, 13, WT, 2.9, 14.0, true, cutawayList);
  addWall(g, materials.creamStucco, WMAX_X - WT / 2, H - 0.65, 13, WT, 1.3, 14.0, true, cutawayList);

  // B1 daylight strip windows along West Wing & main plinth (visible in image.png & image copy.png!)
  for (const wz of [-8, -1, 6, 14]) {
    addBasementStripWindow(g, materials, MIN_X - 0.02, H - 0.62, wz, 4.4, 'z', 3);
  }
  addBasementStripWindow(g, materials, -15.5, H - 0.62, WMAX_Z + 0.02, 5.2, 'x', 3, cutawayList);
  addBasementStripWindow(g, materials, WMAX_X + 0.02, H - 0.62, 13, 5.4, 'z', 3, cutawayList);
  addBasementStripWindow(g, materials, -4.0, H - 0.62, MAX_Z + 0.02, 4.4, 'x', 3, cutawayList);

  // Main front plinth (X: -9..+14 solid cream plinth; X: +14..+26 glass curtain wall into sunken courtyard)
  addWall(g, materials.creamStucco, 2.5, H / 2, MAX_Z - WT / 2, 23.0, H, WT, true, cutawayList);
  addWindowWall(g, materials, 20.0, H / 2, MAX_Z - 0.1, 11.6, H - 0.3, 'x', 4, true, cutawayList);

  // Interior walls
  addWall(g, materials.interiorWall, -8.5, H / 2, -3.5, WT, H, 20.5);
  addWall(g, materials.interiorWall, 9.5, H / 2, -3.5, WT, H, 20.5);
  addWall(g, materials.interiorWall, 0.5, H / 2, -6.4, 17.8, H, WT);

  addCoreToFloor(g, materials, true);

  // Robotics & Maker Lab (Left + West Wing)
  for (const [wx, wz] of [
    [-18.0, -8],
    [-13.0, -8],
    [-18.0, -1],
    [-13.0, -1],
    [-17.5, 11],
    [-13.0, 11],
  ]) {
    const bench = createWorkstation(materials, true);
    bench.position.set(wx, 0.14, wz);
    g.add(bench);
  }
  const fabTable = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.9, 1.8),
    materials.steel
  );
  fabTable.position.set(-15.5, 0.55, 4.5);
  fabTable.castShadow = true;
  g.add(fabTable);

  registerRoom(roomHitboxes, {
    floorId: 'b1',
    floorLabel: 'UNDERGROUND (B1)',
    name: 'Robotics & Maker Lab (B101)',
    description:
      'Semi-underground engineering lab beneath the projecting West Wing, lit by high horizontal plinth strip windows.',
    capacity: '40 Students',
    area: '440 m²',
    bounds: { x: -15.5, y: H / 2, z: 3, w: 12.5, h: H - 0.3, d: 33 },
    parentGroup: g,
  });

  // Server Vault & Mechanical Core
  for (let i = 0; i < 4; i++) {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 2.4, 1.1),
      materials.darkMetal
    );
    rack.position.set(-3.8, 1.3, -11.4 + i * 1.35);
    rack.castShadow = true;
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.8, 0.1),
      materials.screenGlow
    );
    led.position.set(-3.33, 1.3, -11.4 + i * 1.35);
    g.add(rack, led);
  }

  registerRoom(roomHitboxes, {
    floorId: 'b1',
    floorLabel: 'UNDERGROUND (B1)',
    name: 'Campus Data Center & HVAC Core (B102)',
    description:
      'Subterranean server racks, HVAC chiller, and central elevator shaft foundation.',
    capacity: 'Restricted Staff',
    area: '185 m²',
    bounds: { x: 0.5, y: H / 2, z: -9.8, w: 17, h: H - 0.3, d: 6.5 },
    parentGroup: g,
  });

  // Right Wing: Subterranean Cafe & Sunken Courtyard Lounge
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.1, 6.2),
    materials.accentWallAmber
  );
  counter.position.set(11.4, 0.65, -7.5);
  counter.castShadow = true;
  g.add(counter);

  for (const [tx, tz] of [
    [16.0, -5.0],
    [21.2, -5.0],
    [16.0, 1.0],
    [21.2, 1.0],
  ]) {
    const table = createStudyTable(materials);
    table.position.set(tx, 0.14, tz);
    g.add(table);
  }

  registerRoom(roomHitboxes, {
    floorId: 'b1',
    floorLabel: 'UNDERGROUND (B1)',
    name: 'Subterranean Lounge & Study Cafe (B104)',
    description:
      'Lower-level student lounge opening onto the sunken east courtyard lightwell.',
    capacity: '55 Seats',
    area: '320 m²',
    bounds: { x: 17.5, y: H / 2, z: -4, w: 15.5, h: H - 0.3, d: 19 },
    parentGroup: g,
  });

  addFloorLighting(g, nightLights, 15);
  return g;
}

/**
 * FLOOR 1 (+1.25m plinth) — Main Entrance, Recessed West Wing Porch, CITNC Crest & Teal Banner
 */
export function buildFloor1(materials, roomHitboxes, cutawayList, nightLights) {
  const g = new THREE.Group();
  g.name = 'Floor_F1';

  const slab = createLShapedSlab(materials.floorTile, { hasAtriumVoid: false, hasStairVoid: true });
  g.add(slab);

  // Back & East side walls
  addWall(g, materials.creamStucco, 2, H / 2, MIN_Z + WT / 2, 48, H, WT);
  addCitncWindowBay(g, materials, MAX_X - 0.14, H / 2, -4, 19.6, H, 'z', 4, 0.72);

  // West Wing (-X = -22): rhythmic window bays along Z: -14..+12, solid emblem bay at Z: +12..+20
  addCitncWindowBay(g, materials, MIN_X + 0.14, H / 2, -1, 25.6, H, 'z', 5, 0.72);
  addWall(g, materials.creamStucco, MIN_X + WT / 2, H / 2, 15.9, WT, H, 8.2);

  // Wall Emblem on West Wing front-left corner (-X = -22, matching image.png & image copy.png)
  const sideLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 3.6),
    materials.citncWallLogo
  );
  sideLogo.position.set(MIN_X - 0.03, H / 2 + 0.12, 16.0);
  sideLogo.rotation.y = -Math.PI / 2;
  g.add(sideLogo);

  // Projecting West Wing Front (+Z = +20): solid emblem face + open recessed corner porch
  addWall(g, materials.creamStucco, -17.5, H / 2, WMAX_Z - WT / 2, 9.0, H, WT, true, cutawayList);
  const frontLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 3.4),
    materials.citncWallLogo
  );
  frontLogo.position.set(-17.5, H / 2 + 0.1, WMAX_Z + 0.03);
  g.add(frontLogo);
  cutawayList.push(frontLogo);

  // Corner pillar & recessed porch wall (Z = 14)
  const porchCol = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, H, 0.44),
    materials.whiteTrim
  );
  porchCol.position.set(WMAX_X - 0.25, H / 2, WMAX_Z - 0.25);
  porchCol.castShadow = true;
  g.add(porchCol);
  addCitncWindowBay(g, materials, -11.0, H / 2, 14.0, 4.0, H, 'x', 1, 0.72, true, cutawayList);

  // Main Front Facade (Z = +6, X: -9..+26)
  addCitncWindowBay(g, materials, -4.5, H / 2, MAX_Z - 0.12, 9.0, H, 'x', 2, 0.72, true, cutawayList);

  const entranceDoorGroup = createMainEntranceGrille(materials);
  entranceDoorGroup.position.set(4.0, H / 2 - 0.2, MAX_Z - 0.12);
  g.add(entranceDoorGroup);
  cutawayList.push(entranceDoorGroup);

  addCitncWindowBay(g, materials, 17.0, H / 2, MAX_Z - 0.12, 18.0, H, 'x', 5, 0.72, true, cutawayList);

  // Signature TEAL CAMBRIDGE INSTITUTE OF TECHNOLOGY - NORTH CAMPUS BANNER
  const bannerBacking = new THREE.Mesh(
    new THREE.BoxGeometry(34.2, 1.42, 0.24),
    materials.accentWallBlue
  );
  bannerBacking.position.set(8.4, H - 0.05, MAX_Z + 0.18);
  bannerBacking.castShadow = true;
  g.add(bannerBacking);
  cutawayList.push(bannerBacking);

  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(33.9, 1.34),
    materials.citncBanner
  );
  bannerFace.position.set(8.4, H - 0.05, MAX_Z + 0.31);
  g.add(bannerFace);
  cutawayList.push(bannerFace);

  // Interior walls & core
  addWall(g, materials.interiorWall, -8.5, H / 2, -3.5, WT, H, 20.5);
  addWall(g, materials.interiorWall, 9.5, H / 2, -3.5, WT, H, 20.5);
  addCoreToFloor(g, materials, true);

  // Lecture Hall A (Left Wing)
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.35, 2.0),
    materials.woodFurniture
  );
  podium.position.set(-15.5, 0.3, -11.2);
  g.add(podium);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.8, 0.1),
    materials.whiteboard
  );
  board.position.set(-15.5, 2.2, -13.55);
  g.add(board);

  for (let row = 0; row < 5; row++) {
    const tierY = 0.28 * (row + 1);
    const tierZ = -6.8 + row * 2.6;
    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, tierY, 2.4),
      materials.concrete
    );
    riser.position.set(-15.5, tierY / 2 + 0.1, tierZ);
    riser.receiveShadow = true;
    g.add(riser);

    for (let s = 0; s < 6; s++) {
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.55, 0.65),
        materials.seatFabric
      );
      seat.position.set(-19.2 + s * 1.48, tierY + 0.38, tierZ);
      seat.castShadow = true;
      g.add(seat);
    }
  }

  registerRoom(roomHitboxes, {
    floorId: 'f1',
    floorLabel: 'FLOOR 1 (GROUND)',
    name: 'Tiered Lecture Hall A & West Porch (101)',
    description:
      '120-seat amphitheater lecture hall opening onto the covered west wing breezeway.',
    capacity: '120 Seats',
    area: '360 m²',
    bounds: { x: -15.5, y: H / 2, z: 0, w: 12.2, h: H - 0.3, d: 28 },
    parentGroup: g,
  });

  // Reception Lobby (Center)
  const receptionDesk = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.05, 1.1),
    materials.accentWallBlue
  );
  receptionDesk.position.set(2.2, 0.62, 1.2);
  receptionDesk.castShadow = true;
  g.add(receptionDesk);

  registerRoom(roomHitboxes, {
    floorId: 'f1',
    floorLabel: 'FLOOR 1 (GROUND)',
    name: 'Main Entrance Foyer & Atrium Lobby (100)',
    description:
      'Three-story central atrium behind the black grille main entrance doors, reception counter, and glass elevator.',
    capacity: '110 Standing',
    area: '280 m²',
    bounds: { x: 1.5, y: H / 2, z: -2, w: 16, h: H - 0.3, d: 15 },
    parentGroup: g,
  });

  // Admin & Admissions Wing (Right)
  addWall(g, materials.interiorWall, 17.5, H / 2, -4.0, 15.8, H, WT);
  for (const [dx, dz] of [
    [14.2, -9.2],
    [20.8, -9.2],
    [14.2, 1.0],
    [20.8, 1.0],
  ]) {
    const desk = createWorkstation(materials, true);
    desk.position.set(dx, 0.14, dz);
    g.add(desk);
  }

  registerRoom(roomHitboxes, {
    floorId: 'f1',
    floorLabel: 'FLOOR 1 (GROUND)',
    name: "Director's Suite & Admissions Wing (104)",
    description:
      'Admissions office, faculty cabins, and Director suite along the east wing.',
    capacity: '24 Staff',
    area: '320 m²',
    bounds: { x: 17.5, y: H / 2, z: -4, w: 15.8, h: H - 0.3, d: 19 },
    parentGroup: g,
  });

  addFloorLighting(g, nightLights, 16);
  return g;
}

/**
 * FLOOR 2 (+5.45m)
 */
export function buildFloor2(materials, roomHitboxes, cutawayList, nightLights) {
  const g = new THREE.Group();
  g.name = 'Floor_F2';

  const slab = createLShapedSlab(materials.floorWood, { hasAtriumVoid: true, hasStairVoid: true });
  g.add(slab);

  addWall(g, materials.creamStucco, 2, H / 2, MIN_Z + WT / 2, 48, H, WT);
  addCitncWindowBay(g, materials, MAX_X - 0.14, H / 2, -4, 19.6, H, 'z', 4, 0.72);
  addCitncWindowBay(g, materials, MIN_X + 0.14, H / 2, 3, 33.6, H, 'z', 7, 0.72);

  addCitncWindowBay(g, materials, -15.5, H / 2, WMAX_Z - 0.14, 13.0, H, 'x', 3, 0.72, true, cutawayList);
  addCitncWindowBay(g, materials, WMAX_X - 0.14, H / 2, 13.0, 14.0, H, 'z', 3, 0.72, true, cutawayList);
  addCitncWindowBay(g, materials, 8.5, H / 2, MAX_Z - 0.14, 35.0, H, 'x', 8, 0.72, true, cutawayList);

  addAtriumBalustrade(g, materials);
  addWall(g, materials.interiorWall, -8.5, H / 2, -3.5, WT, H, 20.5);
  addWall(g, materials.interiorWall, 9.5, H / 2, -3.5, WT, H, 20.5);
  addCoreToFloor(g, materials, true);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const ws = createWorkstation(materials, true);
      ws.position.set(-19.0 + col * 3.5, 0.14, -9.5 + row * 5.8);
      g.add(ws);
    }
  }

  registerRoom(roomHitboxes, {
    floorId: 'f2',
    floorLabel: 'FLOOR 2',
    name: 'Computer Science & AI Lab (201)',
    description:
      'West-wing computing lab with 48 workstations, dual-pane daylight windows, and smart board.',
    capacity: '48 Workstations',
    area: '440 m²',
    bounds: { x: -15.5, y: H / 2, z: 3, w: 12.5, h: H - 0.3, d: 33 },
    parentGroup: g,
  });

  for (const [bx, bz] of [
    [13.0, -9.8],
    [20.5, -9.8],
    [13.0, -4.8],
    [20.5, -4.8],
  ]) {
    const shelf = createBookshelf(materials);
    shelf.position.set(bx, 0.14, bz);
    g.add(shelf);
  }
  for (const [tx, tz] of [
    [13.8, 1.5],
    [20.2, 1.5],
  ]) {
    const table = createStudyTable(materials);
    table.position.set(tx, 0.14, tz);
    g.add(table);
  }

  registerRoom(roomHitboxes, {
    floorId: 'f2',
    floorLabel: 'FLOOR 2',
    name: 'Central Reference Library (204)',
    description:
      'Open-stack engineering library and collaborative reading wing.',
    capacity: '64 Readers',
    area: '320 m²',
    bounds: { x: 17.5, y: H / 2, z: -4, w: 15.8, h: H - 0.3, d: 19 },
    parentGroup: g,
  });

  addFloorLighting(g, nightLights, 15);
  return g;
}

/**
 * FLOOR 3 (+9.65m)
 */
export function buildFloor3(materials, roomHitboxes, cutawayList, nightLights) {
  const g = new THREE.Group();
  g.name = 'Floor_F3';

  const slab = createLShapedSlab(materials.floorWood, { hasAtriumVoid: true, hasStairVoid: true });
  g.add(slab);

  addWall(g, materials.creamStucco, 2, H / 2, MIN_Z + WT / 2, 48, H, WT);
  addCitncWindowBay(g, materials, MAX_X - 0.14, H / 2, -4, 19.6, H, 'z', 4, 0.72);
  addCitncWindowBay(g, materials, MIN_X + 0.14, H / 2, 3, 33.6, H, 'z', 7, 0.72);

  addCitncWindowBay(g, materials, -15.5, H / 2, WMAX_Z - 0.14, 13.0, H, 'x', 3, 0.72, true, cutawayList);
  addCitncWindowBay(g, materials, WMAX_X - 0.14, H / 2, 13.0, 14.0, H, 'z', 3, 0.72, true, cutawayList);
  addCitncWindowBay(g, materials, 8.5, H / 2, MAX_Z - 0.14, 35.0, H, 'x', 8, 0.72, true, cutawayList);

  addAtriumBalustrade(g, materials);
  addWall(g, materials.interiorWall, -8.5, H / 2, -3.5, WT, H, 20.5);
  addWall(g, materials.interiorWall, 9.5, H / 2, -3.5, WT, H, 20.5);
  addCoreToFloor(g, materials, false);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) {
      const draftingTable = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.08, 1.4),
        materials.whiteboard
      );
      draftingTable.position.set(-18.0 + col * 5.2, 0.95, -9.0 + row * 6.0);
      draftingTable.rotation.x = 0.14;
      draftingTable.castShadow = true;
      g.add(draftingTable);
    }
  }

  registerRoom(roomHitboxes, {
    floorId: 'f3',
    floorLabel: 'FLOOR 3',
    name: 'Engineering & Design Studio (301)',
    description:
      'Third-floor studio with angled drafting desks and continuous west-wing daylight bays.',
    capacity: '40 Designers',
    area: '440 m²',
    bounds: { x: -15.5, y: H / 2, z: 3, w: 12.5, h: H - 0.3, d: 33 },
    parentGroup: g,
  });

  const boardTable = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.1, 10.5),
    materials.woodFurniture
  );
  boardTable.position.set(17.5, 0.82, -4.0);
  boardTable.castShadow = true;
  g.add(boardTable);

  registerRoom(roomHitboxes, {
    floorId: 'f3',
    floorLabel: 'FLOOR 3',
    name: 'Auditorium & Seminar Hall (304)',
    description:
      'Top-floor faculty senate, placement talk hall, and executive seminar room.',
    capacity: '45 Seats',
    area: '320 m²',
    bounds: { x: 17.5, y: H / 2, z: -4, w: 15.8, h: H - 0.3, d: 19 },
    parentGroup: g,
  });

  addFloorLighting(g, nightLights, 15);
  return g;
}

function createMainEntranceGrille(materials) {
  const g = new THREE.Group();
  const w = 8.0;
  const h = H - 0.5;

  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), materials.glass);
  g.add(glass);

  for (let i = 0; i <= 6; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, h, 0.14),
      materials.darkMetal
    );
    bar.position.x = -w / 2 + (w * i) / 6;
    g.add(bar);
  }
  for (const gy of [-h / 2 + 0.08, -0.35, 0.75, h / 2 - 0.08]) {
    const hbar = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.09, 0.14),
      materials.darkMetal
    );
    hbar.position.y = gy;
    g.add(hbar);
  }
  return g;
}

function addAtriumBalustrade(parent, materials) {
  const railH = 1.05;
  const specs = [
    { x: 2.2, z: -4.55, w: 8.8, d: 0.08 },
    { x: 2.2, z: 2.25, w: 8.8, d: 0.08 },
    { x: -2.25, z: -1.15, w: 0.08, d: 6.8 },
    { x: 6.65, z: -1.15, w: 0.08, d: 6.8 },
  ];
  for (const s of specs) {
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, railH, s.d),
      materials.glass
    );
    glass.position.set(s.x, railH / 2 + 0.12, s.z);
    parent.add(glass);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(s.w + 0.04, 0.07, s.d + 0.04),
      materials.brass
    );
    cap.position.set(s.x, railH + 0.14, s.z);
    parent.add(cap);
  }
}
