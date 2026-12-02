import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';
import { FLOOR_LEVELS } from './building/constants.js';
import { createMaterials } from './building/materials.js';
import { attachMainBuildingSteps } from './building/campus.js';
import {
  buildBasementFloor,
  buildFloor1,
  buildFloor2,
  buildFloor3,
} from './building/floors.js';
import { buildRoof } from './building/roof.js';
import { createPlayerCharacter } from './game/playerController.js';
import { createTerrainSystem } from './game/terrainSystem.js';
import { createSandboxEditor } from './game/sandboxEditor.js';

const canvas = document.getElementById('scene-canvas');

const scene = new THREE.Scene();
const DAY_SKY = new THREE.Color(0xcce4f6);
const NIGHT_SKY = new THREE.Color(0x0b1220);
scene.background = DAY_SKY.clone();
scene.fog = new THREE.FogExp2(DAY_SKY.getHex(), 0.0025);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.2,
  450
);
camera.position.set(-12, 5.2, 74);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(-12, 2.0, 56);
controls.minDistance = 4;
controls.maxDistance = 210;
controls.maxPolarAngle = Math.PI * 0.62;

// Lighting
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x475569, 0.88);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
sunLight.position.set(45, 68, 42);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 230;
sunLight.shadow.camera.left = -100;
sunLight.shadow.camera.right = 100;
sunLight.shadow.camera.top = 100;
sunLight.shadow.camera.bottom = -100;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.45);
fillLight.position.set(-40, 24, 34);
scene.add(fillLight);

// Exportable Root
const exportRoot = new THREE.Group();
exportRoot.name = 'CITNC_Campus_Export';
scene.add(exportRoot);

const materials = createMaterials();
const roomHitboxes = [];
const cutawayList = [];
const nightLights = [];
const lampBulbs = [];
const gates = [];

// Sculptable & Slopable SimCity Terrain Plane
const terrainSystem = createTerrainSystem(scene);
exportRoot.add(terrainSystem.terrainGroup);

// Main CITNC Building (3F + B1 + Steps/Ramp/Flagpole)
const buildingRoot = new THREE.Group();
buildingRoot.name = 'CITNC_MainBuilding';
exportRoot.add(buildingRoot);

const floorGroups = {
  b1: buildBasementFloor(materials, roomHitboxes, cutawayList, nightLights),
  f1: buildFloor1(materials, roomHitboxes, cutawayList, nightLights),
  f2: buildFloor2(materials, roomHitboxes, cutawayList, nightLights),
  f3: buildFloor3(materials, roomHitboxes, cutawayList, nightLights),
  roof: buildRoof(materials, roomHitboxes),
};

const floorOrder = ['b1', 'f1', 'f2', 'f3', 'roof'];
const floorTargetY = {};

for (const id of floorOrder) {
  const grp = floorGroups[id];
  const baseY = FLOOR_LEVELS[id].baseY;
  grp.position.y = baseY;
  floorTargetY[id] = baseY;
  buildingRoot.add(grp);
}
attachMainBuildingSteps(buildingRoot, materials);

// Walkable Player Character
const player = createPlayerCharacter();
scene.add(player.root);

// State
const state = {
  mode: 'walk', // 'walk' | 'orbit' | 'top' | 'builder'
  activeFloor: 'all',
  explodeRatio: 0,
  isNight: false,
  groundXray: false,
  cutaway: false,
  selectedRoom: null,
};

let cameraAnim = null;
let currentNearbyGate = null;

function flyCameraTo(pos, target) {
  cameraAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...target),
    progress: 0,
  };
}

controls.addEventListener('start', () => {
  cameraAnim = null;
});

function updateFloorLayout() {
  const activeIdx =
    state.activeFloor === 'all' ? 99 : FLOOR_LEVELS[state.activeFloor].index;

  for (const id of floorOrder) {
    const lvl = FLOOR_LEVELS[id];
    const grp = floorGroups[id];
    grp.visible = state.activeFloor === 'all' || lvl.index <= activeIdx;
    const explodeOffset = state.explodeRatio * (lvl.index + 1) * 4.5;
    floorTargetY[id] = lvl.baseY + explodeOffset;
  }
}

