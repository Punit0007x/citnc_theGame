import * as THREE from 'three';

/**
 * Walkable 3rd-person student character with terrain-slope following,
 * limb animation, jump physics, and automatic/manual gate triggers.
 */
export function createPlayerCharacter() {
  const root = new THREE.Group();
  root.name = 'StudentPlayer';

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a074, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0b5a78, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.3), shirtMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  root.add(torso);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.22), bagMat);
  backpack.position.set(0, 1.2, 0.24);
  backpack.castShadow = true;
  root.add(backpack);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
  head.position.y = 1.76;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), hairMat);
  hair.position.y = 1.92;
  root.add(hair);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.48, 0);
  const laMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 0.16), shirtMat);
  laMesh.position.y = -0.28;
  laMesh.castShadow = true;
  leftArm.add(laMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.48, 0);
  const raMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 0.16), shirtMat);
  raMesh.position.y = -0.28;
  raMesh.castShadow = true;
  rightArm.add(raMesh);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.82, 0);
  const llMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.2), pantsMat);
  llMesh.position.y = -0.39;
  llMesh.castShadow = true;
  leftLeg.add(llMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.82, 0);
  const rlMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.2), pantsMat);
  rlMesh.position.y = -0.39;
  rlMesh.castShadow = true;
  rightLeg.add(rlMesh);

  root.add(leftArm, rightArm, leftLeg, rightLeg);

  root.position.set(-12, 0, 64);

  const keys = { w: false, a: false, s: false, d: false, shift: false };
  let velY = 0;
  let onGround = true;
  let walkCycle = 0;

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = true;
    if (k === 's' || e.key === 'ArrowDown') keys.s = true;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = true;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = true;
    if (e.key === 'Shift') keys.shift = true;
    if (e.code === 'Space' && onGround) {
      velY = 7.2;
      onGround = false;
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
    if (e.key === 'Shift') keys.shift = false;
  });

  const tmpLocal = new THREE.Vector3();

  function getWalkSurfaceHeight(x, z, getTerrainHeightAt, mainBuildingRoot) {
    const baseTerrain = getTerrainHeightAt ? getTerrainHeightAt(x, z) : 0;

    if (mainBuildingRoot && mainBuildingRoot.visible) {
      tmpLocal.set(x, baseTerrain, z);
      mainBuildingRoot.worldToLocal(tmpLocal);
      const lx = tmpLocal.x;
      const lz = tmpLocal.z;
      const bY = mainBuildingRoot.position.y;
      const sY = mainBuildingRoot.scale.y;

      if ((lx >= -22 && lx <= 26 && lz >= -14 && lz <= 6) || (lx >= -22 && lx <= -9 && lz >= 6 && lz <= 20)) {
        return Math.max(baseTerrain, bY + 1.38 * sY);
      }
      if (lx >= 0 && lx <= 8 && lz >= 6 && lz <= 9.2) {
        const t = 1 - (lz - 6) / 3.2;
        return Math.max(baseTerrain, bY + Math.max(0.08, t * 1.38) * sY);
      }
    }
    return baseTerrain + 0.08;
  }

  function update(dt, camera, gates, activeMode, getTerrainHeightAt, mainBuildingRoot, terrainSize = 200) {
    const moveZ = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
    const moveX = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);

    const moving = moveX !== 0 || moveZ !== 0;
    if (moving && (activeMode === 'walk' || activeMode === 'orbit')) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
      forward.normalize();

      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const moveDir = new THREE.Vector3()
        .addScaledVector(forward, moveZ)
        .addScaledVector(right, moveX)
        .normalize();

      const speed = keys.shift ? 13.5 : 7.5;
      root.position.addScaledVector(moveDir, speed * dt);

      const bound = terrainSize / 2 - 5;
      root.position.x = THREE.MathUtils.clamp(root.position.x, -bound, bound);
      root.position.z = THREE.MathUtils.clamp(root.position.z, -bound, bound);

      const targetAngle = Math.atan2(-moveDir.x, -moveDir.z);
      let diff = targetAngle - root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y += diff * Math.min(1, dt * 12);

      walkCycle += dt * (keys.shift ? 15 : 10);
      const swing = Math.sin(walkCycle) * 0.65;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.75;
      rightArm.rotation.x = swing * 0.75;
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
    }

    const groundHeight = getWalkSurfaceHeight(
      root.position.x,
      root.position.z,
      getTerrainHeightAt,
      mainBuildingRoot
    );
    if (!onGround || root.position.y > groundHeight + 0.05) {
      velY -= 19.5 * dt;
      root.position.y += velY * dt;
      if (root.position.y <= groundHeight) {
        root.position.y = groundHeight;
        velY = 0;
        onGround = true;
      }
    } else {
      root.position.y = THREE.MathUtils.lerp(root.position.y, groundHeight, Math.min(1, dt * 18));
    }

    let nearbyGate = null;
    for (const gate of gates) {
      const worldPos = new THREE.Vector3();
      gate.getWorldPosition(worldPos);
      const dist = Math.hypot(root.position.x - worldPos.x, root.position.z - worldPos.z);
      const autoOpen = dist < 10.5;
      if (dist < 12) nearbyGate = gate;

      const shouldOpen = gate.userData.manualOpen !== undefined ? gate.userData.manualOpen : autoOpen;
      const targetProgress = shouldOpen ? 1 : 0;
      gate.userData.openProgress += (targetProgress - gate.userData.openProgress) * Math.min(1, dt * 5);
      if (gate.userData.barrierPivot) {
        gate.userData.barrierPivot.rotation.z = gate.userData.openProgress * (Math.PI * 0.44);
      }
    }

    return { nearbyGate, moving };
  }

  return { root, update };
}
