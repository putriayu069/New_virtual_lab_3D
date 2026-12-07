
import * as THREE from 'three';

// Ukuran dasar gedung
export const ROOM_W = 12;
export const ROOM_D = 10;
export const CORRIDOR_D = 4;
export const FLOOR_H = 4;
export const WALL_H = 3.8;
export const LOW_H = WALL_H;
export const T = 0.15;

// Material
const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, ...extra });

export const M = {
  wall: mat(0xe5e7eb),
  floor: mat(0xf8fafc),
  corridor: mat(0xcbd5e1),
  wood: mat(0xb08968),
  dark: mat(0x1f2937),
  blue: mat(0x2563eb),
  screen: mat(0x3b82f6, {
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.4
  }),
  white: mat(0xffffff),
  green: mat(0x15803d),
  gold: mat(0xd4a017),
  pink: mat(0xec4899),
  door: mat(0x7c4a24),
  porcelain: mat(0xffffff, { roughness: 0.2 }),
  partition: mat(0x94a3b8),
  mirror: mat(0x7dd3fc, {
    roughness: 0.15,
    metalness: 0.2
  }),
  floorPink: mat(0xfbcfe8),
  floorBlue: mat(0xbfdbfe),
  dome: mat(0x0f9d75, { roughness: 0.35 }),
};

// Fungsi membuat kotak
export function box(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

// Papan nama ruangan

export function label(parent, text, x, y, z, width = 1.8) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#172554';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 256, 64, 480);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.position.set(x, y, z);
  sprite.scale.set(width, width / 4, 1);

  parent.add(sprite);
  return sprite;
}


// Pintu dengan engsel
export function door(parent, x, z) {
  const hinge = new THREE.Group();

  hinge.position.set(x - 0.8, 0, z);
  hinge.rotation.y = Math.PI / 4;

  box(hinge, 1.6, 2.4, 0.08, M.door, 0.8, 1.2, 0);
  box(hinge, 0.1, 0.1, 0.18, M.gold, 1.35, 1.15, 0);

  hinge.name = 'pintu';
  hinge.userData.open = false;

  parent.add(hinge);
  return hinge;
}

// Dinding depan dengan lubang pintu
export function frontWall(room, doorPositions) {
  const z = ROOM_D / 2;
  let start = -ROOM_W / 2;

  [...doorPositions]
    .sort((a, b) => a - b)
    .forEach((dx) => {
      const w = dx - 0.8 - start;

      box(
        room, w, LOW_H, T, M.wall,
        start + w / 2, LOW_H / 2, z
      );

      door(room, dx, z);

      box(
        room,
        1.6,
        LOW_H - 2.4,
        T,
        M.wall,
        dx,
        2.4 + (LOW_H - 2.4) / 2,
        z
      );

      start = dx + 0.8;
    });

  const w = ROOM_W / 2 - start;

  box(
    room, w, LOW_H, T, M.wall,
    start + w / 2, LOW_H / 2, z
  );
}

// Perabot
export function table(parent, x, z, w, d) {
  box(parent, w, 0.1, d, M.wood, x, 0.8, z);

  [-1, 1].forEach((sx) =>
    [-1, 1].forEach((sz) => {
      box(
        parent,
        0.08, 0.75, 0.08,
        M.dark,
        x + sx * (w / 2 - 0.1),
        0.375,
        z + sz * (d / 2 - 0.1)
      );
    })
  );
}

// Kursi
export function chair(parent, x, z) {
  box(parent, 0.6, 0.1, 0.6, M.blue, x, 0.5, z);
  box(parent, 0.1, 0.65, 0.6, M.blue, x + 0.3, 0.85, z);
  box(parent, 0.1, 0.45, 0.1, M.dark, x, 0.225, z);
}

export function whiteboard(room) {
  const x = -ROOM_W / 2 + 0.2;

  box(room, 0.08, 1.6, 4.2, M.dark, x, 1.8, 0);
  box(room, 0.06, 1.45, 4.05, M.white, x + 0.05, 1.8, 0);
}