function setGroundXray(enabled) {
  state.groundXray = enabled;
  terrainSystem.setXray(enabled);
  document.getElementById('btn-ground-xray').classList.toggle('active', enabled);
  document.getElementById('xray-label').textContent = enabled ? 'Ground: X-Ray' : 'Ground: Solid';
}

function setCutaway(enabled) {
  state.cutaway = enabled;
  for (const obj of cutawayList) {
    obj.visible = !enabled;
  }
  document.getElementById('btn-cutaway').classList.toggle('active', enabled);
  document.getElementById('cutaway-label').textContent = enabled ? 'Cutaway: On' : 'Cutaway: Off';
}

function setNightMode(enabled) {
  state.isNight = enabled;
  const targetSky = enabled ? NIGHT_SKY : DAY_SKY;
  scene.background.copy(targetSky);
  scene.fog.color.copy(targetSky);

  sunLight.intensity = enabled ? 0.22 : 1.9;
  hemiLight.intensity = enabled ? 0.3 : 0.88;
  fillLight.intensity = enabled ? 0.15 : 0.45;

  for (const nl of nightLights) {
    nl.light.intensity = enabled ? nl.maxIntensity : 0;
    nl.fixtureMat.emissiveIntensity = enabled ? 1.5 : 0.35;
  }
  for (const bulb of lampBulbs) {
    bulb.emissiveIntensity = enabled ? 1.8 : 0.15;
  }

  document.getElementById('lighting-icon').textContent = enabled ? '🌙' : '☀️';
  document.getElementById('lighting-label').textContent = enabled ? 'Night Campus' : 'Daylight';
  document.getElementById('btn-day-night').classList.toggle('active', enabled);
}

// UI Refs
const roomView = document.getElementById('room-inspector-view');
const sbView = document.getElementById('sandbox-inspector-view');
const sbName = document.getElementById('sb-selected-name');
const sbHint = document.getElementById('sb-selected-hint');
const sbFields = document.getElementById('sb-transform-fields');
const sbActions = document.getElementById('sb-selected-actions');
const sbX = document.getElementById('sb-x');
const sbZ = document.getElementById('sb-z');
const sbRot = document.getElementById('sb-rot');
const sbScale = document.getElementById('sb-scale');
const sbWaterFields = document.getElementById('sb-water-fields');
const sbWaterW = document.getElementById('sb-water-w');
const sbWaterD = document.getElementById('sb-water-d');
const entityCountEl = document.getElementById('entity-count');
const saveStatusEl = document.getElementById('save-status');

const slopeXSlider = document.getElementById('slope-x-slider');
const slopeZSlider = document.getElementById('slope-z-slider');
const slopeXVal = document.getElementById('slope-x-value');
const slopeZVal = document.getElementById('slope-z-value');

function setStatus(msg) {
  saveStatusEl.textContent = msg;
}

function syncGroundSizeUI() {
  const size = terrainSystem.getSize();
  document.getElementById('ground-size-value').textContent = `${size} × ${size}m`;
  document.querySelectorAll('[data-ground-size]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.groundSize) === size);
  });

  // Expand camera, shadows, and fog proportionally to ground size
  const half = size / 2;
  camera.far = Math.max(450, size * 2.2);
  camera.updateProjectionMatrix();
  controls.maxDistance = Math.max(210, size * 1.15);
  sunLight.shadow.camera.left = -half;
  sunLight.shadow.camera.right = half;
  sunLight.shadow.camera.top = half;
  sunLight.shadow.camera.bottom = -half;
  sunLight.shadow.camera.far = Math.max(230, size * 1.2);
  sunLight.shadow.camera.updateProjectionMatrix();
  scene.fog.density = size >= 400 ? 0.0012 : 0.0025;
}

