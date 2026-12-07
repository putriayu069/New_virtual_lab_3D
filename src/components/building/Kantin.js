import * as THREE from 'three';
import { M, box } from './Shared.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color });
const C = {
  floor: mat('#d6d3d1'), pillar: mat('#78716c'), roof: mat('#b45309'),
  counter: mat('#92400e'), top: mat('#e7e5e4'), table: mat('#a16207'),
  bench: mat('#1d4ed8'), food: mat('#dc2626'), drink: mat('#16a34a'),
};

function makeLabel(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#172554';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })
  );
  sprite.scale.set(6, 1.5, 1);
  return sprite;
}

export function createKantin() {
  const g = new THREE.Group();
  g.name = 'kantin';

  const W = 16, D = 12, H = 4;

  // Lantai dan atap
  box(g, W, 0.2, D, C.floor, 0, -0.1, 0);
  box(g, W + 1, 0.3, D + 1, C.roof, 0, H + 0.15, 0);

  // Tiang di empat sudut
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    box(g, 0.4, H, 0.4, C.pillar, sx * (W / 2 - 0.5), H / 2, sz * (D / 2 - 0.5));
  }));

  // Dinding belakang
  box(g, W, H, 0.3, M.wall, 0, H / 2, -D / 2 + 0.15);

  // Konter jualan di dinding belakang
  box(g, W - 4, 1.1, 1.2, C.counter, 0, 0.55, -D / 2 + 1.2);
  box(g, W - 3.6, 0.1, 1.5, C.top, 0, 1.15, -D / 2 + 1.2);
  for (let i = -3; i <= 3; i++) {
    box(g, 0.5, 0.5, 0.5, i % 2 ? C.food : C.drink, i * 1.6, 1.45, -D / 2 + 1.2);
  }

  // Meja dan bangku (2 baris x 3 kolom)
  [-1.5, 2.5].forEach((z) => {
    [-5, 0, 5].forEach((x) => {
      box(g, 2.4, 0.12, 1.2, C.table, x, 0.85, z);
      box(g, 0.3, 0.8, 0.3, C.pillar, x, 0.4, z);
      [-1, 1].forEach((s) => {
        box(g, 2.4, 0.1, 0.45, C.bench, x, 0.5, z + s * 1);
        box(g, 0.1, 0.5, 0.35, C.pillar, x - 1, 0.25, z + s * 1);
        box(g, 0.1, 0.5, 0.35, C.pillar, x + 1, 0.25, z + s * 1);
      });
    });
  });

  // Papan nama
  const label = makeLabel('KANTIN');
  label.position.set(0, H + 1.5, 0);
  g.add(label);

  return g;
}