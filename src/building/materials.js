import * as THREE from 'three';

export function createMaterials() {
  const stuccoTexture = createNoiseTexture('#eeeae1', '#e2ddd2');
  const paverTexture = createPaverTexture('#c2a58c', '#ad8f77', '#927660');
  const woodTexture = createPlankTexture('#b68652', '#9c6e3f');
  const tileTexture = createTileTexture('#eceae4', '#d8d5cd');
  const darkTileTexture = createTileTexture('#475569', '#334155');
  const asphaltTexture = createAsphaltTexture();
  const mudTexture = createMudRoadTexture();
  const footpathTexture = createFootpathTexture();
  const metalRoofTexture = createCorrugatedTexture('#64748b', '#475569');
  const terracottaTexture = createCorrugatedTexture('#b44b32', '#943a24');
  const bannerTexture = createCitncBannerTexture();
  const wallLogoTexture = createCitncWallLogoTexture();

  const materials = {
    creamStucco: new THREE.MeshStandardMaterial({
      map: stuccoTexture,
      color: 0xf6f3ec,
      roughness: 0.78,
      metalness: 0.02,
    }),
    whiteTrim: new THREE.MeshStandardMaterial({
      color: 0xfaf8f3,
      roughness: 0.65,
      metalness: 0.04,
    }),
    concrete: new THREE.MeshStandardMaterial({
      map: stuccoTexture,
      color: 0xd8d3c8,
      roughness: 0.86,
      metalness: 0.04,
    }),
    darkConcrete: new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      roughness: 0.88,
      metalness: 0.08,
    }),
    limestone: new THREE.MeshStandardMaterial({
      color: 0xe9e3d8,
      roughness: 0.74,
      metalness: 0.03,
    }),
    interiorWall: new THREE.MeshStandardMaterial({
      color: 0xf5f3ee,
      roughness: 0.82,
      metalness: 0.02,
    }),
    accentWallBlue: new THREE.MeshStandardMaterial({
      color: 0x0b5a78,
      roughness: 0.68,
    }),
    accentWallAmber: new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.75,
    }),
    hostelWall: new THREE.MeshStandardMaterial({
      color: 0xe8dfd1,
      roughness: 0.8,
    }),
    hostelAccent: new THREE.MeshStandardMaterial({
      color: 0xc26d42,
      roughness: 0.78,
    }),
    slopedRoofTile: new THREE.MeshStandardMaterial({
      map: terracottaTexture,
      roughness: 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    corrugatedSteel: new THREE.MeshStandardMaterial({
      map: metalRoofTexture,
      roughness: 0.45,
      metalness: 0.65,
      side: THREE.DoubleSide,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      map: asphaltTexture,
      roughness: 0.9,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    }),
    mudRoad: new THREE.MeshStandardMaterial({
      map: mudTexture,
      roughness: 0.96,
      metalness: 0.01,
    }),
    footpath: new THREE.MeshStandardMaterial({
      map: footpathTexture,
      roughness: 0.85,
      metalness: 0.03,
    }),
    waterSurface: new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.78,
      roughness: 0.08,
      metalness: 0.15,
      reflectivity: 0.92,
      side: THREE.DoubleSide,
    }),
    waterBank: new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.94,
    }),
    citncBanner: new THREE.MeshStandardMaterial({
      map: bannerTexture,
      roughness: 0.45,
      metalness: 0.08,
    }),
    citncWallLogo: new THREE.MeshStandardMaterial({
      map: wallLogoTexture,
      roughness: 0.72,
      metalness: 0.02,
    }),
    floorWood: new THREE.MeshStandardMaterial({
      map: woodTexture,
      roughness: 0.58,
      metalness: 0.04,
    }),
    floorTile: new THREE.MeshStandardMaterial({
      map: tileTexture,
      roughness: 0.45,
      metalness: 0.06,
    }),
    basementFloor: new THREE.MeshStandardMaterial({
      map: darkTileTexture,
      roughness: 0.65,
      metalness: 0.12,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x86b8db,
      transparent: true,
      opacity: 0.42,
      roughness: 0.06,
      metalness: 0.18,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    }),
    skylightGlass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      roughness: 0.05,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x1a2028,
      roughness: 0.36,
      metalness: 0.75,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.3,
      metalness: 0.84,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.35,
      metalness: 0.78,
    }),
    busYellow: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      metalness: 0.25,
    }),
    barrierRed: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.4,
    }),
    woodFurniture: new THREE.MeshStandardMaterial({
      color: 0xa16227,
      roughness: 0.6,
    }),
    seatFabric: new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.85,
    }),
    seatBlue: new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.82,
    }),
    whiteboard: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.05,
    }),
    screenGlow: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    }),
    grass: new THREE.MeshStandardMaterial({
      color: 0x568d46,
      roughness: 0.95,
      transparent: true,
      opacity: 1,
    }),
    sportsTurf: new THREE.MeshStandardMaterial({
      color: 0x3f8f3d,
      roughness: 0.92,
    }),
    soil: new THREE.MeshStandardMaterial({
      color: 0x5c4433,
      roughness: 0.96,
      transparent: true,
      opacity: 1,
    }),
    paving: new THREE.MeshStandardMaterial({
      map: paverTexture,
      roughness: 0.88,
      transparent: true,
      opacity: 1,
    }),
    solarPanel: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.22,
      metalness: 0.65,
    }),
    terraceGrass: new THREE.MeshStandardMaterial({
      color: 0x5a8f5e,
      roughness: 0.9,
    }),
    roofMembrane: new THREE.MeshStandardMaterial({
      color: 0x747c86,
      roughness: 0.84,
    }),
    elevatorGlass: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
      metalness: 0.2,
    }),
  };

  return materials;
}

