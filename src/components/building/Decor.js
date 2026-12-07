import * as THREE from 'three';
import { ROOM_W, ROOM_D, WALL_H, T, M, box, chair } from './Shared.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });

export const D = {
  rugRed: mat(0x9f4f45),
  rugNavy: mat(0x334e7a),
  cream: mat(0xf1e3c6),
  darkWood: mat(0x6b4226),
  leaf: mat(0x2f8f4e),
  pot: mat(0xc2693d),
  sofa: mat(0x0f766e),
};

// Memperpanjang ruangan ke arah belakang
export function extendRoom(room, extra) {
  const z = -ROOM_D / 2 - extra / 2;
  box(room, ROOM_W, 0.2, extra, M.floor, 0, -0.1, z);
  [-1, 1].forEach((s) => {
    box(room, T, WALL_H, extra, M.wall, s * (ROOM_W / 2 - T / 2), WALL_H / 2, z);
  });
}

// Kursi yang bisa diputar. back = arah sandaran
export function seat(parent, x, z, back = '+x') {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = {
    '+x': 0, '-x': Math.PI, '+z': -Math.PI / 2, '-z': Math.PI / 2,
  }[back];
  chair(group, 0, 0);
  parent.add(group);
}

export function plant(parent, x, z) {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.5, 16), D.pot);
  pot.position.set(x, 0.25, z);
  parent.add(pot);
  [[0, 0.85, 0, 0.38], [0.18, 1.15, 0.1, 0.26], [-0.15, 1.2, -0.1, 0.24]]
    .forEach(([dx, y, dz, r]) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), D.leaf);
      leaf.position.set(x + dx, y, z + dz);
      leaf.castShadow = true;
      parent.add(leaf);
    });
}