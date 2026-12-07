import * as THREE from 'three';
import { M } from '../components/building/Shared.js';

// ==========================================
// TABRAKAN: dinding, pagar, tiang, dan pintu tertutup
// Pintu yang sedang terbuka tidak menghalangi, jadi pemain
// hanya bisa lewat dinding melalui lubang pintu yang dibuka.
// ==========================================

export function createCollision(
  building,
  { radius = 0.4, bodyBottom = 0.5, bodyTop = 1.8, doorRange = 5 } = {}
) {
  building.updateMatrixWorld(true);

  const solidBoxes = []; // dinding, pagar, tiang (tidak bergerak)
  const doors = [];      // semua grup bernama 'pintu'

  building.traverse((object) => {
    if (object.name === 'pintu') doors.push(object);

    if (!object.isMesh || !(object.geometry instanceof THREE.BoxGeometry)) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    if (materials.includes(M.wall) || materials.includes(M.partition)) {
      solidBoxes.push(new THREE.Box3().setFromObject(object));
    }
  });

  const doorBox = new THREE.Box3();
  const doorPos = new THREE.Vector3();

  function overlaps(box, x, z, feetY) {
    return (
      x + radius > box.min.x && x - radius < box.max.x &&
      z + radius > box.min.z && z - radius < box.max.z &&
      feetY + bodyTop > box.min.y && feetY + bodyBottom < box.max.y
    );
  }

  function isBlocked(x, z, feetY) {
    for (const box of solidBoxes) {
      if (overlaps(box, x, z, feetY)) return true;
    }

    for (const door of doors) {
      // Pintu yang sudah terbuka tidak menghalangi
      if (door.userData.open && Math.abs(door.rotation.y) > 0.5) continue;

      door.getWorldPosition(doorPos);
      if (Math.abs(doorPos.x - x) > doorRange || Math.abs(doorPos.z - z) > doorRange) continue;

      doorBox.setFromObject(door);
      if (overlaps(doorBox, x, z, feetY)) return true;
    }

    return false;
  }

  // Hitung posisi tujuan dengan meluncur di sepanjang dinding
  function resolve(fromX, fromZ, toX, toZ, feetY) {
    // Kalau sudah terjepit (misalnya pintu menutup di badan), biarkan keluar
    if (isBlocked(fromX, fromZ, feetY)) return { x: toX, z: toZ };

    if (!isBlocked(toX, toZ, feetY)) return { x: toX, z: toZ };
    if (!isBlocked(toX, fromZ, feetY)) return { x: toX, z: fromZ };
    if (!isBlocked(fromX, toZ, feetY)) return { x: fromX, z: toZ };
    return { x: fromX, z: fromZ };
  }

  return { isBlocked, resolve };
}