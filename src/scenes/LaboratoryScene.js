
import * as THREE from 'three';

import { createCameraControls } from '../interactions/CameraControl.js';
import { createWalkControls } from '../interactions/WalkControl.js';
import { createBuilding } from '../components/Building.js';
import { createSidebar } from '../interactions/Sidebar.js';

export function createLaboratoryScene(container) {
  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8edf4);

  // Kamera
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    500
  );

  camera.position.set(8, 40, 48);

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(renderer.domElement);

  // Pencahayaan
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
  directionalLight.position.set(15, 35, 20);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.set(2048, 2048);

  Object.assign(directionalLight.shadow.camera, {
    left: -80,
    right: 80,
    top: 80,
    bottom: -80,
    far: 250,
  });

  directionalLight.shadow.bias = -0.0005;
  scene.add(directionalLight);

  // Gedung
  const building = createBuilding();
  scene.add(building);

  // Kumpulkan semua pintu
  const doors = [];

  building.traverse((object) => {
    if (object.name === 'pintu') {
      object.rotation.y = 0;
      object.userData.open = false;
      doors.push(object);
    }
  });

  // Kontrol kamera overview
  const controls = createCameraControls(camera, renderer);
  controls.target.set(8, 0, -15);
  controls.maxDistance = 400;
  controls.update();

  // Kontrol kamera berjalan
  const walkControls = createWalkControls(
    camera,
    renderer,
    building,
    controls
  );

  // Sidebar
  createSidebar(container, building, camera, controls);

  // Interaksi objek
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const pointerStart = new THREE.Vector2();

  const toTitle = (text) =>
    text.toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());

  // Objek terdepan yang terlihat
  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    return raycaster
      .intersectObject(building, true)
      .find(({ object }) => {
        for (let o = object; o; o = o.parent) {
          if (!o.visible) return false;
        }

        return !object.isSprite;
      });
  }

  // Nyalakan atau matikan layar komputer
  function toggleScreen(screen) {
    const on = !screen.userData.on;

    screen.userData.on = on;
    screen.material.color.set(
      on ? 0x38bdf8 : screen.userData.offColor
    );

    if (screen.material.emissive) {
      screen.material.emissive.set(on ? 0x38bdf8 : 0x000000);
      screen.material.emissiveIntensity = on ? 0.8 : 0;
    }
  }

  // Sorotan ruangan
  const highlight = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.35,
      depthTest: false,
    })
  );

  highlight.renderOrder = 10;
  highlight.visible = false;
  scene.add(highlight);

  // Tooltip nama ruangan
  const tooltip = document.createElement('div');

  tooltip.style.cssText = `
    position: absolute;
    z-index: 20;
    display: none;
    pointer-events: none;
    padding: 6px 10px;
    border-radius: 6px;
    font: bold 13px Arial, sans-serif;
    background: #172554;
    color: #ffffff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.25);
  `;

  container.appendChild(tooltip);

  const roomBox = new THREE.Box3();
  const roomSize = new THREE.Vector3();
  const roomCenter = new THREE.Vector3();

  let hoveredRoom = null;
  let lastMove = 0;

  function hideHover() {
    hoveredRoom = null;
    highlight.visible = false;
    tooltip.style.display = 'none';
  }

  // Hover ruangan
  renderer.domElement.addEventListener('pointermove', (event) => {
    // Jangan jalankan hover dalam mode berjalan
    if (walkControls.walkingMode) {
      hideHover();
      return;
    }

    if (event.buttons !== 0) {
      hideHover();
      return;
    }

    const now = performance.now();

    if (now - lastMove < 50) return;

    lastMove = now;

    const hit = pick(event);

    let room = hit?.object;

    while (room && !room.userData.isRoom) {
      room = room.parent;
    }

    if (!room) {
      hideHover();
      return;
    }

    if (room !== hoveredRoom) {
      hoveredRoom = room;

      roomBox.setFromObject(room);
      roomBox.getSize(roomSize);
      roomBox.getCenter(roomCenter);

      highlight.scale.set(roomSize.x, 0.3, roomSize.z);

      highlight.position.set(
        roomCenter.x,
        roomBox.min.y + 0.15,
        roomCenter.z
      );

      highlight.visible = true;
    }

    const rect = container.getBoundingClientRect();

    tooltip.textContent = toTitle(room.name);
    tooltip.style.left = `${event.clientX - rect.left + 14}px`;
    tooltip.style.top = `${event.clientY - rect.top + 14}px`;
    tooltip.style.display = 'block';
  });

  renderer.domElement.addEventListener('pointerleave', hideHover);

  renderer.domElement.addEventListener('pointerdown', (event) => {
    pointerStart.set(event.clientX, event.clientY);
  });

  // Klik pintu dan komputer
  renderer.domElement.addEventListener('click', (event) => {
    // Jangan jalankan interaksi objek saat mode berjalan
    if (walkControls.walkingMode) return;

    const moved = Math.hypot(
      event.clientX - pointerStart.x,
      event.clientY - pointerStart.y
    );

    if (moved > 5) return;

    const hit = pick(event);

    if (!hit) return;

    // Klik komputer
    const screen = hit.object.userData.screen;

    if (screen) {
      toggleScreen(screen);
      return;
    }

    // Klik pintu
    let target = hit.object;

    while (target && target.name !== 'pintu') {
      target = target.parent;
    }

    if (target) {
      target.userData.open = !target.userData.open;
    }
  });

  // Animasi utama
  function animate() {
    requestAnimationFrame(animate);

    // Animasi pintu
    doors.forEach((door) => {
      door.rotation.y = THREE.MathUtils.lerp(
        door.rotation.y,
        door.userData.open ? Math.PI / 2 : 0,
        0.08
      );
    });

    // Pisahkan kontrol overview dan mode berjalan
    if (walkControls.walkingMode) {
      walkControls.update();
    } else {
      controls.update();
    }

    renderer.render(scene, camera);
  }

  animate();

  // Responsive
  function onResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );
  }

  window.addEventListener('resize', onResize);

  return {
    scene,
    camera,
    renderer,
    controls,
    walkControls,
    building,
    doors,
  };
}
