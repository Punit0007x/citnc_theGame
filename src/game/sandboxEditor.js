import * as THREE from 'three';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { getDefaultCampusEntities } from '../building/campus.js';
import savedCodeState from '../data/savedCampusState.json';
import {
  createCampusGate,
  createCanteenBuilding,
  createCar,
  createCollegeBus,
  createCompoundWall,
  createFootpath,
  createGrassField,
  createHostelBuilding,
  createLamppost,
  createMudRoad,
  createPlazaPad,
  createRoadSegment,
  createShedBuilding,
  createShrub,
  createTree,
  createWaterBody,
  populateWaterBody,
} from '../building/prefabs.js';

const AUTOSAVE_KEY = 'citnc_sandbox_autosave_v3';
const SLOT_PREFIX = 'citnc_sandbox_slot_';

const TERRAIN_TOOLS = new Set([
  'terrain_raise',
  'terrain_lower',
  'terrain_smooth',
  'terrain_flatten',
]);

/**
 * SimCity-style Campus Sandbox + Terrain Slope Sculptor + Save State Engine.
 */
export function createSandboxEditor({
  scene,
  exportRoot,
  materials,
  camera,
  canvas,
  orbitControls,
  terrainSystem,
  mainBuildingRoot,
  gatesList,
  lampBulbs,
  roomHitboxes,
  playerRoot,
  getEnvState,
  applyEnvState,
  onStateChanged,
}) {
  const entitiesRoot = new THREE.Group();
  entitiesRoot.name = 'SandboxCampusEntities';
  exportRoot.add(entitiesRoot);

  const transformControls = new TransformControls(camera, canvas);
  transformControls.setSize(0.85);
  const gizmoHelper = transformControls.getHelper();
  gizmoHelper.visible = false;
  scene.add(gizmoHelper);

  let selectionBox = null;
  let enabled = false;
  let activeTool = 'select';
  let gizmoMode = 'translate';
  let snapEnabled = true;
  let gridVisible = true;
  let spawnYaw = 0;
  let ghostMesh = null;
  let selectedEntity = null;
  let isDraggingGizmo = false;
  let isSculpting = false;
  let flattenTargetHeight = 0;
  let brushRadius = 12;
  let brushStrength = 0.45;
  let defaultWaterSize = { width: 22, depth: 14 };

  const UP_AXIS = new THREE.Vector3(0, 1, 0);
  const entities = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function snapMeshToTerrain(mesh) {
    if (!mesh) return;
    mesh.position.y = terrainSystem.getHeightAt(mesh.position.x, mesh.position.z);
    if (mesh.userData.tiltContainer) {
      const worldN = terrainSystem.getNormalAt(mesh.position.x, mesh.position.z);
      const localN = worldN.clone().applyAxisAngle(UP_AXIS, -mesh.rotation.y);
      mesh.userData.tiltContainer.quaternion.setFromUnitVectors(UP_AXIS, localN);
    }
  }

  function applySnapSettings() {
    if (snapEnabled) {
      transformControls.setTranslationSnap(2.0);
      transformControls.setRotationSnap(THREE.MathUtils.degToRad(15));
      transformControls.setScaleSnap(0.1);
    } else {
      transformControls.setTranslationSnap(null);
      transformControls.setRotationSnap(null);
      transformControls.setScaleSnap(null);
    }
  }
  applySnapSettings();

  transformControls.addEventListener('dragging-changed', (event) => {
    isDraggingGizmo = event.value;
    orbitControls.enabled = !event.value;
    if (!event.value && selectedEntity) {
      snapMeshToTerrain(selectedEntity.mesh);
      updateSelectionBox();
      autoSave();
      notify();
    }
  });

  transformControls.addEventListener('objectChange', () => {
    if (selectedEntity && (gizmoMode === 'translate' || gizmoMode === 'rotate')) {
      snapMeshToTerrain(selectedEntity.mesh);
    }
    updateSelectionBox();
    notify();
  });

  function buildMeshForSpec(type, props = {}) {
    switch (type) {
      case 'gate':
        return createCampusGate(materials, props.gateTitle || 'CAMPUS GATE');
      case 'road':
        return createRoadSegment(materials, props.length || 16, props.width || 8.5);
      case 'mud_road':
        return createMudRoad(materials, props.length || 16, props.width || 6.2);
      case 'footpath':
        return createFootpath(materials, props.length || 14, props.width || 2.6);
      case 'water':
        return createWaterBody(
          materials,
          props.width || defaultWaterSize.width,
          props.depth || defaultWaterSize.depth
        );
      case 'plaza':
        return createPlazaPad(materials, props.width || 24, props.depth || 14);
      case 'tree':
        return createTree(materials);
      case 'grass':
        return createGrassField(materials);
      case 'shed':
        return createShedBuilding(materials);
      case 'hostel':
        return createHostelBuilding(materials);
      case 'canteen':
        return createCanteenBuilding(materials);
      case 'bus':
        return createCollegeBus(materials);
      case 'car':
        return createCar(props.color ?? 0xd1d5db);
      case 'wall':
        return createCompoundWall(materials, props.length || 16);
      case 'lamp':
        return createLamppost(materials, lampBulbs);
      case 'shrub':
        return createShrub(props.color ?? 0x6b1d24, 0.85);
      default:
        return null;
    }
  }

  function getLabelForType(type, props = {}) {
    const map = {
      main_building: 'CITNC Main Hall (3F + B1)',
      gate: props.gateTitle || 'Campus Gate',
      road: 'Asphalt Road Segment',
      mud_road: 'Mud / Dirt Road',
      footpath: 'Stone Footpath',
      water: 'Custom Water Body',
      plaza: 'Paver Plaza Pad',
      tree: 'Campus Tree',
      grass: 'Sports Grass Field',
      shed: 'Workshop / Bus Shed',
      hostel: '4-Floor Hostel Building',
      canteen: 'Sloped-Roof Canteen',
      bus: 'Yellow College Bus',
      car: 'Parked Car',
      wall: 'Perimeter Compound Wall',
      lamp: 'Campus Lamppost',
      shrub: 'Landscape Shrub',
    };
    return map[type] || type;
  }

  function snapAllEntitiesToTerrain() {
    if (mainBuildingRoot.visible) {
      snapMeshToTerrain(mainBuildingRoot);
    }
    for (const ent of entities) {
      snapMeshToTerrain(ent.mesh);
    }
    updateSelectionBox();
  }

  function spawnEntity(spec, recordSave = true) {
    const mesh = buildMeshForSpec(spec.type, spec.props || {});
    if (!mesh) return null;

    const x = spec.x || 0;
    const z = spec.z || 0;
    const y = spec.y !== undefined ? spec.y : terrainSystem.getHeightAt(x, z);
    mesh.position.set(x, y, z);
    mesh.rotation.y = spec.rotY || 0;
    const s = spec.scale ?? 1;
    mesh.scale.set(s, s, s);
    snapMeshToTerrain(mesh);

    const id = `${spec.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    mesh.userData.sandboxId = id;
    entitiesRoot.add(mesh);

    if (spec.type === 'gate') gatesList.push(mesh);

    let hitbox = null;
    if (mesh.userData.info) {
      const box = new THREE.Box3().setFromObject(mesh);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      hitbox = new THREE.Mesh(
        new THREE.BoxGeometry(size.x, size.y, size.z),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      mesh.worldToLocal(center);
      hitbox.position.copy(center);
      hitbox.userData.roomInfo = mesh.userData.info;
      mesh.add(hitbox);
      roomHitboxes.push(hitbox);
    }

    const entity = {
      id,
      type: spec.type,
      label: getLabelForType(spec.type, spec.props),
      props: spec.props || {},
      mesh,
      hitbox,
    };
    entities.push(entity);
    if (recordSave) autoSave();
    return entity;
  }

  const mainEntity = {
    id: 'main_building',
    type: 'main_building',
    label: 'CITNC Main Hall (3F + B1)',
    props: {},
    mesh: mainBuildingRoot,
    hitbox: null,
  };

  function clearEntities() {
    selectEntity(null);
    while (entities.length > 0) {
      const ent = entities.pop();
      if (ent.type === 'gate') {
        const gIdx = gatesList.indexOf(ent.mesh);
        if (gIdx !== -1) gatesList.splice(gIdx, 1);
      }
      if (ent.hitbox) {
        const hIdx = roomHitboxes.indexOf(ent.hitbox);
        if (hIdx !== -1) roomHitboxes.splice(hIdx, 1);
      }
      entitiesRoot.remove(ent.mesh);
    }
    lampBulbs.length = 0;
  }

  function loadDefaultLayout(saveAfter = false) {
    clearEntities();
    terrainSystem.resetFlat();
    mainBuildingRoot.visible = true;
    mainBuildingRoot.position.set(0, 0, 0);
    mainBuildingRoot.rotation.set(0, 0, 0);
    mainBuildingRoot.scale.set(1, 1, 1);

    for (const spec of getDefaultCampusEntities()) {
      spawnEntity(spec, false);
    }
    snapAllEntitiesToTerrain();
    if (saveAfter) autoSave();
    notify();
  }

  /**
   * SimCity Blank Plane Start: clears all buildings/roads/trees & flattens ground
   * so user can build their entire campus from scratch wherever they want!
   */
  function loadBlankPlane(saveAfter = true) {
    clearEntities();
    terrainSystem.resetFlat();
    mainBuildingRoot.visible = false;
    playerRoot.position.set(0, 0.08, 30);
    if (saveAfter) autoSave();
    notify();
  }

  function serializeState() {
    return {
      version: 3,
      savedAt: new Date().toISOString(),
      terrain: terrainSystem.serialize(),
      mainBuilding: {
        visible: mainBuildingRoot.visible,
        x: Number(mainBuildingRoot.position.x.toFixed(2)),
        y: Number(mainBuildingRoot.position.y.toFixed(2)),
        z: Number(mainBuildingRoot.position.z.toFixed(2)),
        rotY: Number(mainBuildingRoot.rotation.y.toFixed(4)),
        scale: Number(mainBuildingRoot.scale.x.toFixed(2)),
      },
      player: {
        x: Number(playerRoot.position.x.toFixed(2)),
        y: Number(playerRoot.position.y.toFixed(2)),
        z: Number(playerRoot.position.z.toFixed(2)),
        rotY: Number(playerRoot.rotation.y.toFixed(4)),
      },
      environment: getEnvState ? getEnvState() : {},
      entities: entities.map((e) => ({
        type: e.type,
        x: Number(e.mesh.position.x.toFixed(2)),
        y: Number(e.mesh.position.y.toFixed(2)),
        z: Number(e.mesh.position.z.toFixed(2)),
        rotY: Number(e.mesh.rotation.y.toFixed(4)),
        scale: Number(e.mesh.scale.x.toFixed(2)),
        props: e.props,
      })),
    };
  }

  function applyState(data) {
    if (!data || !Array.isArray(data.entities)) return false;
    clearEntities();

    if (data.terrain) {
      terrainSystem.deserialize(data.terrain);
    } else {
      terrainSystem.resetFlat();
    }

    if (data.mainBuilding) {
      mainBuildingRoot.visible = data.mainBuilding.visible !== false;
      mainBuildingRoot.position.set(
        data.mainBuilding.x || 0,
        data.mainBuilding.y || 0,
        data.mainBuilding.z || 0
      );
      mainBuildingRoot.rotation.y = data.mainBuilding.rotY || 0;
      const ms = data.mainBuilding.scale || 1;
      mainBuildingRoot.scale.set(ms, ms, ms);
    }

    if (data.player) {
      playerRoot.position.set(
        data.player.x ?? -12,
        data.player.y ?? 0.08,
        data.player.z ?? 64
      );
      playerRoot.rotation.y = data.player.rotY || 0;
    }

    for (const spec of data.entities) {
      spawnEntity(spec, false);
    }

    if (data.environment && applyEnvState) {
      applyEnvState(data.environment);
    }

    autoSave();
    notify();
    return true;
  }

  function autoSave() {
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeState()));
    } catch {
      // ignore quota errors
    }
  }

  function saveToSlot(slotNum) {
    try {
      const payload = serializeState();
      localStorage.setItem(`${SLOT_PREFIX}${slotNum}`, JSON.stringify(payload));
      return payload.savedAt;
    } catch {
      return null;
    }
  }

  function loadFromSlot(slotNum) {
    try {
      const raw = localStorage.getItem(`${SLOT_PREFIX}${slotNum}`);
      if (!raw) return false;
      return applyState(JSON.parse(raw));
    } catch {
      return false;
    }
  }

  function exportJSON() {
    const json = JSON.stringify(serializeState(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'citnc-campus-layout.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSONFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(applyState(JSON.parse(String(reader.result))));
        } catch {
          resolve(false);
        }
      };
      reader.readAsText(file);
    });
  }

  function exportGLB(filename = 'citnc-campus.glb') {
    const wasSelected = selectedEntity;
    selectEntity(null);
    terrainSystem.updateBrushIndicator(false);
    const exporter = new GLTFExporter();
    exporter.parse(
      exportRoot,
      (result) => {
        const blob =
          result instanceof ArrayBuffer
            ? new Blob([result], { type: 'model/gltf-binary' })
            : new Blob([JSON.stringify(result)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        if (wasSelected) selectEntity(wasSelected);
      },
      (err) => {
        console.error('GLB export failed:', err);
        if (wasSelected) selectEntity(wasSelected);
      },
      { binary: true }
    );
  }

  function updateSelectionBox() {
    if (selectionBox) {
      scene.remove(selectionBox);
      selectionBox.dispose();
      selectionBox = null;
    }
    if (selectedEntity && enabled && selectedEntity.mesh.visible) {
      selectionBox = new THREE.BoxHelper(selectedEntity.mesh, 0x38bdf8);
      scene.add(selectionBox);
    }
  }

  function selectEntity(ent) {
    selectedEntity = ent;
    if (ent && enabled) {
      transformControls.attach(ent.mesh);
      transformControls.setMode(gizmoMode);
      gizmoHelper.visible = true;
    } else {
      transformControls.detach();
      gizmoHelper.visible = false;
    }
    updateSelectionBox();
    notify();
  }

  function duplicateSelected() {
    if (!selectedEntity || selectedEntity.type === 'main_building') return null;
    const m = selectedEntity.mesh;
    const nx = m.position.x + 4;
    const nz = m.position.z + 4;
    const clone = spawnEntity(
      {
        type: selectedEntity.type,
        x: nx,
        y: terrainSystem.getHeightAt(nx, nz),
        z: nz,
        rotY: m.rotation.y,
        scale: m.scale.x,
        props: { ...selectedEntity.props },
      },
      true
    );
    if (clone) selectEntity(clone);
    return clone;
  }

  function deleteSelected() {
    if (!selectedEntity) return false;
    if (selectedEntity.type === 'main_building') {
      mainBuildingRoot.visible = false;
      selectEntity(null);
      autoSave();
      notify();
      return true;
    }
    const ent = selectedEntity;
    selectEntity(null);

    const idx = entities.indexOf(ent);
    if (idx !== -1) entities.splice(idx, 1);

    if (ent.type === 'gate') {
      const gIdx = gatesList.indexOf(ent.mesh);
      if (gIdx !== -1) gatesList.splice(gIdx, 1);
    }
    if (ent.hitbox) {
      const hIdx = roomHitboxes.indexOf(ent.hitbox);
      if (hIdx !== -1) roomHitboxes.splice(hIdx, 1);
    }
    entitiesRoot.remove(ent.mesh);
    autoSave();
    notify();
    return true;
  }

  function refreshGhost() {
    if (ghostMesh) {
      scene.remove(ghostMesh);
      ghostMesh = null;
    }
    if (
      !enabled ||
      activeTool === 'select' ||
      activeTool === 'delete' ||
      TERRAIN_TOOLS.has(activeTool)
    ) {
      return;
    }

    let preview = null;
    if (activeTool === 'main_building') {
      preview = new THREE.Mesh(
        new THREE.BoxGeometry(48, 14, 34),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      preview.position.y = 7;
    } else {
      preview = buildMeshForSpec(activeTool, {});
      if (!preview) return;
      preview.traverse((obj) => {
        if (obj.isMesh) {
          obj.material = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.45,
          });
          obj.castShadow = false;
          obj.receiveShadow = false;
        }
      });
    }
    preview.rotation.y = spawnYaw;
    ghostMesh = preview;
    scene.add(ghostMesh);
  }

  function setEnabled(val) {
    enabled = val;
    terrainSystem.setGridVisible(val && gridVisible);
    if (!val) {
      selectEntity(null);
      terrainSystem.updateBrushIndicator(false);
    } else if (selectedEntity) {
      selectEntity(selectedEntity);
    }
    refreshGhost();
    notify();
  }

  function setTool(tool) {
    activeTool = tool;
    if (tool !== 'select') selectEntity(null);
    if (!TERRAIN_TOOLS.has(tool)) terrainSystem.updateBrushIndicator(false);
    refreshGhost();
    notify();
  }

  function setGizmoMode(mode) {
    gizmoMode = mode;
    transformControls.setMode(mode);
    transformControls.showX = mode !== 'rotate';
    transformControls.showZ = mode !== 'rotate';
    transformControls.showY = true;
    notify();
  }

  function setSnapEnabled(val) {
    snapEnabled = val;
    applySnapSettings();
    notify();
  }

  function setGridVisible(val) {
    gridVisible = val;
    terrainSystem.setGridVisible(enabled && gridVisible);
    notify();
  }

  function rotateTool() {
    if (activeTool === 'select' && selectedEntity) {
      selectedEntity.mesh.rotation.y = (selectedEntity.mesh.rotation.y + Math.PI / 4) % (Math.PI * 2);
      updateSelectionBox();
      autoSave();
      notify();
      return;
    }
    spawnYaw = (spawnYaw + Math.PI / 4) % (Math.PI * 2);
    if (ghostMesh) ghostMesh.rotation.y = spawnYaw;
  }

  function findSandboxEntityFromObject(obj) {
    let curr = obj;
    while (curr) {
      if (curr === mainBuildingRoot) return mainEntity;
      if (curr.userData && curr.userData.sandboxId) {
        return entities.find((e) => e.id === curr.userData.sandboxId) || null;
      }
      curr = curr.parent;
    }
    return null;
  }

  function getTerrainIntersection(clientX, clientY) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(terrainSystem.terrainMesh, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  function applyCurrentBrushAt(pt) {
    const modeMap = {
      terrain_raise: 'raise',
      terrain_lower: 'lower',
      terrain_smooth: 'smooth',
      terrain_flatten: 'flatten',
    };
    const mode = modeMap[activeTool];
    if (!mode) return;
    terrainSystem.applyBrush(mode, pt.x, pt.z, brushRadius, brushStrength, flattenTargetHeight);
    snapAllEntitiesToTerrain();
  }

  function notify() {
    if (onStateChanged) {
      onStateChanged({
        enabled,
        activeTool,
        gizmoMode,
        snapEnabled,
        gridVisible,
        selectedEntity,
        entityCount: entities.length + (mainBuildingRoot.visible ? 1 : 0),
        slope: terrainSystem.getSlope(),
        groundSize: terrainSystem.getSize(),
        brushRadius,
        brushStrength,
      });
    }
  }

  let downPos = { x: 0, y: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    if (enabled && e.button === 0 && TERRAIN_TOOLS.has(activeTool)) {
      const pt = getTerrainIntersection(e.clientX, e.clientY);
      if (pt) {
        isSculpting = true;
        orbitControls.enabled = false;
        flattenTargetHeight = pt.y;
        applyCurrentBrushAt(pt);
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!enabled) return;

    if (TERRAIN_TOOLS.has(activeTool)) {
      const pt = getTerrainIntersection(e.clientX, e.clientY);
      if (pt) {
        terrainSystem.updateBrushIndicator(true, pt.x, pt.z, brushRadius);
        if (isSculpting) {
          applyCurrentBrushAt(pt);
        }
      } else {
        terrainSystem.updateBrushIndicator(false);
      }
      return;
    }

    if (ghostMesh) {
      const pt = getTerrainIntersection(e.clientX, e.clientY);
      if (pt) {
        const gx = snapEnabled ? Math.round(pt.x / 2) * 2 : pt.x;
        const gz = snapEnabled ? Math.round(pt.z / 2) * 2 : pt.z;
        ghostMesh.position.set(gx, 0, gz);
        snapMeshToTerrain(ghostMesh);
        if (activeTool === 'main_building') {
          ghostMesh.position.y += 7;
        }
      }
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (isSculpting) {
      isSculpting = false;
      orbitControls.enabled = true;
      autoSave();
      notify();
      return;
    }

    if (!enabled || e.button !== 0 || isDraggingGizmo) return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
    if (transformControls.axis !== null) return;
    if (TERRAIN_TOOLS.has(activeTool)) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    if (activeTool === 'select' || activeTool === 'delete') {
      const targets = [
        ...(mainBuildingRoot.visible ? [mainBuildingRoot] : []),
        ...entitiesRoot.children,
      ];
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        const ent = findSandboxEntityFromObject(hits[0].object);
        if (ent) {
          if (activeTool === 'delete') {
            selectEntity(ent);
            deleteSelected();
          } else {
            selectEntity(ent);
          }
          return;
        }
      }
      selectEntity(null);
      return;
    }

    const pt = getTerrainIntersection(e.clientX, e.clientY);
    if (pt) {
      const gx = snapEnabled ? Math.round(pt.x / 2) * 2 : Number(pt.x.toFixed(2));
      const gz = snapEnabled ? Math.round(pt.z / 2) * 2 : Number(pt.z.toFixed(2));
      const gy = terrainSystem.getHeightAt(gx, gz);

      if (activeTool === 'main_building') {
        mainBuildingRoot.visible = true;
        mainBuildingRoot.position.set(gx, gy, gz);
        mainBuildingRoot.rotation.y = spawnYaw;
        autoSave();
        notify();
        return;
      }

      const props =
        activeTool === 'water'
          ? { width: defaultWaterSize.width, depth: defaultWaterSize.depth }
          : {};
      const created = spawnEntity(
        { type: activeTool, x: gx, y: gy, z: gz, rotY: spawnYaw, scale: 1, props },
        true
      );
      if (created) notify();
    }
  });

  let latestCodeState =
    savedCodeState && Array.isArray(savedCodeState.entities) ? savedCodeState : null;

  async function saveToCode() {
    const payload = serializeState();
    autoSave();
    try {
      const res = await fetch('/__api/save-campus-to-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.ok) {
          latestCodeState = payload;
          return { ok: true, mode: 'file', file: json.file };
        }
      }
    } catch {
      // fall through to download fallback
    }
    // Fallback if running in static build/preview without dev server middleware
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'savedCampusState.json';
    a.click();
    URL.revokeObjectURL(url);
    return { ok: false, mode: 'download' };
  }

  function loadFromCode() {
    try {
      localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // ignore
    }
    if (latestCodeState && Array.isArray(latestCodeState.entities)) {
      applyState(latestCodeState);
      return 'code';
    }
    loadDefaultLayout(false);
    return 'default';
  }

  // Boot Priority: 1) Local autosave edits first, 2) Committed code state, 3) Default CITNC layout
  let restored = false;
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (raw) restored = applyState(JSON.parse(raw));
  } catch {
    restored = false;
  }
  if (!restored && latestCodeState) {
    restored = applyState(latestCodeState);
  }
  if (!restored) {
    loadDefaultLayout(false);
  }

  return {
    entitiesRoot,
    setEnabled,
    setTool,
    setGizmoMode,
    setSnapEnabled,
    setGridVisible,
    rotateTool,
    duplicateSelected,
    deleteSelected,
    selectEntity,
    loadDefaultLayout,
    loadBlankPlane,
    snapAllEntitiesToTerrain,
    setBrushRadius: (r) => {
      brushRadius = r;
      notify();
    },
    setBrushStrength: (s) => {
      brushStrength = s;
      notify();
    },
    autoSave,
    saveToSlot,
    loadFromSlot,
    saveToCode,
    loadFromCode,
    exportJSON,
    importJSONFile,
    exportGLB,
    isEnabled: () => enabled,
    getEntityCount: () => entities.length + (mainBuildingRoot.visible ? 1 : 0),
    getSelected: () => selectedEntity,
    updateTransformCoords: (x, z, rotDeg, scale) => {
      if (!selectedEntity) return;
      selectedEntity.mesh.position.set(x, terrainSystem.getHeightAt(x, z), z);
      selectedEntity.mesh.rotation.y = THREE.MathUtils.degToRad(rotDeg);
      const s = Math.max(0.25, Math.min(4, scale));
      selectedEntity.mesh.scale.set(s, s, s);
      snapMeshToTerrain(selectedEntity.mesh);
      updateSelectionBox();
      autoSave();
      notify();
    },
    setDefaultWaterSize: (width, depth) => {
      defaultWaterSize = {
        width: Math.max(4, Math.min(120, Number(width) || 22)),
        depth: Math.max(4, Math.min(120, Number(depth) || 14)),
      };
      if (activeTool === 'water') refreshGhost();
      notify();
    },
    getDefaultWaterSize: () => defaultWaterSize,
    updateSelectedWaterSize: (width, depth) => {
      if (!selectedEntity || selectedEntity.type !== 'water') return;
      const w = Math.max(4, Math.min(120, Number(width) || 22));
      const d = Math.max(4, Math.min(120, Number(depth) || 14));
      selectedEntity.props.width = w;
      selectedEntity.props.depth = d;
      populateWaterBody(selectedEntity.mesh, materials, w, d);
      updateSelectionBox();
      autoSave();
      notify();
    },
    getEntities: () => entities,
  };
}
