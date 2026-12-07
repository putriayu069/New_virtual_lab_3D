
import * as THREE from 'three';
import { ROOM_D, ROOM_W, WALL_H, T, M, box, label } from './Shared.js';

export function toilet(room) {

  // Membuat pintu dengan engsel
  function createDoor(x, z, width, height, material, name) {
    const hinge = new THREE.Group();

    hinge.name = name;
    hinge.position.set(x, 0, z);

    box(hinge, width, height, 0.08, material, width / 2, height / 2, 0);
    box(hinge, 0.08, 0.1, 0.12, M.gold, width - 0.18, height / 2, 0);

    room.add(hinge);
    return hinge;
  }

  // Membuat bilik toilet
  function stall(x0, x1, doorMaterial) {
    const w = x1 - x0;
    const cx = (x0 + x1) / 2;
    const frontZ = -2.2;
    const depth = ROOM_D / 2 + frontZ;
    const h = 2.4;
    const doorWidth = 1.2;

    // Sekat kiri dan kanan
    [x0, x1].forEach((x) => {
      box(
        room, 0.08, h, depth,
        M.partition,
        x, h / 2, frontZ - depth / 2
      );
    });

    // Dinding depan di samping pintu
    const side = (w - doorWidth) / 2;

    box(
      room, side, h, 0.08,
      M.partition,
      x0 + side / 2, h / 2, frontZ
    );

    box(
      room, side, h, 0.08,
      M.partition,
      x1 - side / 2, h / 2, frontZ
    );

    // Pintu bilik
    createDoor(
      cx - doorWidth / 2,
      frontZ,
      doorWidth - 0.02,
      2.1,
      doorMaterial,
      'Pintu Bilik Toilet'
    );

    // Kloset
    box(room, 0.45, 0.35, 0.5, M.porcelain, cx, 0.18, -4.25);
    box(room, 0.55, 0.15, 0.7, M.porcelain, cx, 0.43, -4.15);
    box(room, 0.65, 0.65, 0.25, M.porcelain, cx, 0.82, -4.7);
  }

  // Wastafel dan cermin
  function sinks(side) {
    const wallX = side * (ROOM_W / 2 - T);
    const sinkX = wallX - side * 0.35;

    // Meja wastafel
    box(
      room, 0.7, 0.15, 3.2,
      M.wood, sinkX, 0.85, 0.8
    );

    // Wastafel dan keran
    [-0.2, 0.8, 1.8].forEach((z) => {
      box(
        room, 0.5, 0.12, 0.6,
        M.porcelain, sinkX, 0.97, z
      );

      box(
        room, 0.08, 0.25, 0.08,
        M.dark, sinkX + side * 0.25, 1.13, z
      );
    });

    // Cermin
    box(
      room, 0.05, 1.1, 3.2,
      M.mirror, wallX - side * 0.03, 1.9, 0.8
    );
  }

  // Sekat utama perempuan dan laki-laki
  box(room, T, WALL_H, ROOM_D, M.wall, 0, WALL_H / 2, 0);

  // Warna lantai pembeda
  box(room, 5.75, 0.02, 9.85, M.floorPink, -3, 0.01, 0);
  box(room, 5.75, 0.02, 9.85, M.floorBlue, 3, 0.01, 0);

  // Pintu masuk utama toilet
  createDoor(-4.2, ROOM_D / 2 - 0.15, 1.2, 2.5, M.pink, 'Pintu Toilet Perempuan');
  createDoor(2.8, ROOM_D / 2 - 0.15, 1.2, 2.5, M.blue, 'Pintu Toilet Laki-Laki');

  // TOILET PEREMPUAN: 3 bilik
  for (let i = 0; i < 3; i++) {
    stall(
      -5.8 + i * 1.9,
      -5.8 + (i + 1) * 1.9,
      M.pink
    );
  }

  sinks(-1);

  // TOILET LAKI-LAKI: 2 bilik
  stall(0.12, 2.02, M.blue);
  stall(2.02, 3.92, M.blue);

  // Urinoir
  [4.5, 5.4].forEach((x) => {
    box(room, 0.5, 0.8, 0.25, M.porcelain, x, 0.9, -4.75);
    box(room, 0.5, 0.15, 0.45, M.porcelain, x, 0.55, -4.65);
  });

  // Sekat urinoir
  box(room, 0.06, 1.5, 0.8, M.partition, 4.95, 1, -4.5);

  sinks(1);

  // Label ruangan
  label(room, 'PEREMPUAN', -3, 2.7, 5.7, 2.8);
  label(room, 'LAKI-LAKI', 3, 2.7, 5.7, 2.8);
}