function syncSlopeSliders() {
  const { slopeX, slopeZ } = terrainSystem.getSlope();
  slopeXSlider.value = String(slopeX);
  slopeZSlider.value = String(slopeZ);
  slopeXVal.textContent = `${slopeX}%`;
  slopeZVal.textContent = `${slopeZ}%`;
  syncGroundSizeUI();
}

// SimCity Sandbox Engine
const sandbox = createSandboxEditor({
  scene,
  exportRoot,
  materials,
  camera,
  canvas,
  orbitControls: controls,
  terrainSystem,
  mainBuildingRoot: buildingRoot,
  gatesList: gates,
  lampBulbs,
  roomHitboxes,
  playerRoot: player.root,
  getEnvState: () => ({
    isNight: state.isNight,
    groundXray: state.groundXray,
    cutaway: state.cutaway,
    activeFloor: state.activeFloor,
    explodeRatio: state.explodeRatio,
  }),
  applyEnvState: (env) => {
    if (env.isNight !== undefined) setNightMode(env.isNight);
    if (env.groundXray !== undefined) setGroundXray(env.groundXray);
    if (env.cutaway !== undefined) setCutaway(env.cutaway);
    if (env.activeFloor !== undefined) selectFloorButton(env.activeFloor);
    if (env.explodeRatio !== undefined) {
      state.explodeRatio = env.explodeRatio;
      const pct = Math.round(env.explodeRatio * 100);
      explodeSlider.value = String(pct);
      explodeVal.textContent = `${pct}%`;
      updateFloorLayout();
    }
    syncSlopeSliders();
  },
  onStateChanged: ({ activeTool, gizmoMode, snapEnabled, gridVisible, selectedEntity, entityCount }) => {
    entityCountEl.textContent = String(entityCount);
    syncSlopeSliders();

    document.querySelectorAll('.tool-btn[data-tool]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === activeTool);
    });
    document.getElementById('gizmo-translate').classList.toggle('active', gizmoMode === 'translate');
    document.getElementById('gizmo-rotate').classList.toggle('active', gizmoMode === 'rotate');
    document.getElementById('gizmo-scale').classList.toggle('active', gizmoMode === 'scale');

    const snapBtn = document.getElementById('btn-snap-toggle');
    snapBtn.classList.toggle('active', snapEnabled);
    snapBtn.textContent = snapEnabled ? '🧲 Snap: 2m' : '🧲 Snap: Free';

    document.getElementById('btn-toggle-grid').textContent = gridVisible ? '▦ Grid: On' : '▦ Grid: Off';

    if (selectedEntity) {
      sbName.textContent = selectedEntity.label;
      sbHint.textContent = 'Drag 3D gizmo or edit coordinates below. Everything snaps to ground slope.';
      sbFields.classList.remove('hidden');
      sbActions.classList.remove('hidden');
      document.getElementById('sb-btn-dup').disabled = selectedEntity.type === 'main_building';

      sbX.value = selectedEntity.mesh.position.x.toFixed(1);
      sbZ.value = selectedEntity.mesh.position.z.toFixed(1);
      sbRot.value = Math.round(THREE.MathUtils.radToDeg(selectedEntity.mesh.rotation.y));
      sbScale.value = selectedEntity.mesh.scale.x.toFixed(2);

      if (selectedEntity.type === 'water') {
        const ws = selectedEntity.mesh.userData.waterSize || { width: 22, depth: 14 };
        sbWaterW.value = String(ws.width);
        sbWaterD.value = String(ws.depth);
        sbWaterFields.classList.remove('hidden');
      } else {
        sbWaterFields.classList.add('hidden');
      }
    } else {
      sbName.textContent = activeTool.startsWith('terrain_')
        ? `Terrain Brush: ${activeTool.replace('terrain_', '').toUpperCase()}`
        : activeTool === 'water'
        ? 'Place Custom Water Body'
        : 'Click ground or object';
      sbHint.textContent = activeTool.startsWith('terrain_')
        ? 'Click and drag across the green ground to raise, lower, smooth slopes, or flatten terrain!'
        : activeTool === 'water'
        ? 'Set custom Width & Depth below, then click the ground (or carve a basin with Lower first!) to place water.'
        : 'Click any building/road to move it, or pick an item below to place anywhere on the ground.';
      sbFields.classList.add('hidden');
      sbActions.classList.add('hidden');

      if (activeTool === 'water') {
        const dw = sandbox.getDefaultWaterSize();
        sbWaterW.value = String(dw.width);
        sbWaterD.value = String(dw.depth);
        sbWaterFields.classList.remove('hidden');
      } else {
        sbWaterFields.classList.add('hidden');
      }
    }
    setStatus(`Auto-saved (${entityCount} items)`);
  },
});

