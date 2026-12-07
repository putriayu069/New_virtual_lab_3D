import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { M } from '../components/building/Shared.js';
import { createCollision } from './Collision.js';

export function createWalkControls(camera, renderer, building, orbitControls) {
  const pointer = new PointerLockControls(camera, renderer.domElement);

  const keys = new Set();

  const direction = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const bounds = new THREE.Box3().setFromObject(building);

  const eyeHeight = 2.35;
  const speed = 8;
  const turnSpeed = 2;

  let walkingMode = false;
  let lastTime = 0;

  // Menyimpan kamera tampilan 3D
  const savedPosition = new THREE.Vector3();
  const savedTarget = new THREE.Vector3();

  // Menyimpan posisi dan arah terakhir Mode Berjalan
  let lastWalkPosition = null;
  let lastWalkQuaternion = null;

  // Batas area berjalan
  const minX = bounds.min.x + 0.5;
  const maxX = bounds.max.x - 0.5;
  const minZ = bounds.min.z + 0.5;
  const maxZ = bounds.max.z + 3;

  const floorY = bounds.min.y;

  // Raycaster untuk interaksi pintu
  const doorRaycaster = new THREE.Raycaster();
  doorRaycaster.far = 4;

  // Raycaster untuk mendeteksi lantai dan anak tangga
  const groundRaycaster = new THREE.Raycaster();
  groundRaycaster.far = 2.5;

  const downDirection = new THREE.Vector3(0, -1, 0);

  // Kumpulkan permukaan yang dapat diinjak
  const walkableMeshes = [];

  building.traverse((object) => {
    if (!object.isMesh) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    const isWalkable =
      object.userData.walkable === true ||
      materials.includes(M.floor) ||
      materials.includes(M.corridor);

    if (isWalkable) {
      walkableMeshes.push(object);
    }
  });

  // Tabrakan dengan dinding, pagar, dan pintu tertutup
  const collision = createCollision(building);

  // Panel tombol
  const controlsPanel = document.createElement('div');

  controlsPanel.style.cssText = `
    position: absolute;
    top: 15px;
    right: 175px;
    left: auto;
    z-index: 100;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  `;

  // Tombol masuk Mode Berjalan
  const enterButton = document.createElement('button');
  enterButton.textContent = 'Mode Berjalan';

  // Tombol kembali ke tampilan 3D
  const exitButton = document.createElement('button');
  exitButton.textContent = 'Kembali ke Tampilan 3D';
  exitButton.style.display = 'none';

  [enterButton, exitButton].forEach((button) => {
    button.style.cssText = `
      padding: 10px 15px;
      border: none;
      border-radius: 7px;
      background: #2563eb;
      color: white;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    `;
  });

  controlsPanel.appendChild(enterButton);
  controlsPanel.appendChild(exitButton);

  renderer.domElement.parentElement.appendChild(controlsPanel);

  // Informasi kontrol
  const instruction = document.createElement('div');

  instruction.innerHTML = `
    <strong>Kontrol Mode Berjalan</strong><br>
    ↑ : Maju<br>
    ↓ : Mundur<br>
    ← : Putar kiri<br>
    → : Putar kanan<br>
    Mouse : Melihat sekitar<br>
    E : Buka / tutup pintu<br>
    Q : Keluar dari mode berjalan
  `;

  instruction.style.cssText = `
    position: absolute;
    left: 15px;
    bottom: 15px;
    z-index: 100;
    display: none;
    padding: 12px 15px;
    border-radius: 8px;
    background: rgba(15, 23, 42, 0.88);
    color: white;
    font: 13px/1.8 Arial, sans-serif;
    pointer-events: none;
  `;

  renderer.domElement.parentElement.appendChild(instruction);

  // ==========================================
  // INTERAKSI PINTU DENGAN TOMBOL E
  // ==========================================

  function interactWithDoor() {
    doorRaycaster.setFromCamera(
      new THREE.Vector2(0, 0),
      camera
    );

    const hits = doorRaycaster.intersectObject(building, true);

    // Periksa objek terdekat terlebih dahulu
    if (hits.length === 0) return;

    let target = hits[0].object;

    while (target && target !== building) {
      if (target.name === 'pintu') {
        target.userData.open = !target.userData.open;
        return;
      }

      target = target.parent;
    }
  }

  // ==========================================
  // DETEKSI PERMUKAAN LANTAI DAN TANGGA
  // ==========================================

  function getGroundHeight(x, z, currentFeetY) {
    building.updateMatrixWorld(true);

    const origin = new THREE.Vector3(
      x,
      currentFeetY + 0.7,
      z
    );

    groundRaycaster.set(origin, downDirection);

    const hits = groundRaycaster.intersectObjects(
      walkableMeshes,
      false
    );

    for (const hit of hits) {
      if (!hit.face) continue;

      const normal = hit.face.normal
        .clone()
        .transformDirection(hit.object.matrixWorld);

      // Hanya permukaan yang menghadap ke atas
      if (normal.y > 0.85) {
        return hit.point.y;
      }
    }

    return null;
  }

  // ==========================================
  // KEYBOARD
  // ==========================================

  function onKeyDown(event) {
    if (!walkingMode) return;

    const key = event.key.toLowerCase();

    // Q untuk keluar dari Mode Berjalan
    if (key === 'q') {
      event.preventDefault();
      exit();
      return;
    }

    if (!pointer.isLocked) return;

    // E untuk membuka atau menutup pintu
    if (key === 'e') {
      event.preventDefault();
      interactWithDoor();
      return;
    }

    if (
      key === 'arrowup' ||
      key === 'arrowdown' ||
      key === 'arrowleft' ||
      key === 'arrowright'
    ) {
      event.preventDefault();
      keys.add(key);
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  // ==========================================
  // MASUK MODE BERJALAN
  // ==========================================

  function enter() {
    if (walkingMode) return;

    // Simpan posisi tampilan 3D
    savedPosition.copy(camera.position);
    savedTarget.copy(orbitControls.target);

    walkingMode = true;
    keys.clear();

    if (lastWalkPosition && lastWalkQuaternion) {
      // Lanjutkan dari posisi terakhir
      camera.position.copy(lastWalkPosition);
      camera.quaternion.copy(lastWalkQuaternion);
    } else {
      // Posisi awal Mode Berjalan
      camera.position.set(
        (bounds.min.x + bounds.max.x) / 2,
        floorY + eyeHeight,
        bounds.max.z + 2
      );

      camera.rotation.order = 'YXZ';
      camera.rotation.set(0, 0, 0);
    }

    orbitControls.enabled = false;

    enterButton.style.display = 'none';
    exitButton.style.display = 'block';
    instruction.style.display = 'block';

    lastTime = performance.now();

    pointer.lock();
  }

  // ==========================================
  // KELUAR MODE BERJALAN
  // ==========================================

  function exit() {
    if (!walkingMode) return;

    // Simpan posisi dan arah pandangan terakhir
    lastWalkPosition = camera.position.clone();
    lastWalkQuaternion = camera.quaternion.clone();

    walkingMode = false;
    keys.clear();

    if (pointer.isLocked) {
      pointer.unlock();
    }

    orbitControls.enabled = true;

    // Kembalikan kamera ke tampilan 3D
    camera.position.copy(savedPosition);

    orbitControls.target.copy(savedTarget);
    orbitControls.update();

    enterButton.style.display = 'block';
    exitButton.style.display = 'none';
    instruction.style.display = 'none';
  }

  // Klik area 3D untuk mengunci mouse kembali
  function onCanvasClick() {
    if (walkingMode && !pointer.isLocked) {
      pointer.lock();
    }
  }

  // ==========================================
  // PERGERAKAN KAMERA
  // ==========================================

  function update(now = performance.now()) {
    if (!walkingMode || !pointer.isLocked) return;

    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Putar kamera
    if (keys.has('arrowleft')) {
      camera.rotation.y += turnSpeed * delta;
    }

    if (keys.has('arrowright')) {
      camera.rotation.y -= turnSpeed * delta;
    }

    // Ambil arah depan kamera
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    direction.set(0, 0, 0);

    if (keys.has('arrowup')) {
      direction.add(forward);
    }

    if (keys.has('arrowdown')) {
      direction.sub(forward);
    }

    if (direction.lengthSq() > 0) {
      direction.normalize();
      direction.multiplyScalar(speed * delta);

      const currentFeetY = camera.position.y - eyeHeight;

      let nextX = camera.position.x + direction.x;
      let nextZ = camera.position.z + direction.z;

      // Batasi area berjalan
      nextX = THREE.MathUtils.clamp(nextX, minX, maxX);
      nextZ = THREE.MathUtils.clamp(nextZ, minZ, maxZ);

      // Tahan di dinding / pagar / pintu tertutup (meluncur di sepanjang dinding)
      const moved = collision.resolve(
        camera.position.x,
        camera.position.z,
        nextX,
        nextZ,
        currentFeetY
      );
      nextX = moved.x;
      nextZ = moved.z;

      // Deteksi permukaan di posisi tujuan
      const nextGroundY = getGroundHeight(
        nextX,
        nextZ,
        currentFeetY
      );

      if (nextGroundY !== null) {
        const heightDifference = nextGroundY - currentFeetY;

        // Batas naik dan turun mengikuti anak tangga
        if (
          heightDifference <= 0.42 &&
          heightDifference >= -0.8
        ) {
          camera.position.x = nextX;
          camera.position.z = nextZ;
          camera.position.y = nextGroundY + eyeHeight;
        }
      } else {
        // Pergerakan biasa ketika tidak berada di permukaan
        // lantai atau tangga yang terdeteksi
        camera.position.x = nextX;
        camera.position.z = nextZ;
      }
    }
  }

  function onUnlock() {
    keys.clear();
  }

  // ==========================================
  // HUBUNGKAN EVENT
  // ==========================================

  enterButton.addEventListener('click', enter);
  exitButton.addEventListener('click', exit);

  renderer.domElement.addEventListener('click', onCanvasClick);

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);

  pointer.addEventListener('unlock', onUnlock);

  // ==========================================
  // BERSIHKAN EVENT
  // ==========================================

  function dispose() {
    if (pointer.isLocked) {
      pointer.unlock();
    }

    enterButton.removeEventListener('click', enter);
    exitButton.removeEventListener('click', exit);

    renderer.domElement.removeEventListener(
      'click',
      onCanvasClick
    );

    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);

    pointer.removeEventListener('unlock', onUnlock);

    controlsPanel.remove();
    instruction.remove();

    pointer.dispose?.();
  }

  return {
    enter,
    exit,
    update,
    dispose,

    get active() {
      return walkingMode && pointer.isLocked;
    },

    get walkingMode() {
      return walkingMode;
    },

    get locked() {
      return pointer.isLocked;
    },
  };
}