import * as THREE from 'three';

/**
 * Reusable furniture, architectural facade bays, and clickable room helpers.
 */
export function registerRoom(roomHitboxes, {
  floorId,
  floorLabel,
  name,
  description,
  capacity,
  area,
  bounds,
  parentGroup,
}) {
  const hitboxGeo = new THREE.BoxGeometry(bounds.w, bounds.h, bounds.d);
  const hitboxMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitbox.position.set(bounds.x, bounds.y, bounds.z);
  hitbox.userData.roomInfo = {
    floorId,
    floorLabel,
    name,
    description,
    capacity,
    area,
  };
  parentGroup.add(hitbox);
  roomHitboxes.push(hitbox);
  return hitbox;
}

export function addWall(parent, mat, x, y, z, w, h, d, isCutaway = false, cutawayList = null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (isCutaway && cutawayList) {
    cutawayList.push(mesh);
  }
  return mesh;
}

/**
 * Builds CITNC's signature cream-white concrete pilaster + horizontal transom
 * grid window bay with low stucco sill and recessed dark-framed glass.
 */
export function addCitncWindowBay(
  parent,
  materials,
  x,
  yCenter,
  z,
  length,
  floorHeight,
  axis = 'x',
  bayCount = 4,
  sillHeight = 0.72,
  isCutaway = false,
  cutawayList = null
) {
  const g = new THREE.Group();
  const winH = floorHeight - sillHeight - 0.34; // top fascia beam 0.34m

  // Low cream stucco sill wall
  const sillGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length, sillHeight, 0.28)
      : new THREE.BoxGeometry(0.28, sillHeight, length);
  const sill = new THREE.Mesh(sillGeo, materials.creamStucco);
  sill.position.y = -floorHeight / 2 + sillHeight / 2;
  sill.castShadow = true;
  sill.receiveShadow = true;
  g.add(sill);

  // Top fascia spandrel beam
  const fasciaGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length, 0.34, 0.32)
      : new THREE.BoxGeometry(0.32, 0.34, length);
  const fascia = new THREE.Mesh(fasciaGeo, materials.whiteTrim);
  fascia.position.y = floorHeight / 2 - 0.17;
  fascia.castShadow = true;
  g.add(fascia);

  // Recessed glass plane
  const winCenterY = -floorHeight / 2 + sillHeight + winH / 2;
  const glassGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length - 0.1, winH, 0.06)
      : new THREE.BoxGeometry(0.06, winH, length - 0.1);
  const glass = new THREE.Mesh(glassGeo, materials.glass);
  glass.position.y = winCenterY;
  g.add(glass);

  // Dark inner sub-mullions (split each bay vertically in 2)
  const totalSub = bayCount * 2;
  for (let i = 1; i < totalSub; i++) {
    if (i % 2 === 0) continue; // major pilaster sits here
    const offset = -length / 2 + (length * i) / totalSub;
    const subGeo =
      axis === 'x'
        ? new THREE.BoxGeometry(0.06, winH, 0.1)
        : new THREE.BoxGeometry(0.1, winH, 0.06);
    const sub = new THREE.Mesh(subGeo, materials.darkMetal);
    sub.position.set(axis === 'x' ? offset : 0, winCenterY, axis === 'x' ? 0 : offset);
    g.add(sub);
  }

  // Prominent protruding white structural pilasters between bays
  for (let i = 0; i <= bayCount; i++) {
    const offset = -length / 2 + (length * i) / bayCount;
    const pilasterGeo =
      axis === 'x'
        ? new THREE.BoxGeometry(0.26, floorHeight, 0.36)
        : new THREE.BoxGeometry(0.36, floorHeight, 0.26);
    const pilaster = new THREE.Mesh(pilasterGeo, materials.whiteTrim);
    pilaster.position.set(axis === 'x' ? offset : 0, 0, axis === 'x' ? 0 : offset);
    pilaster.castShadow = true;
    pilaster.receiveShadow = true;
    g.add(pilaster);
  }

  // Signature horizontal white transom beam (~62% up the window height)
  const transomY = -floorHeight / 2 + sillHeight + winH * 0.62;
  const transomGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length, 0.2, 0.3)
      : new THREE.BoxGeometry(0.3, 0.2, length);
  const transom = new THREE.Mesh(transomGeo, materials.whiteTrim);
  transom.position.y = transomY;
  transom.castShadow = true;
  g.add(transom);

  g.position.set(x, yCenter, z);
  parent.add(g);
  if (isCutaway && cutawayList) {
    cutawayList.push(g);
  }
  return g;
}