entityCountEl.textContent = String(sandbox.getEntityCount());
syncSlopeSliders();

function setMode(mode) {
  state.mode = mode;
  document.getElementById('btn-mode-walk').classList.toggle('active', mode === 'walk');
  document.getElementById('btn-mode-orbit').classList.toggle('active', mode === 'orbit');
  document.getElementById('btn-mode-top').classList.toggle('active', mode === 'top');
  document.getElementById('btn-mode-builder').classList.toggle('active', mode === 'builder');

  const isBuilder = mode === 'builder';
  document.getElementById('builder-dock').classList.toggle('hidden', !isBuilder);
  roomView.classList.toggle('hidden', isBuilder);
  sbView.classList.toggle('hidden', !isBuilder);
  sandbox.setEnabled(isBuilder);

  if (mode === 'top') {
    flyCameraTo([0, 150, 8], [0, 0, 8]);
  } else if (mode === 'walk') {
    const p = player.root.position;
    flyCameraTo([p.x, p.y + 4.8, p.z + 10], [p.x, p.y + 1.8, p.z - 4]);
  } else if (mode === 'builder') {
    flyCameraTo([-12, 65, 68], [0, 2, 10]);
  }
}

// Mode Buttons
document.getElementById('btn-mode-walk').addEventListener('click', () => setMode('walk'));
document.getElementById('btn-mode-orbit').addEventListener('click', () => setMode('orbit'));
document.getElementById('btn-mode-top').addEventListener('click', () => setMode('top'));
document.getElementById('btn-mode-builder').addEventListener('click', () =>
  setMode(state.mode === 'builder' ? 'orbit' : 'builder')
);

// Ground Slope Sliders & Plane Controls
function onSlopeInput() {
  const sx = Number(slopeXSlider.value);
  const sz = Number(slopeZSlider.value);
  terrainSystem.setSlope(sx, sz);
  sandbox.snapAllEntitiesToTerrain();
  slopeXVal.textContent = `${sx}%`;
  slopeZVal.textContent = `${sz}%`;
  sandbox.autoSave();
}
slopeXSlider.addEventListener('input', onSlopeInput);
slopeZSlider.addEventListener('input', onSlopeInput);

document.getElementById('btn-flatten-ground').addEventListener('click', () => {
  terrainSystem.resetFlat();
  sandbox.snapAllEntitiesToTerrain();
  syncSlopeSliders();
  sandbox.autoSave();
  setStatus('Ground flattened to 0°');
});

document.querySelectorAll('[data-ground-size]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const newSize = Number(btn.dataset.groundSize);
    terrainSystem.setSize(newSize);
    sandbox.snapAllEntitiesToTerrain();
    syncGroundSizeUI();
    sandbox.autoSave();
    setStatus(`Ground resized to ${newSize} × ${newSize}m (saved locally)`);
  });
});

document.getElementById('btn-toggle-grid').addEventListener('click', () => {
  const curr = document.getElementById('btn-toggle-grid').textContent.includes('On');
  sandbox.setGridVisible(!curr);
});

