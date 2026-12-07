
import * as THREE from 'three';

export function createDoor(scene) {
  const doorGroup = new THREE.Group();

  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b5e3c,
    roughness: 0.7
  });

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x374151
  });

  const handleMaterial = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.8,
    roughness: 0.3
  });

  // Daun pintu
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 3.2, 0.12),
    doorMaterial
  );

  door.position.set(0.75, 1.6, 0);
  door.castShadow = true;
  doorGroup.add(door);

  // Gagang pintu
  const handle = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 16, 16),
    handleMaterial
  );

  handle.position.set(1.3, 1.6, 0.1);
  doorGroup.add(handle);

  // Bingkai pintu
  const frame = new THREE.Group();

  for (const x of [-0.08, 1.58]) {
    const side = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 3.4, 0.25),
      frameMaterial
    );

    side.position.set(x, 1.7, 0);
    frame.add(side);
  }

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.12, 0.25),
    frameMaterial
  );

  top.position.set(0.75, 3.4, 0);
  frame.add(top);

  // Posisi pintu di bagian depan ruangan
  doorGroup.position.set(3.25, 0, 6.05);
  frame.position.set(3.25, 0, 6.05);

  // Informasi pintu
  doorGroup.userData.isDoor = true;
  doorGroup.userData.open = false;

  scene.add(frame);
  scene.add(doorGroup);

  return doorGroup;
}