/**
 * Builds a sleek glass curtain wall (used for sunken courtyard & interior glazing).
 */
export function addWindowWall(
  parent,
  materials,
  x,
  y,
  z,
  length,
  height,
  axis = 'x',
  mullionCount = 4,
  isCutaway = false,
  cutawayList = null
) {
  const g = new THREE.Group();
  const glassThickness = 0.08;
  const glassGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length, height, glassThickness)
      : new THREE.BoxGeometry(glassThickness, height, length);

  const glass = new THREE.Mesh(glassGeo, materials.glass);
  g.add(glass);

  for (let i = 0; i <= mullionCount; i++) {
    const offset = -length / 2 + (length * i) / mullionCount;
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, height, 0.16),
      materials.darkMetal
    );
    if (axis === 'x') {
      mullion.position.set(offset, 0, 0);
    } else {
      mullion.position.set(0, 0, offset);
    }
    mullion.castShadow = true;
    g.add(mullion);
  }

  const barGeo =
    axis === 'x'
      ? new THREE.BoxGeometry(length, 0.14, 0.18)
      : new THREE.BoxGeometry(0.18, 0.14, length);
  const topBar = new THREE.Mesh(barGeo, materials.darkMetal);
  topBar.position.y = height / 2 - 0.07;
  const botBar = new THREE.Mesh(barGeo, materials.darkMetal);
  botBar.position.y = -height / 2 + 0.07;
  g.add(topBar, botBar);

  g.position.set(x, y, z);
  parent.add(g);
  if (isCutaway && cutawayList) {
    cutawayList.push(g);
  }
  return g;
}

export function createWorkstation(materials, withMonitor = true) {
  const g = new THREE.Group();
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.07, 0.75),
    materials.woodFurniture
  );
  deskTop.position.y = 0.74;
  deskTop.castShadow = true;
  g.add(deskTop);

  for (const dx of [-0.66, 0.66]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.72, 0.65),
      materials.darkMetal
    );
    leg.position.set(dx, 0.36, 0);
    g.add(leg);
  }

  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.08, 0.46),
    materials.seatBlue
  );
  chairSeat.position.set(0, 0.45, 0.62);
  g.add(chairSeat);

  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.46, 0.07),
    materials.seatBlue
  );
  chairBack.position.set(0, 0.7, 0.82);
  g.add(chairBack);

  if (withMonitor) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.1),
      materials.darkMetal
    );
    stand.position.set(0, 0.84, -0.18);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.42, 0.05),
      materials.screenGlow
    );
    screen.position.set(0, 1.04, -0.18);
    g.add(stand, screen);
  }

  return g;
}

export function createStaircaseFlight(materials, height = 4.2, width = 2.6, steps = 14) {
  const g = new THREE.Group();
  const stepH = height / steps;
  const run = 5.4;
  const stepD = run / steps;

  for (let i = 0; i < steps; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(width, stepH, stepD + 0.04),
      materials.limestone
    );
    step.position.set(0, stepH * (i + 0.5), -run / 2 + stepD * (i + 0.5));
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);
  }

  for (const sx of [-width / 2 + 0.08, width / 2 - 0.08]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, Math.hypot(run, height)),
      materials.brass
    );
    rail.position.set(sx, height / 2 + 0.9, 0);
    rail.rotation.x = -Math.atan2(height, run);
    g.add(rail);
  }
  return g;
}

export function createStudyTable(materials) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 1.2),
    materials.woodFurniture
  );
  top.position.y = 0.75;
  top.castShadow = true;
  g.add(top);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.72, 0.7),
    materials.darkMetal
  );
  base.position.y = 0.36;
  g.add(base);

  for (const [cx, cz] of [
    [-0.6, 0.82],
    [0.6, 0.82],
    [-0.6, -0.82],
    [0.6, -0.82],
  ]) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.45, 0.42),
      materials.seatFabric
    );
    c.position.set(cx, 0.225, cz);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

export function createBookshelf(materials) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 2.2, 0.48),
    materials.woodFurniture
  );
  frame.position.y = 1.1;
  frame.castShadow = true;
  g.add(frame);

  const bookColors = [0x1d4ed8, 0xb91c1c, 0x047857, 0xd97706, 0x6d28d9];
  for (let shelf = 0; shelf < 4; shelf++) {
    for (let b = 0; b < 7; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.32, 0.36),
        new THREE.MeshStandardMaterial({
          color: bookColors[(shelf + b) % bookColors.length],
          roughness: 0.8,
        })
      );
      book.position.set(-0.9 + b * 0.28, 0.38 + shelf * 0.48, 0.08);
      g.add(book);
    }
  }
  return g;
}