function drawCrest(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.lineTo(26, -30);
  ctx.lineTo(26, 6);
  ctx.quadraticCurveTo(0, 38, 0, 38);
  ctx.quadraticCurveTo(0, 38, -26, 6);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 34);
  ctx.moveTo(-24, -6);
  ctx.lineTo(24, -6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-34, 4, 16, Math.PI * 0.4, Math.PI * 1.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(34, 4, 16, -Math.PI * 0.4, Math.PI * 0.6);
  ctx.stroke();

  ctx.fillRect(-16, -42, 32, 8);
  ctx.restore();
}

function createCitncBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 2048, 0);
  grad.addColorStop(0, '#0a526e');
  grad.addColorStop(0.5, '#0d688a');
  grad.addColorStop(1, '#094f6a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 2032, 240);

  drawCrest(ctx, 145, 130, 1.8, '#f8fafc');

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAMBRIDGE INSTITUTE OF TECHNOLOGY', 1090, 118);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 58px Arial, Helvetica, sans-serif';
  ctx.fillText('NORTH CAMPUS', 1090, 202);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCitncWallLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f2efe7';
  ctx.fillRect(0, 0, 768, 512);

  drawCrest(ctx, 384, 145, 1.55, '#1d4f7a');

  ctx.fillStyle = '#132a46';
  ctx.textAlign = 'center';
  ctx.font = 'bold 68px Georgia, "Times New Roman", serif';
  ctx.fillText('CAMBRIDGE', 384, 295);

  ctx.font = 'bold 36px Arial, Helvetica, sans-serif';
  ctx.fillText('Institute of Technology', 384, 348);

  ctx.fillStyle = '#0b5a78';
  ctx.font = 'bold 26px Arial, Helvetica, sans-serif';
  ctx.fillText('NORTH CAMPUS', 384, 392);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGateSignTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b5a78';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 176);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 512, 86);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('CAMBRIDGE INSTITUTE OF TECHNOLOGY · NORTH CAMPUS', 512, 142);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3e4c61' : '#283344';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMudRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle tire track / packed dirt streaks along length (Y)
  ctx.fillStyle = '#734b2e';
  ctx.fillRect(54, 0, 32, 256);
  ctx.fillRect(170, 0, 32, 256);

  // Pebbles & organic soil speckles
  for (let i = 0; i < 1100; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#a1734f' : i % 2 === 0 ? '#654026' : '#966945';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFootpathTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(0, 0, 256, 256);
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    const offset = ((y / step) % 2) * 16;
    for (let x = -16; x < 256; x += step) {
      ctx.fillStyle = (x + y) % 64 === 0 ? '#d6d3cd' : '#c7c2b9';
      ctx.fillRect(x + offset + 2, y + 2, step - 4, step - 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCorrugatedTexture(c1, c2) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = c1;
    ctx.fillRect(x, 0, 8, 256);
    ctx.fillStyle = c2;
    ctx.fillRect(x + 8, 0, 8, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPaverTexture(c1, c2, grout) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = grout;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 16;
  const cols = 8;
  const rowH = 256 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW / 2);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = (r + c) % 3 === 0 ? c2 : c1;
      ctx.fillRect(c * colW + offset + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNoiseTexture(c1, c2) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c2;
  for (let i = 0; i < 450; i++) {
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlankTexture(c1, c2) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = (y / 16) % 2 === 0 ? c1 : c2;
    ctx.fillRect(0, y, 256, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y + 15, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTileTexture(c1, c2) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 256, 256);
  const step = 64;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.fillStyle = c1;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