document.getElementById('btn-blank-plane').addEventListener('click', () => {
  sandbox.loadBlankPlane(true);
  setMode('builder');
  flyCameraTo([0, 58, 62], [0, 0, 0]);
  setStatus('Blank SimCity plane ready — place buildings anywhere!');
});

document.getElementById('btn-reset-campus').addEventListener('click', () => {
  sandbox.loadDefaultLayout(true);
  syncSlopeSliders();
  setStatus('Restored default CITNC Campus');
});

// Floor Explorer
const floorBtns = document.querySelectorAll('.floor-btn');
function selectFloorButton(floorId) {
  floorBtns.forEach((b) => b.classList.toggle('active', b.dataset.floor === floorId));
  state.activeFloor = floorId;
  updateFloorLayout();
}

floorBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectFloorButton(btn.dataset.floor);
    if (state.mode === 'walk') setMode('orbit');
    const mp = buildingRoot.position;
    if (state.activeFloor === 'b1') {
      setGroundXray(true);
      flyCameraTo([mp.x - 20, mp.y + 14, mp.z + 34], [mp.x, mp.y - 1.0, mp.z + 2]);
    } else if (state.activeFloor === 'f1') {
      flyCameraTo([mp.x - 20, mp.y + 18, mp.z + 36], [mp.x, mp.y + 3.0, mp.z + 2]);
    } else if (state.activeFloor === 'f2') {
      flyCameraTo([mp.x - 20, mp.y + 22, mp.z + 36], [mp.x, mp.y + 7.2, mp.z + 2]);
    } else if (state.activeFloor === 'f3') {
      flyCameraTo([mp.x - 20, mp.y + 26, mp.z + 36], [mp.x, mp.y + 11.4, mp.z + 2]);
    } else if (state.activeFloor === 'roof') {
      flyCameraTo([mp.x - 22, mp.y + 30, mp.z + 38], [mp.x, mp.y + 14.8, mp.z + 2]);
    } else {
      setGroundXray(false);
    }
    sandbox.autoSave();
  });
});

const explodeSlider = document.getElementById('explode-slider');
const explodeVal = document.getElementById('explode-value');
explodeSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.explodeRatio = pct / 100;
  explodeVal.textContent = `${pct}%`;
  if (pct > 0 && !state.groundXray) setGroundXray(true);
  updateFloorLayout();
  sandbox.autoSave();
});

document.getElementById('btn-day-night').addEventListener('click', () => {
  setNightMode(!state.isNight);
  sandbox.autoSave();
});
document.getElementById('btn-ground-xray').addEventListener('click', () => {
  setGroundXray(!state.groundXray);
  sandbox.autoSave();
});
document.getElementById('btn-cutaway').addEventListener('click', () => {
  setCutaway(!state.cutaway);
  sandbox.autoSave();
});

// Sandbox Toolbar Wiring
document.querySelectorAll('.tool-btn[data-tool]').forEach((btn) => {
  btn.addEventListener('click', () => sandbox.setTool(btn.dataset.tool));
});
document.getElementById('gizmo-translate').addEventListener('click', () => {
  sandbox.setTool('select');
  sandbox.setGizmoMode('translate');
});
document.getElementById('gizmo-rotate').addEventListener('click', () => {
  sandbox.setTool('select');
  sandbox.setGizmoMode('rotate');
});
document.getElementById('gizmo-scale').addEventListener('click', () => {
  sandbox.setTool('select');
  sandbox.setGizmoMode('scale');
});
document.getElementById('btn-snap-toggle').addEventListener('click', () => {
  const isSnap = document.getElementById('btn-snap-toggle').classList.contains('active');
  sandbox.setSnapEnabled(!isSnap);
});
document.getElementById('brush-radius-slider').addEventListener('input', (e) => {
  sandbox.setBrushRadius(Number(e.target.value));
});

