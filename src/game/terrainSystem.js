import * as THREE from 'three';

export const TERRAIN_SIZE = 200;
export const TERRAIN_SEGMENTS = 100; // 2m grid cells
const GRID_COUNT = TERRAIN_SEGMENTS + 1; // 101
const CELL_SIZE = TERRAIN_SIZE / TERRAIN_SEGMENTS; // 2.0

/**
 * SimCity-style sculptable & slopable ground plane with:
 * - Uniform Slope X / Slope Z grade controls
 * - Raise, Lower, Smooth/Slope, and Flatten terrain brushes
 * - Height-conforming SimCity construction grid overlay
 * - Exact bilinear height sampling for buildings, roads, trees, and player
 * - Heightmap + slope serialization for Save State
 */
export function createTerrainSystem(scene) {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'SimCityTerrain';

  const geo = new THREE.PlaneGeometry(
    TERRAIN_SIZE,
    TERRAIN_SIZE,
    TERRAIN_SEGMENTS,
    TERRAIN_SEGMENTS
  );
  geo.rotateX(-Math.PI / 2);

  const vertexCount = GRID_COUNT * GRID_COUNT;
  const sculptHeights = new Float32Array(vertexCount);
  const colors = new Float32Array(vertexCount * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
    transparent: false,
    opacity: 1.0,
    side: THREE.DoubleSide,
  });

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainGroup.add(terrainMesh);

  // Height-conforming SimCity grid overlay (shares vertex buffer geometry!)
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const gridOverlay = new THREE.Mesh(geo, gridMat);
  gridOverlay.position.y = 0.03;
  gridOverlay.visible = false;
  terrainGroup.add(gridOverlay);

  // Brush preview ring on the terrain
  const brushRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.0, 40),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  brushRing.rotation.x = -Math.PI / 2;
  brushRing.visible = false;
  scene.add(brushRing);

  let slopeX = 0; // % grade (-25 .. +25)
  let slopeZ = 0; // % grade (-25 .. +25)
  let xrayEnabled = false;

  const flatGrass = new THREE.Color(0x558c45);
  const hillGrass = new THREE.Color(0x6ba353);
  const lowEarth = new THREE.Color(0x75644a);
  const steepRock = new THREE.Color(0x8a795d);
  const tmpColor = new THREE.Color();

  function getWorldSlopeOffset(x, z) {
    return x * (slopeX / 100) + z * (slopeZ / 100);
  }

  function rebuildVertices() {
    const pos = geo.attributes.position;
    const col = geo.attributes.color;

    for (let iz = 0; iz < GRID_COUNT; iz++) {
      for (let ix = 0; ix < GRID_COUNT; ix++) {
        const idx = iz * GRID_COUNT + ix;
        const x = -TERRAIN_SIZE / 2 + ix * CELL_SIZE;
        const z = -TERRAIN_SIZE / 2 + iz * CELL_SIZE;
        const h = sculptHeights[idx] + getWorldSlopeOffset(x, z);
        pos.setY(idx, h);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    // Update vertex colors based on local height & slope steepness (normal.y)
    const norm = geo.attributes.normal;
    for (let i = 0; i < vertexCount; i++) {
      const h = pos.getY(i);
      const ny = norm.getY(i); // 1.0 = flat, < 0.85 = steep slope

      if (h < -0.6) {
        tmpColor.copy(flatGrass).lerp(lowEarth, Math.min(1, (-h - 0.6) / 3.5));
      } else if (h > 1.5) {
        tmpColor.copy(flatGrass).lerp(hillGrass, Math.min(1, (h - 1.5) / 8.0));
      } else {
        tmpColor.copy(flatGrass);
      }

      if (ny < 0.94) {
        const steepT = Math.min(1, (0.94 - ny) / 0.28);
        tmpColor.lerp(steepRock, steepT * 0.75);
      }

      col.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    col.needsUpdate = true;
  }

  rebuildVertices();

  /**
   * Bilinearly interpolates exact terrain height at any world (x, z).
   */
  function getHeightAt(x, z) {
    const fx = THREE.MathUtils.clamp((x + TERRAIN_SIZE / 2) / CELL_SIZE, 0, TERRAIN_SEGMENTS);
    const fz = THREE.MathUtils.clamp((z + TERRAIN_SIZE / 2) / CELL_SIZE, 0, TERRAIN_SEGMENTS);

    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const x1 = Math.min(TERRAIN_SEGMENTS, x0 + 1);
    const z1 = Math.min(TERRAIN_SEGMENTS, z0 + 1);
    const tx = fx - x0;
    const tz = fz - z0;

    const pos = geo.attributes.position;
    const h00 = pos.getY(z0 * GRID_COUNT + x0);
    const h10 = pos.getY(z0 * GRID_COUNT + x1);
    const h01 = pos.getY(z1 * GRID_COUNT + x0);
    const h11 = pos.getY(z1 * GRID_COUNT + x1);

    const h0 = h00 * (1 - tx) + h10 * tx;
    const h1 = h01 * (1 - tx) + h11 * tx;
    return h0 * (1 - tz) + h1 * tz;
  }

  /**
   * Applies a terrain brush ('raise' | 'lower' | 'smooth' | 'flatten') at world (wx, wz).
   */
  function applyBrush(mode, wx, wz, radius = 10, strength = 0.45, targetTotalHeight = 0) {
    const minIx = Math.max(0, Math.floor((wx - radius + TERRAIN_SIZE / 2) / CELL_SIZE));
    const maxIx = Math.min(TERRAIN_SEGMENTS, Math.ceil((wx + radius + TERRAIN_SIZE / 2) / CELL_SIZE));
    const minIz = Math.max(0, Math.floor((wz - radius + TERRAIN_SIZE / 2) / CELL_SIZE));
    const maxIz = Math.min(TERRAIN_SEGMENTS, Math.ceil((wz + radius + TERRAIN_SIZE / 2) / CELL_SIZE));

    let snapshot = null;
    if (mode === 'smooth') {
      snapshot = new Float32Array(sculptHeights);
    }

    for (let iz = minIz; iz <= maxIz; iz++) {
      for (let ix = minIx; ix <= maxIx; ix++) {
        const vx = -TERRAIN_SIZE / 2 + ix * CELL_SIZE;
        const vz = -TERRAIN_SIZE / 2 + iz * CELL_SIZE;
        const dist = Math.hypot(vx - wx, vz - wz);
        if (dist > radius) continue;

        // Smooth cosine falloff
        const falloff = 0.5 * (1 + Math.cos((Math.PI * dist) / radius));
        const idx = iz * GRID_COUNT + ix;

        if (mode === 'raise') {
          sculptHeights[idx] += strength * falloff;
        } else if (mode === 'lower') {
          sculptHeights[idx] -= strength * falloff;
        } else if (mode === 'flatten') {
          const desiredSculpt = targetTotalHeight - getWorldSlopeOffset(vx, vz);
          sculptHeights[idx] = THREE.MathUtils.lerp(
            sculptHeights[idx],
            desiredSculpt,
            Math.min(1, falloff * 0.45)
          );
        } else if (mode === 'smooth' && snapshot) {
          let sum = 0;
          let count = 0;
          for (const [dx, dz] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
            [0, 0],
          ]) {
            const nx = THREE.MathUtils.clamp(ix + dx, 0, TERRAIN_SEGMENTS);
            const nz = THREE.MathUtils.clamp(iz + dz, 0, TERRAIN_SEGMENTS);
            sum += snapshot[nz * GRID_COUNT + nx];
            count++;
          }
          const avg = sum / count;
          sculptHeights[idx] = THREE.MathUtils.lerp(sculptHeights[idx], avg, falloff * 0.6);
        }
        sculptHeights[idx] = THREE.MathUtils.clamp(sculptHeights[idx], -14, 28);
      }
    }

    rebuildVertices();
  }

  function setSlope(sx, sz) {
    slopeX = sx;
    slopeZ = sz;
    rebuildVertices();
  }

  function resetFlat() {
    sculptHeights.fill(0);
    slopeX = 0;
    slopeZ = 0;
    rebuildVertices();
  }

  function setGridVisible(visible) {
    gridOverlay.visible = visible;
  }

  function setXray(enabled) {
    xrayEnabled = enabled;
    terrainMat.transparent = enabled;
    terrainMat.opacity = enabled ? 0.28 : 1.0;
    terrainMat.depthWrite = !enabled;
    terrainMat.needsUpdate = true;
  }

  function updateBrushIndicator(visible, wx = 0, wz = 0, radius = 10) {
    brushRing.visible = visible;
    if (!visible) return;
    const h = getHeightAt(wx, wz);
    brushRing.position.set(wx, h + 0.14, wz);
    brushRing.scale.set(radius, radius, 1);
  }

  function serialize() {
    // Compactly round sculpt heights to 2 decimals; omit if completely flat
    const rounded = Array.from(sculptHeights, (v) => Number(v.toFixed(2)));
    const hasSculpt = rounded.some((v) => Math.abs(v) > 0.01);
    return {
      slopeX,
      slopeZ,
      sculptHeights: hasSculpt ? rounded : null,
    };
  }

  function deserialize(data) {
    if (!data) {
      resetFlat();
      return;
    }
    slopeX = Number(data.slopeX) || 0;
    slopeZ = Number(data.slopeZ) || 0;
    if (Array.isArray(data.sculptHeights) && data.sculptHeights.length === vertexCount) {
      for (let i = 0; i < vertexCount; i++) {
        sculptHeights[i] = Number(data.sculptHeights[i]) || 0;
      }
    } else {
      sculptHeights.fill(0);
    }
    rebuildVertices();
  }

  return {
    terrainGroup,
    terrainMesh,
    terrainMat,
    getHeightAt,
    applyBrush,
    setSlope,
    getSlope: () => ({ slopeX, slopeZ }),
    resetFlat,
    setGridVisible,
    setXray,
    isXray: () => xrayEnabled,
    updateBrushIndicator,
    serialize,
    deserialize,
  };
}
