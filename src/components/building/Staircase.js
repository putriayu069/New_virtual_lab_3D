import * as THREE from 'three';
import { FLOOR_H, M, box } from './Shared.js';

// ==========================================
// TANGGA (2 buah)
// Tangga kanan di dekat pintu belakang, tangga kiri di dekat pintu masuk
// (cermin dari tangga kanan). Dasar tangga ada di dekat lorong (z = 2),
// naik menjauhi lorong sampai ujung gedung (z = 12). Di lantai 2, pemain
// pindah ke selasar di sebelah tangga lalu berjalan kembali ke lorong atas.
// ==========================================

export const STAIR = {
  x: 18.2,      // tepi kiri tangga (tangga kanan)
  width: 1.8,   // lebar tangga
  zStart: 2,    // dasar tangga (dekat lorong)
  zEnd: 12,     // puncak tangga (ujung gedung)
  steps: 16,
};

// Tangga kiri = cermin sumbu x dari tangga kanan
export const STAIR_LEFT = {
  ...STAIR,
  x: -(STAIR.x + STAIR.width),   // -20
};

function buildStair(parent, { x, width, zStart, zEnd, steps }) {
  const run = (zEnd - zStart) / steps;
  const centerX = x + width / 2;

  for (let i = 0; i < steps; i++) {
    const h = (FLOOR_H / steps) * (i + 1);

    const step = box(
      parent,
      width,
      h,
      run,
      M.corridor,
      centerX,
      h / 2,
      zStart + run * (i + 0.5)
    );

    // Tandai sebagai permukaan yang dapat diinjak
    step.userData.walkable = true;
    step.userData.stairStep = true;
  }
}

export function createStairs() {
  const stairs = new THREE.Group();
  stairs.name = 'tangga';

  buildStair(stairs, STAIR);        // kanan (dekat pintu belakang)
  buildStair(stairs, STAIR_LEFT);   // kiri (dekat pintu masuk)

  return stairs;
}