for (const inp of [sbX, sbZ, sbRot, sbScale]) {
  inp.addEventListener('change', () => {
    sandbox.updateTransformCoords(
      Number(sbX.value) || 0,
      Number(sbZ.value) || 0,
      Number(sbRot.value) || 0,
      Number(sbScale.value) || 1
    );
  });
}

for (const winp of [sbWaterW, sbWaterD]) {
  winp.addEventListener('change', () => {
    const w = Number(sbWaterW.value) || 22;
    const d = Number(sbWaterD.value) || 14;
    const sel = sandbox.getSelected();
    if (sel && sel.type === 'water') {
      sandbox.updateSelectedWaterSize(w, d);
    } else {
      sandbox.setDefaultWaterSize(w, d);
    }
  });
}
document.getElementById('sb-btn-dup').addEventListener('click', () => sandbox.duplicateSelected());
document.getElementById('sb-btn-del').addEventListener('click', () => sandbox.deleteSelected());

// Save Slots & JSON / GLB Controls
document.querySelectorAll('[data-save-slot]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slot = btn.dataset.saveSlot;
    const ts = sandbox.saveToSlot(slot);
    setStatus(ts ? `Saved Slot ${slot} at ${new Date(ts).toLocaleTimeString()}` : 'Save failed');
  });
});
document.querySelectorAll('[data-load-slot]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slot = btn.dataset.loadSlot;
    const ok = sandbox.loadFromSlot(slot);
    setStatus(ok ? `Loaded Slot ${slot}` : `Slot ${slot} is empty`);
  });
});

document.getElementById('btn-save-to-code').addEventListener('click', async () => {
  setStatus('Saving state into code...');
  const res = await sandbox.saveToCode();
  if (res.ok) {
    setStatus('Saved to src/data/savedCampusState.json — ready to git push!');
  } else {
    setStatus('Downloaded savedCampusState.json (run npm run dev to write directly)');
  }
});

document.getElementById('btn-load-from-code').addEventListener('click', () => {
  const src = sandbox.loadFromCode();
  syncSlopeSliders();
  setStatus(
    src === 'code'
      ? 'Loaded committed state from src/data/savedCampusState.json'
      : 'Reset to default CITNC layout (no saved code state yet)'
  );
});

document.getElementById('btn-export-json').addEventListener('click', () => {
  sandbox.exportJSON();
  setStatus('Exported citnc-campus-layout.json');
});

const importInput = document.getElementById('input-import-json');
document.getElementById('btn-import-json').addEventListener('click', () => importInput.click());
importInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const ok = await sandbox.importJSONFile(file);
  setStatus(ok ? `Loaded ${file.name}` : 'Invalid JSON layout file');
  importInput.value = '';
});

document.getElementById('btn-export-glb').addEventListener('click', () => {
  sandbox.exportGLB('citnc-campus.glb');
  setStatus('Exported citnc-campus.glb for UE5');
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'm') setMode(state.mode === 'top' ? 'walk' : 'top');
  if (k === 'b') setMode(state.mode === 'builder' ? 'walk' : 'builder');
  if (sandbox.isEnabled()) {
    if (k === 'g') {
      sandbox.setTool('select');
      sandbox.setGizmoMode('translate');
    } else if (k === 'r') {
      if (sandbox.getSelected()) {
        sandbox.setTool('select');
        sandbox.setGizmoMode('rotate');
      } else {
        sandbox.rotateTool();
      }
    } else if (k === 's' && e.altKey) {
      sandbox.setTool('select');
      sandbox.setGizmoMode('scale');
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && sandbox.getSelected()) {
      sandbox.deleteSelected();
    } else if (k === 'd' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      sandbox.duplicateSelected();
    }
  }
  if (k === 'e' && currentNearbyGate) {
    const curr =
      currentNearbyGate.userData.manualOpen !== undefined
        ? currentNearbyGate.userData.manualOpen
        : currentNearbyGate.userData.openProgress > 0.5;
    currentNearbyGate.userData.manualOpen = !curr;
  }
});

