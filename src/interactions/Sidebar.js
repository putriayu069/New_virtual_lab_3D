import * as THREE from 'three';
import { BUILDING_SCALE as S } from '../components/Building.js';

// Sudut pandang di dalam ruangan (koordinat relatif terhadap ruangan)
function getView(name, offsetX) {
  if (name === 'TOILET') {
    return { eye: [offsetX, 3.6, 4.6], target: [offsetX, 0.6, -1.5] };
  }
  if (name === 'PERPUSTAKAAN' || name === 'RUANG DOSEN') {
    return { eye: [3.8, 4.6, 4.6], target: [-0.8, 0.6, -3.2], maxDistance: 13 };
  }
  // Lab komputer dan ruang belajar: menghadap papan tulis
  return { eye: [5.2, 3.2, 3.8], target: [-0.5, 1, -0.5] };
}

const toTitle = (text) =>
  text.toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());

export function createSidebar(container, building, camera, controls) {
  const sidebar = document.createElement('div');
  sidebar.style.cssText = `
    position: absolute; top: 16px; right: 16px; bottom: 16px; width: 190px;
    overflow-y: auto; box-sizing: border-box; padding: 12px; z-index: 10;
    background: #ffffff; border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.12); font-family: Arial, sans-serif;
  `;
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(sidebar);

  let activeButton = null;

  function addTitle(text) {
    const title = document.createElement('div');
    title.textContent = text;
    title.style.cssText =
      'font-size: 13px; font-weight: bold; color: #172554; margin: 10px 0 6px;';
    sidebar.appendChild(title);
  }

  function addButton(text, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.style.cssText = `
      display: block; width: 100%; margin-bottom: 4px; padding: 8px 10px;
      text-align: left; font-size: 13px; cursor: pointer; border: none;
      border-radius: 6px; background: #f1f5f9; color: #1f2937;
    `;
    button.addEventListener('click', () => {
      if (activeButton) {
        activeButton.style.background = '#f1f5f9';
        activeButton.style.color = '#1f2937';
      }
      button.style.background = '#172554';
      button.style.color = '#ffffff';
      activeButton = button;
      onClick();
    });
    sidebar.appendChild(button);
    return button;
  }

  function moveCamera(eye, target, fov, maxDistance, showRoof = true) {
    const roof = building.getObjectByName('atap-masjid');
    if (roof) roof.visible = showRoof;

    // Papan nama disembunyikan saat berada di dalam ruangan
    const inside = maxDistance < 20;
    building.traverse((o) => {
      if (o.isSprite) o.visible = !inside;
    });
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.minDistance = 1;
    controls.maxDistance = maxDistance;

    // Hentikan sisa gerakan kamera sebelum berpindah
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(eye);
    controls.target.copy(target);
    controls.update();
    controls.enableDamping = damping;
  }

  function showOverview(floorNumber) {
    building.userData.showFloor(floorNumber);
    moveCamera(
      new THREE.Vector3(-30, 170, 130), new THREE.Vector3(8, 0, -15), 45, 400
    );
  }

  const overview = addButton('Seluruh Gedung', () => showOverview(0));

  const floors = building.children.filter((o) => o.name.startsWith('lantai-'));

  floors.forEach((floor, level) => {
    addTitle(`Lantai ${level + 1}`);
    addButton('Denah lantai', () => showOverview(level + 1));

    floor.children
      .filter((room) => room.userData.isRoom)
      .forEach((room) => {
        // Toilet dibagi menjadi dua tombol
        const entries = room.name === 'TOILET'
          ? [['Toilet Perempuan', -3], ['Toilet Laki-laki', 3]]
          : [[toTitle(room.name), 0]];

        entries.forEach(([text, offsetX]) => {
          addButton(text, () => {
            building.userData.showFloor(level + 1);
            building.updateMatrixWorld(true);
            const view = getView(room.name, offsetX);
            moveCamera(
              room.localToWorld(new THREE.Vector3(...view.eye)),
              room.localToWorld(new THREE.Vector3(...view.target)),
              70,
              (view.maxDistance || 8) * S
            );
          });
        });
      });
  });

  // Masjid (posisi kamera mengikuti letak masjid)
  const mosque = building.getObjectByName('masjid');
  const mosquePoint = (x, y, z) => {
    building.updateMatrixWorld(true);
    return mosque.localToWorld(new THREE.Vector3(x, y, z));
  };
  addTitle('Masjid');
  addButton('Tampak Luar', () => {
    building.userData.showFloor(0);
    moveCamera(mosquePoint(30, 15, -20), mosquePoint(0, 4, 0), 50, 150);
  });
  addButton('Dalam Masjid', () => {
    building.userData.showFloor(0);
    moveCamera(
      mosquePoint(6, 4.5, 5), mosquePoint(-3, 0.8, -1), 70, 9, false
    );
  });

  [['Wudhu Putra', 3.8], ['Wudhu Putri', -3.8]].forEach(([text, x]) => {
    addButton(text, () => {
      building.userData.showFloor(0);
      moveCamera(
        mosquePoint(x, 6, -13.2), mosquePoint(x, 0.5, -9.5), 65, 9
      );
    });
  });

  // Kantin
  const kantin = building.getObjectByName('kantin');
  const kantinPoint = (x, y, z) => {
    building.updateMatrixWorld(true);
    return kantin.localToWorld(new THREE.Vector3(x, y, z));
  };
  addTitle('Kantin');
  addButton('Tampak Luar', () => {
    building.userData.showFloor(0);
    moveCamera(kantinPoint(-6, 10, 18), kantinPoint(0, 1, 0), 50, 150);
  });
  addButton('Dalam Kantin', () => {
    building.userData.showFloor(0);
    moveCamera(kantinPoint(7, 3, 5), kantinPoint(-2, 0.8, -2), 70, 9);
  });

  overview.click();

return sidebar;
}