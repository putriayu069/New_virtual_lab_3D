
import * as THREE from 'three';

import {
  createFacilityMaterials,
  addBox,
  addLabel
} from './FacilityShared.js';

export function createKlinik() {
  const group = new THREE.Group();
  group.name = 'klinik-kampus';

  const M = createFacilityMaterials();

  const W = 16;
  const D = 12;
  const H = 4.2;
  const T = 0.35;

  // ----------------------------------------------------------
  // FOUNDATION AND FLOOR
  // ----------------------------------------------------------

  addBox(group, W + 0.6, 0.35, D + 0.6, M.concrete, 0, 0.17, 0);

  addBox(group, W, 0.15, D, M.white, 0, 0.42, 0);

  // ----------------------------------------------------------
  // WALLS
  // ----------------------------------------------------------

  // Back wall.
  addBox(group, W, H, T, M.wall, 0, H / 2 + 0.5, -D / 2);

  // Left and right walls.
  addBox(group, T, H, D, M.wall, -W / 2, H / 2 + 0.5, 0);
  addBox(group, T, H, D, M.wall, W / 2, H / 2 + 0.5, 0);

  // Front wall: leave central opening for entrance.
  addBox(group, 5, H, T, M.wall, -5.5, H / 2 + 0.5, D / 2);
  addBox(group, 5, H, T, M.wall, 5.5, H / 2 + 0.5, D / 2);

  // Front lintel.
  addBox(group, 6, 0.4, T, M.white, 0, H + 0.5, D / 2);

  // ----------------------------------------------------------
  // ROOF
  // ----------------------------------------------------------

  addBox(group, W + 1, 0.35, D + 1, M.roof, 0, H + 0.75, 0);

  // White roof trim.
  addBox(group, W + 1.2, 0.15, 0.25, M.white, 0, H + 0.55, D / 2 + 0.45);
  addBox(group, W + 1.2, 0.15, 0.25, M.white, 0, H + 0.55, -D / 2 - 0.45);

  // ----------------------------------------------------------
  // WINDOWS
  // ----------------------------------------------------------

  function makeWindow(x, z, width, height) {
    addBox(
      group, width + 0.3, height + 0.3, 0.16,
      M.blue, x, 2.7, z
    );

    addBox(
      group, width, height, 0.1,
      M.glass, x, 2.7, z + 0.1
    );

    // Window divider.
    addBox(
      group, 0.1, height, 0.12,
      M.white, x, 2.7, z + 0.17
    );

    addBox(
      group, width, 0.1, 0.12,
      M.white, x, 2.7, z + 0.17
    );
  }

  makeWindow(-4.9, D / 2 + 0.12, 3.2, 1.7);
  makeWindow(4.9, D / 2 + 0.12, 3.2, 1.7);

  // Side windows.
  addBox(group, 0.15, 1.8, 3.5, M.blue, W / 2 + 0.12, 2.7, -1.5);
  addBox(group, 0.1, 1.5, 3.2, M.glass, W / 2 + 0.2, 2.7, -1.5);

  // ----------------------------------------------------------
  // ENTRANCE
  // ----------------------------------------------------------

  // Door frame.
  addBox(group, 0.18, 3.3, 0.2, M.blue, -1.8, 2.15, D / 2 + 0.18);
  addBox(group, 0.18, 3.3, 0.2, M.blue, 1.8, 2.15, D / 2 + 0.18);
  addBox(group, 3.7, 0.18, 0.2, M.blue, 0, 3.8, D / 2 + 0.18);

  // Door panels placed open at both sides.
  addBox(group, 0.12, 3.0, 1.5, M.blue, -1.65, 2.0, D / 2 + 0.75);
  addBox(group, 0.12, 3.0, 1.5, M.blue, 1.65, 2.0, D / 2 + 0.75);

  // ----------------------------------------------------------
  // INTERIOR - RECEPTION
  // ----------------------------------------------------------

  addBox(group, 4.5, 1.1, 1.3, M.wood, 0, 1.05, -2.3);
  addBox(group, 4.7, 0.12, 1.5, M.white, 0, 1.65, -2.3);

  // Computer monitor.
  addBox(group, 0.9, 0.65, 0.12, M.darkGlass, 0, 2.05, -2.5);

  // Examination beds.
  for (const x of [-4.5, 4.5]) {
    addBox(group, 2.3, 0.3, 3.2, M.white, x, 1.0, -1);
    addBox(group, 2.3, 0.18, 0.7, M.blue, x, 1.2, -2.05);

    for (const sx of [-0.8, 0.8]) {
      addBox(group, 0.12, 0.8, 0.12, M.metal, x + sx, 0.55, -1);
    }
  }

  // Interior divider / medicine cabinet.
  addBox(group, 0.25, 2.4, 3.5, M.white, 0, 1.7, 2);

  // Medicine shelves.
  for (let y = 1.2; y <= 2.6; y += 0.7) {
    addBox(group, 1.5, 0.1, 0.45, M.wood, -5.5, y, -4.8);
  }

  // ----------------------------------------------------------
  // EXTERIOR DETAILS
  // ----------------------------------------------------------

  addLabel(
    group,
    'KLINIK KAMPUS',
    0,
    5.7,
    D / 2 + 0.5,
    8,
    1.5
  );

  // Red cross.
  addBox(group, 1.5, 0.35, 0.25, M.red, 0, 5.7, -D / 2 - 0.5);
  addBox(group, 0.35, 1.5, 0.25, M.red, 0, 5.7, -D / 2 - 0.5);

  // Entrance steps.
  addBox(group, 4, 0.18, 0.8, M.concrete, 0, 0.35, D / 2 + 0.8);
  addBox(group, 4.5, 0.18, 0.8, M.concrete, 0, 0.18, D / 2 + 1.5);

  // Exterior lights.
  for (const x of [-6.5, 6.5]) {
    addBox(group, 0.4, 0.5, 0.15, M.lamp, x, 3.8, D / 2 + 0.2);
  }

  return group;
}
