import * as THREE from 'three';
import { CORRIDOR_D, FLOOR_H, WALL_H, T, M, box, label } from './Shared.js';

// ---------- Penutup ujung lorong, area tangga, dan pintu masuk ----------
function entranceDoor(parent) {
  const entrance = new THREE.Group();
  entrance.position.set(-18 + T / 2, 0, 0);
  entrance.rotation.y = Math.PI / 2;

  // Dua daun pintu (sisi kedua dicerminkan)
  [1, -1].forEach((side) => {
    const leaf = new THREE.Group();
    leaf.scale.x = side;
    const hinge = new THREE.Group();
    hinge.name = 'pintu';
    hinge.position.x = -1.2;
    box(hinge, 1.19, 2.8, 0.08, M.door, 0.6, 1.4, 0);
    box(hinge, 0.1, 0.4, 0.18, M.gold, 1.0, 1.3, 0);
    leaf.add(hinge);
    entrance.add(leaf);
  });
  parent.add(entrance);
}

export function closeEnds(floor, level) {
  const h = level === 0 ? FLOOR_H : WALL_H;
  const leftX = -18 + T / 2;

  // Ujung kiri lorong
  if (level === 0) {
    [-1.6, 1.6].forEach((z) => box(floor, T, h, 0.8, M.wall, leftX, h / 2, z));
    box(floor, T, h - 2.8, 2.4, M.wall, leftX, 2.8 + (h - 2.8) / 2, 0);
    entranceDoor(floor);
    label(floor, 'PINTU MASUK', -19.8, 3.3, 0, 3.2);
  } else {
    box(floor, T, h, CORRIDOR_D, M.wall, leftX, h / 2, 0);
  }

  // Dinding area tangga
  box(floor, T, h, 24 + T, M.wall, 22, h / 2, 0);
  [-12, 12].forEach((z) => box(floor, 4, h, T, M.wall, 20, h / 2, z));
}