import * as THREE from 'three';
import { M, box, table } from './Shared.js';
import { D, extendRoom, seat, plant } from './Decor.js';

// Satu rak buku, bagian depan menghadap +z
function shelf(parent, x, z, rotationY = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  const colors = [M.blue, M.green, M.gold, M.pink, D.rugRed, M.white];

  box(group, 2.4, 2.8, 0.08, D.darkWood, 0, 1.4, -0.25);
  [-1.2, 1.2].forEach((sx) => box(group, 0.08, 2.8, 0.55, D.darkWood, sx, 1.4, 0));
  [0.1, 0.78, 1.46, 2.14, 2.8].forEach((y) => {
    box(group, 2.4, 0.07, 0.55, D.darkWood, 0, y, 0);
  });
  [0.1, 0.78, 1.46, 2.14].forEach((y, row) => {
    for (let i = 0; i < 11; i++) {
      const h = 0.4 + ((i * 7 + row * 3) % 4) * 0.05;
      box(group, 0.15, h, 0.32, colors[(i + row * 2) % colors.length],
        -1.02 + i * 0.2, y + 0.04 + h / 2, 0.02);
    }
  });
  parent.add(group);
}

// Meja baca bundar dengan empat kursi
function readingTable(parent, x, z) {
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 0.1, 32), M.wood);
  top.position.set(x, 0.8, z);
  top.castShadow = true;
  parent.add(top);
  box(parent, 0.2, 0.75, 0.2, M.dark, x, 0.38, z);
  box(parent, 0.45, 0.04, 0.32, M.white, x - 0.25, 0.88, z + 0.2);
  box(parent, 0.35, 0.1, 0.28, M.blue, x + 0.3, 0.9, z - 0.2);

  seat(parent, x + 1.35, z, '+x');
  seat(parent, x - 1.35, z, '-x');
  seat(parent, x, z + 1.35, '+z');
  seat(parent, x, z - 1.35, '-z');
}

export function library(room) {
  extendRoom(room, library.extra);

  // Karpet area baca
  box(room, 10, 0.02, 6.4, D.rugNavy, -0.3, 0.01, -2.6);

  // Rak di dinding belakang, kiri, dan kanan
  [-3.9, -1.3, 1.3, 3.9].forEach((x) => shelf(room, x, -8.6));
  [-6, -3.4, -0.8].forEach((z) => shelf(room, -5.55, z, Math.PI / 2));
  [-4.5, -1.9].forEach((z) => shelf(room, 5.55, z, -Math.PI / 2));

  // Meja baca
  readingTable(room, -2.2, -4);
  readingTable(room, 1.9, -1.6);

  // Meja petugas di dekat pintu
  box(room, 2.4, 1, 0.8, D.darkWood, 0.6, 0.5, 2.6);
  box(room, 2.6, 0.08, 1, M.wood, 0.6, 1.04, 2.6);
  box(room, 0.8, 0.5, 0.08, M.dark, 0.2, 1.35, 2.5);
  seat(room, 0.6, 1.6, '-z');

  // Sudut baca santai
  box(room, 3, 0.5, 1, D.sofa, -3.7, 0.35, 3.9);
  box(room, 3, 0.8, 0.25, D.sofa, -3.7, 0.9, 4.5);
  [-5.25, -2.15].forEach((x) => box(room, 0.2, 0.8, 1, D.sofa, x, 0.5, 3.9));
  table(room, -3.7, 2.4, 1.6, 0.8);

  plant(room, 5.4, -8.4);
  plant(room, 5.4, 1);
  plant(room, -5.4, 1.4);
}

library.extra = 4; // tambahan panjang ruangan