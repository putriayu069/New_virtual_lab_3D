
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createCameraControls(camera, renderer) {
  const controls = new OrbitControls(camera, renderer.domElement);

  // Animasi gerakan kamera
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;

  // Aktifkan kontrol kamera menggunakan mouse
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;

  // Kecepatan pergerakan kamera
  controls.rotateSpeed = 1.5;
  controls.zoomSpeed = 1.2;
  controls.panSpeed = 1.5;

  // Pengaturan pergeseran kamera
  controls.screenSpacePanning = true;

  // Atur fungsi tombol mouse
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };

  // Batas zoom kamera
  controls.minDistance = 1;
  controls.maxDistance = 400;

  // Batas sudut kamera
  controls.minPolarAngle = 0.1;
  controls.maxPolarAngle = Math.PI / 2.05;

  // Nonaktifkan navigasi menggunakan tombol keyboard
  // Tombol panah digunakan khusus untuk First Person
  controls.enableKeys = false;

  // Hilangkan menu klik kanan browser
  renderer.domElement.addEventListener(
    'contextmenu',
    (event) => event.preventDefault()
  );

  // Pengaturan kursor mouse
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.cursor = 'grab';

  renderer.domElement.addEventListener('pointerdown', () => {
    renderer.domElement.style.cursor = 'grabbing';
  });

  window.addEventListener('pointerup', () => {
    renderer.domElement.style.cursor = 'grab';
  });

  // Kembalikan kontrol kamera
  return controls;
}
