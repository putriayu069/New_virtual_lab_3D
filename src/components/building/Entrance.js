import * as THREE from 'three';
import { CORRIDOR_D, FLOOR_H, WALL_H, T, M, box, label } from './Shared.js';

// ---------- Penutup ujung gedung, area tangga (kiri & kanan), dan pintu masuk ----------
// Ujung gedung ada di x = -22 (kiri, pintu masuk) dan x = 22 (kanan, pintu belakang).
// Di tiap ujung ada area tangga selebar 4 (x 18..22 dan x -22..-18), z -12..12.

export const END_X = 22;                 // pusat dinding kanan
export const ENTRANCE_X = -22 + T / 2;   // pusat dinding kiri (pintu masuk)

function entranceDoor(parent) {
  const entrance = new THREE.Group();
  entrance.position.set(ENTRANCE_X, 0, 0);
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

  // ===== Ujung kiri (pintu masuk) =====
  if (level === 0) {
    const HW = 1.2;                 // setengah lebar lubang pintu masuk
    const DH = 2.8;                 // tinggi lubang pintu masuk
    const segLen = 12 + T / 2 - HW;
    [-1, 1].forEach((s) =>
      box(floor, T, h, segLen, M.wall, ENTRANCE_X, h / 2, s * (HW + segLen / 2))
    );
    box(floor, T, h - DH, HW * 2, M.wall, ENTRANCE_X, DH + (h - DH) / 2, 0);
    entranceDoor(floor);
    label(floor, 'PINTU MASUK', -22 - 1.8, 3.3, 0, 3.2);
  } else {
    box(floor, T, h, 24 + T, M.wall, ENTRANCE_X, h / 2, 0);
  }

  // ===== Ujung kanan (pintu belakang) =====
  if (level === 0) {
    // Lantai 1: ada lubang untuk pintu belakang (dinding dibagi jadi 2 + palang atas)
    const OW = 0.75;              // setengah lebar lubang pintu belakang
    const DH = 2.6;               // tinggi lubang pintu belakang
    const segLen = 12 + T / 2 - OW;
    [-1, 1].forEach((s) =>
      box(floor, T, h, segLen, M.wall, END_X, h / 2, s * (OW + segLen / 2))
    );
    box(floor, T, h - DH, OW * 2, M.wall, END_X, DH + (h - DH) / 2, 0);
  } else {
    box(floor, T, h, 24 + T, M.wall, END_X, h / 2, 0);
  }

  // ===== Dinding samping area tangga (kiri & kanan) =====
  [-20, 20].forEach((x) =>
    [-12, 12].forEach((z) => box(floor, 4, h, T, M.wall, x, h / 2, z))
  );
}