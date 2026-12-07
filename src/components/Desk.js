
import * as THREE from 'three';

export function createDesk(scene, x, z) {
  const group = new THREE.Group();

  const deskMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b7653,
    roughness: 0.7
  });

  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x374151
  });

  // Permukaan meja
  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.12, 1),
    deskMaterial
  );

  tabletop.position.y = 1.1;
  tabletop.castShadow = true;
  group.add(tabletop);

  // Kaki meja
  for (const px of [-0.95, 0.95]) {
    for (const pz of [-0.4, 0.4]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.05, 0.08),
        legMaterial
      );

      leg.position.set(px, 0.525, pz);
      group.add(leg);
    }
  }

  group.position.set(x, 0, z);
  scene.add(group);

  return group;
}
