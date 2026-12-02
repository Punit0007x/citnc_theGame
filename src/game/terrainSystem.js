import * as THREE from 'three';

export const TERRAIN_SEGMENTS = 100;
const GRID_COUNT = TERRAIN_SEGMENTS + 1; // 101

/**
 * SimCity-style sculptable & slopable ground plane with dynamic ground size (200m/400m/600m),
 * Raise/Lower/Smooth/Flatten brushes, Slope X/Z grade, grid overlay, and serialization.
 */
export function createTerrainSystem(scene) {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'SimCityTerrain';

  let terrainSize = 200;
  let cellSize = terrainSize / TERRAIN_SEGMENTS;

  const geo = new THREE.PlaneGeometry(
    terrainSize,
    terrainSize,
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

  let slopeX = 0;
  let slopeZ = 0;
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
    cellSize = terrainSize / TERRAIN_SEGMENTS;
    const pos = geo.attributes.position;
    const col = geo.attributes.color;

    for (let iz = 0; iz < GRID_COUNT; iz++) {
      for (let ix = 0; ix < GRID_COUNT; ix++) {
        const idx = iz * GRID_COUNT + ix;
        const x = -terrainSize / 2 + ix * cellSize;
        const z = -terrainSize / 2 + iz * cellSize;
        const h = sculptHeights[idx] + getWorldSlopeOffset(x, z);
        pos.setXYZ(idx, x, h, z);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geo.computeBoundingBox();

    const norm = geo.attributes.normal;
    for (let i = 0; i < vertexCount; i++) {
      const h = pos.getY(i);
      const ny = norm.getY(i);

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

  function getHeightAt(x, z) {
    const fx = THREE.MathUtils.clamp((x + terrainSize / 2) / cellSize, 0, TERRAIN_SEGMENTS);
    const fz = THREE.MathUtils.clamp((z + terrainSize / 2) / cellSize, 0, TERRAIN_SEGMENTS);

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

  function getNormalAt(x, z) {
    const eps = Math.max(1.0, cellSize * 0.5);
    const hL = getHeightAt(x - eps, z);
    const hR = getHeightAt(x + eps, z);
    const hD = getHeightAt(x, z - eps);
    const hU = getHeightAt(x, z + eps);
    return new THREE.Vector3(hL - hR, eps * 2, hD - hU).normalize();
  }

  function applyBrush(mode, wx, wz, radius = 10, strength = 0.45, targetTotalHeight = 0) {
    const minIx = Math.max(0, Math.floor((wx - radius + terrainSize / 2) / cellSize));
    const maxIx = Math.min(TERRAIN_SEGMENTS, Math.ceil((wx + radius + terrainSize / 2) / cellSize));
    const minIz = Math.max(0, Math.floor((wz - radius + terrainSize / 2) / cellSize));
    const maxIz = Math.min(TERRAIN_SEGMENTS, Math.ceil((wz + radius + terrainSize / 2) / cellSize));

    let snapshot = null;
    if (mode === 'smooth') snapshot = new Float32Array(sculptHeights);

    for (let iz = minIz; iz <= maxIz; iz++) {
      for (let ix = minIx; ix <= maxIx; ix++) {
        const vx = -terrainSize / 2 + ix * cellSize;
        const vz = -terrainSize / 2 + iz * cellSize;
        const dist = Math.hypot(vx - wx, vz - wz);
        if (dist > radius) continue;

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
          sculptHeights[idx] = THREE.MathUtils.lerp(sculptHeights[idx], sum / count, falloff * 0.6);
        }
        sculptHeights[idx] = THREE.MathUtils.clamp(sculptHeights[idx], -14, 28);
      }
    }

    rebuildVertices();
  }

  function setSize(newSize) {
    terrainSize = THREE.MathUtils.clamp(Number(newSize) || 200, 100, 1000);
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
    const rounded = Array.from(sculptHeights, (v) => Number(v.toFixed(2)));
    const hasSculpt = rounded.some((v) => Math.abs(v) > 0.01);
    return {
      size: terrainSize,
      slopeX,
      slopeZ,
      sculptHeights: hasSculpt ? rounded : null,
    };
  }

  function deserialize(data) {
    if (!data) {
      terrainSize = 200;
      resetFlat();
      return;
    }
    terrainSize = Number(data.size) || 200;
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
    getNormalAt,
    applyBrush,
    setSize,
    getSize: () => terrainSize,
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
