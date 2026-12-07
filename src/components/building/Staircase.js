import * as THREE from 'three';
import { FLOOR_H, M, box } from './Shared.js';

// ==========================================
// TANGGA
// ==========================================

export function createStairs() {
  const stairs = new THREE.Group();

  stairs.name = 'tangga';

  const steps = 16;
  const run = 10 / steps;

  for (let i = 0; i < steps; i++) {
    const h = (FLOOR_H / steps) * (i + 1);

    const step = box(
      stairs,
      3,
      h,
      run,
      M.corridor,
      20,
      h / 2,
      12 - run * (i + 0.5)
    );

    // Tandai sebagai permukaan yang dapat diinjak
    if (step) {
      step.userData.walkable = true;
      step.userData.stairStep = true;
    }
  }

  return stairs;
}