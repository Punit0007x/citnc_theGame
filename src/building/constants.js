export const BUILDING = {
  // Main Academic Block: X from -22 to +26 (width 48), Z from -14 to +6 (depth 20)
  minX: -22,
  maxX: 26,
  minZ: -14,
  maxZ: 6,
  width: 48,
  depth: 20,
  centerX: 2,
  centerZ: -4,
  // Projecting West Wing: X from -22 to -9 (width 13), Z from +6 to +20 (depth 14)
  wingMinX: -22,
  wingMaxX: -9,
  wingMaxZ: 20,
  floorHeight: 4.2,
  slabThickness: 0.28,
  wallThickness: 0.26,
  plinthOffset: 1.25, // B1 peeks 1.25m above ground with strip windows matching panorama
};

export const FLOOR_LEVELS = {
  b1: {
    id: 'b1',
    label: 'Underground (B1)',
    baseY: -BUILDING.floorHeight + BUILDING.plinthOffset, // -2.95m
    index: -1,
  },
  f1: {
    id: 'f1',
    label: 'Floor 1 (Ground)',
    baseY: BUILDING.plinthOffset, // +1.25m
    index: 0,
  },
  f2: {
    id: 'f2',
    label: 'Floor 2',
    baseY: BUILDING.plinthOffset + BUILDING.floorHeight, // +5.45m
    index: 1,
  },
  f3: {
    id: 'f3',
    label: 'Floor 3',
    baseY: BUILDING.plinthOffset + BUILDING.floorHeight * 2, // +9.65m
    index: 2,
  },
  roof: {
    id: 'roof',
    label: 'Roof & Skylight',
    baseY: BUILDING.plinthOffset + BUILDING.floorHeight * 3, // +13.85m
    index: 3,
  },
};
