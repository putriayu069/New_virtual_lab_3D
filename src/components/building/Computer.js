
import * as THREE from 'three';

export function createComputer(scene, x, z) {
  const group = new THREE.Group();

  const blackMaterial = new THREE.MeshStandardMaterial({
    color: 0x202938,
    roughness: 0.4
  });

  const screenMaterial = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x102b60,
    emissiveIntensity: 0.5
  });

  // Monitor
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.6, 0.08),
    blackMaterial
  );

  monitor.position.set(0, 1.55, -0.2);
  group.add(monitor);

  // Layar monitor
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.5, 0.015),
    screenMaterial
  );

  screen.position.set(0, 1.55, -0.15);
  group.add(screen);

  // Penyangga monitor
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.25, 0.12),
    blackMaterial
  );

  stand.position.set(0, 1.2, -0.2);
  group.add(stand);

  // Alas monitor
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.04, 0.25),
    blackMaterial
  );

  base.position.set(0, 1.12, -0.2);
  group.add(base);

  // Keyboard
  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.05, 0.25),
    blackMaterial
  );

  keyboard.position.set(0, 1.2, 0.25);
  group.add(keyboard);

  // Mouse
  const mouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.06, 0.18),
    blackMaterial
  );

  mouse.position.set(0.5, 1.2, 0.25);
  group.add(mouse);

  // CPU
  const cpu = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.75, 0.5),
    blackMaterial
  );

  cpu.position.set(0.85, 0.375, -0.2);
  group.add(cpu);

  group.position.set(x, 0, z);
  scene.add(group);

  return group;
}
