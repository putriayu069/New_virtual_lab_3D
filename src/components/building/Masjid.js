import * as THREE from 'three';
import { T, M, box, label } from './Shared.js';

// Satu ruang wudhu di sisi masjid yang menghadap gedung
function wudhuArea(parent, cx, title, color, floorColor) {
  const w = 5.6;
  const back = -8.1;   // menempel di dinding masjid
  const front = -12;
  const midZ = (back + front) / 2;
  const d = back - front;
  const h = 2.4;

  box(parent, w, 0.2, d, floorColor, cx, -0.09, midZ);
  [-1, 1].forEach((s) => {
    box(parent, T, h, d, M.wall, cx + s * w / 2, h / 2, midZ);
    // Dinding depan di samping pintu
    const side = (w - 1.4) / 2;
    box(parent, side, h, T, M.wall, cx + s * (0.7 + side / 2), h / 2, front);
    box(parent, side, 0.25, T + 0.04, color, cx + s * (0.7 + side / 2), h - 0.3, front);
  });

  // Pintu
  const doorway = new THREE.Group();
  doorway.position.set(cx, 0, front);
  doorway.rotation.y = Math.PI; // pintu membuka ke dalam
  const hinge = new THREE.Group();
  hinge.name = 'pintu';
  hinge.position.x = -0.7;
  box(hinge, 1.38, 2.2, 0.08, color, 0.7, 1.1, 0);
  box(hinge, 0.1, 0.1, 0.18, M.gold, 1.15, 1.1, 0);
  doorway.add(hinge);
  parent.add(doorway);

  // Bak air, keran, tempat duduk, dan saluran air
  box(parent, w - 0.4, 0.9, 0.35, M.partition, cx, 0.45, back - 0.25);
  [-1.8, -0.6, 0.6, 1.8].forEach((dx) => {
    box(parent, 0.1, 0.1, 0.35, M.dark, cx + dx, 1.15, back - 0.35);
    box(parent, 0.08, 0.2, 0.08, M.dark, cx + dx, 1.03, back - 0.5);
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 0.45, 16), M.porcelain);
    stool.position.set(cx + dx, 0.23, back - 1.5);
    parent.add(stool);
  });
  box(parent, w - 0.6, 0.03, 0.3, M.dark, cx, 0.025, back - 0.85);

  label(parent, title, cx, 3.2, front - 0.2, 3.2);
}

// ---------- Masjid (bangunan terpisah) ----------
export function createMosque() {
  const mosque = new THREE.Group();
  mosque.name = 'masjid';
  mosque.position.set(-8, 0, -70); // di samping gedung
  mosque.rotation.y = Math.PI;     // pintu menghadap jalan masuk
  const H = 5;

  // Lantai dan karpet saf
  box(mosque, 14, 0.2, 16, M.floor, 0, -0.1, 0);
  [-4.8, -2.6, -0.4, 1.8, 4].forEach((x) => {
    for (let z = -6.3; z <= 6.4; z += 1.4) {
      box(mosque, 1.7, 0.04, 1.2, M.green, x, 0.03, z);
      box(mosque, 0.15, 0.05, 0.9, M.gold, x - 0.6, 0.04, z);
    }
  });

  // Dinding barat (kiblat), utara, dan selatan
  box(mosque, T, H, 16, M.wall, -7, H / 2, 0);
  [-8, 8].forEach((z) => {
    box(mosque, 14, H, T, M.wall, 0, H / 2, z);
    [-4, 0, 4].forEach((x) => {
      box(mosque, 1.4, 2, T + 0.04, M.mirror, x, 2.4, z);
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.7, T + 0.04, 24), M.mirror);
      arch.rotation.x = Math.PI / 2;
      arch.position.set(x, 3.4, z);
      mosque.add(arch);
    });
  });

  // Dinding depan dengan pintu ganda menghadap gedung
  [-4.8, 4.8].forEach((z) => box(mosque, T, H, 6.4, M.wall, 7, H / 2, z));
  box(mosque, T, H - 3.2, 3.2, M.wall, 7, 3.2 + (H - 3.2) / 2, 0);
  const entrance = new THREE.Group();
  entrance.position.set(7, 0, 0);
  entrance.rotation.y = -Math.PI / 2;
  [1, -1].forEach((side) => {
    const leaf = new THREE.Group();
    leaf.scale.x = side;
    const hinge = new THREE.Group();
    hinge.name = 'pintu';
    hinge.position.x = -1.6;
    box(hinge, 1.59, 3.2, 0.1, M.door, 0.8, 1.6, 0);
    box(hinge, 0.1, 0.4, 0.2, M.gold, 1.35, 1.4, 0);
    leaf.add(hinge);
    entrance.add(leaf);
  });
  mosque.add(entrance);

  // Mihrab dan mimbar
  box(mosque, 0.3, 3, 2.4, M.green, -6.8, 1.5, 0);
  box(mosque, 0.32, 2.4, 1.6, M.gold, -6.78, 1.2, 0);
  box(mosque, 0.34, 2.2, 1.4, M.dark, -6.76, 1.1, 0);
  [0, 1, 2].forEach((i) => {
    box(mosque, 0.5, 0.3 * (i + 1), 1.1, M.wood, -5.3 - i * 0.5, 0.15 * (i + 1), -3);
  });

  // Rak mukena, sarung, dan Al-Qur'an
  box(mosque, 2.4, 1.2, 0.6, M.wood, 4.8, 0.6, -7.5);
  [4, 4.8, 5.6].forEach((x) => box(mosque, 0.6, 0.2, 0.45, M.white, x, 1.3, -7.5));

  // Atap, kubah, dan bulan sabit (disembunyikan saat melihat bagian dalam)
  const roof = new THREE.Group();
  roof.name = 'atap-masjid';
  box(roof, 14.8, 0.3, 16.8, M.green, 0, H + 0.15, 0);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.dome);
  dome.position.y = H + 0.3;
  roof.add(dome);
  box(roof, 0.15, 1.2, 0.15, M.gold, 0, H + 5.3, 0);
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.12, 12, 32, Math.PI * 1.5), M.gold);
  crescent.position.set(0, H + 6.4, 0);
  crescent.rotation.y = Math.PI / 2;
  crescent.rotation.x = Math.PI * 0.75;
  roof.add(crescent);
  mosque.add(roof);

  // Menara
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.1, 11, 16), M.wall);
  tower.position.set(6, 5.5, 10);
  mosque.add(tower);
  box(mosque, 2.4, 0.3, 2.4, M.green, 6, 11, 10);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 16), M.dome);
  cap.position.set(6, 12.2, 10);
  mosque.add(cap);

  // Tempat wudhu terpisah
  wudhuArea(mosque, 3.8, 'WUDHU PUTRA', M.blue, M.floorBlue);
  wudhuArea(mosque, -3.8, 'WUDHU PUTRI', M.pink, M.floorPink);

  label(mosque, 'MASJID', 8.2, 4.2, 0, 4);
  return mosque;
}