// Room Inspection Raycasting
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('hover-tooltip');
const roomBadge = document.getElementById('room-floor-badge');
const roomTitle = document.getElementById('room-title');
const roomDesc = document.getElementById('room-desc');
const roomMeta = document.getElementById('room-meta');
const gatePrompt = document.getElementById('gate-prompt');

let hoveredHitbox = null;
let pointerDownPos = { x: 0, y: 0 };

function getVisibleHitboxes() {
  return roomHitboxes.filter((h) => h.parent && h.parent.visible);
}

canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointermove', (e) => {
  if (sandbox.isEnabled()) {
    tooltip.classList.add('hidden');
    canvas.style.cursor = 'crosshair';
    return;
  }
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getVisibleHitboxes(), false);

  if (hoveredHitbox && hoveredHitbox !== hits[0]?.object) {
    hoveredHitbox.material.opacity = hoveredHitbox === state.selectedRoom ? 0.16 : 0;
  }

  if (hits.length > 0) {
    const hit = hits[0].object;
    hoveredHitbox = hit;
    if (hit !== state.selectedRoom) hit.material.opacity = 0.09;
    tooltip.textContent = hit.userData.roomInfo.name;
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.remove('hidden');
    canvas.style.cursor = 'pointer';
  } else {
    hoveredHitbox = null;
    tooltip.classList.add('hidden');
    canvas.style.cursor = 'grab';
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (sandbox.isEnabled()) return;
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 5) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getVisibleHitboxes(), false);

  if (hits.length > 0) {
    if (state.selectedRoom) state.selectedRoom.material.opacity = 0;
    const hit = hits[0].object;
    state.selectedRoom = hit;
    hit.material.opacity = 0.16;

    const info = hit.userData.roomInfo;
    roomBadge.textContent = info.floorLabel;
    roomTitle.textContent = info.name;
    roomDesc.textContent = info.description;
    roomMeta.innerHTML = `
      <span class="meta-chip">👥 ${info.capacity}</span>
      <span class="meta-chip">📐 ${info.area}</span>
    `;
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
const prevPlayerPos = player.root.position.clone();
let totalElapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  totalElapsed += dt;

  // Gentle water surface shimmer on any custom water bodies
  for (const ent of sandbox.getEntities()) {
    if (ent.type === 'water' && ent.mesh.userData.waterMesh) {
      ent.mesh.userData.waterMesh.position.y =
        0.18 + Math.sin(totalElapsed * 2.2 + ent.mesh.position.x * 0.2) * 0.025;
    }
  }

  for (const id of floorOrder) {
    const grp = floorGroups[id];
    const diff = floorTargetY[id] - grp.position.y;
    if (Math.abs(diff) > 0.002) {
      grp.position.y += diff * Math.min(1, dt * 8);
    } else {
      grp.position.y = floorTargetY[id];
    }
  }

  const { nearbyGate } = player.update(
    dt,
    camera,
    gates,
    state.mode,
    terrainSystem.getHeightAt,
    buildingRoot,
    terrainSystem.getSize()
  );
  currentNearbyGate = nearbyGate;
  if (nearbyGate) {
    gatePrompt.textContent = `🚧 ${nearbyGate.name} · Barrier Open (Press E to toggle)`;
    gatePrompt.classList.remove('hidden');
  } else {
    gatePrompt.classList.add('hidden');
  }

  const deltaPos = player.root.position.clone().sub(prevPlayerPos);
  if (state.mode === 'walk' && deltaPos.lengthSq() > 0) {
    camera.position.add(deltaPos);
    controls.target.add(deltaPos);
  }
  prevPlayerPos.copy(player.root.position);

  if (cameraAnim) {
    cameraAnim.progress = Math.min(1, cameraAnim.progress + dt * 2.0);
    const t = 1 - Math.pow(1 - cameraAnim.progress, 3);
    camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, t);
    controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, t);
    if (cameraAnim.progress >= 1) cameraAnim = null;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
