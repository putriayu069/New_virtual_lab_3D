import * as THREE from 'three';
import { ROOM_W, ROOM_D, CORRIDOR_D, FLOOR_H, WALL_H, LOW_H, T, M, box, label } from './building/Shared.js';
import { createRoomUnit } from './building/RoomUnit.js';
import { computerLab } from './building/ComputerLab.js';
import { classroom } from './building/Classroom.js';
import { library } from './building/Library.js';
import { toilet } from './building/Toilet.js';
import { lecturerRoom } from './building/LecturerRoom.js';
import { createStairs } from './building/Staircase.js';
import { closeEnds } from './building/Entrance.js';
import { createMosque } from './building/Masjid.js';
import { createKantin } from './building/Kantin.js';

// IMPORT TAMAN OUTDOOR (Pastikan file OutdoorArea.js sudah dibuat di folder environment)
import { createOutdoorArea } from './environment/OutdoorArea.js'; 

export const BUILDING_SCALE = 1.5; // 1 = ukuran semula
const S = BUILDING_SCALE;

// ---------- Gedung ----------
export function createBuilding() {
  const building = new THREE.Group();
  building.name = 'gedung';

  // =========================================================================
  // 1. TAMBAHKAN TAMAN & OUTDOOR AREA DI SINI
  // =========================================================================
  const taman = createOutdoorArea();
  // Posisi (0,0,0) agar rumput menutupi seluruh area dasar gedung
  taman.position.set(0, 0, 0); 
  building.add(taman);
  // =========================================================================

  // Urutan: 3 ruangan sisi belakang, lalu 3 ruangan sisi depan
  const plan = [
    [
      ['LAB KOMPUTER 1', computerLab], ['LAB KOMPUTER 2', computerLab], ['PERPUSTAKAAN', library],
      ['RUANG BELAJAR 1', classroom], ['RUANG BELAJAR 2', classroom], ['TOILET', toilet],
    ],
    [
      ['LAB KOMPUTER 3', computerLab], ['LAB KOMPUTER 4', computerLab], ['LAB KOMPUTER 5', computerLab],
      ['RUANG BELAJAR 3', classroom], ['RUANG BELAJAR 4', classroom], ['RUANG DOSEN', lecturerRoom],
    ],
  ];

  const floors = plan.map((rooms, level) => {
    const floor = new THREE.Group();
    floor.name = `lantai-${level + 1}`;
    floor.position.y = level * FLOOR_H * S;
    floor.scale.setScalar(S);

    rooms.forEach(([name, fill], i) => {
      const back = i < 3;
      const room = createRoomUnit({ name, fill });
      const z = (CORRIDOR_D + ROOM_D) / 2;
      room.position.set(((i % 3) - 1) * ROOM_W, 0, back ? -z : z);
      if (!back) room.rotation.y = Math.PI; // pintu menghadap lorong
      floor.add(room);

      // Dinding luar (mundur jika ruangan diperbesar)
      const extra = fill.extra || 0;
      const h = back ? WALL_H : LOW_H;
      const wallZ = z + ROOM_D / 2 + extra;
      box(floor, ROOM_W, h, T, M.wall,
        room.position.x, h / 2, back ? -wallZ : wallZ);

      // Tiang penyangga untuk perluasan di lantai 2
      if (extra && level > 0) {
        [-1, 1].forEach((s) => {
          box(floor, 0.4, FLOOR_H, 0.4, M.partition,
            room.position.x + s * (ROOM_W / 2 - 0.3), -FLOOR_H / 2 - 0.2,
            back ? -wallZ + 0.3 : wallZ - 0.3);
        });
      }
    });

    // Lorong utama
    box(floor, ROOM_W * 3, 0.2, CORRIDOR_D, M.corridor, 0, -0.1, 0);
    building.add(floor);
    return floor;
  });

  // Area tangga di sisi kanan gedung
  box(floors[0], 4, 0.2, 24, M.corridor, 20, -0.1, 0);
  box(floors[1], 4, 0.2, 4, M.corridor, 20, -0.1, 0); // bordes lantai 2
  floors[0].add(createStairs());
  floors.forEach(closeEnds);

  // Pintu belakang di ujung kanan gedung (seberang pintu masuk, menghadap kantin)
  const backDoor = new THREE.Group();
  backDoor.position.set(22.2, 0, 0);   // ubah z kalau menabrak tangga
  backDoor.rotation.y = Math.PI / 2;   // menghadap ke kanan (arah kantin)

  box(backDoor, 1.8, 2.6, 0.12, M.partition, 0, 1.3, -0.02);  // kusen

  const hinge = new THREE.Group();
  hinge.name = 'pintu';                // supaya bisa dibuka dengan klik
  hinge.position.x = 0.7;              // engsel di sisi kanan, pintu membuka ke luar
  box(hinge, 1.4, 2.4, 0.08, M.door, -0.7, 1.2, 0.1);
  box(hinge, 0.1, 0.1, 0.16, M.gold, -1.2, 1.2, 0.1);          // gagang
  backDoor.add(hinge);

  label(backDoor, 'PINTU BELAKANG', 0, 3.3, 0.3, 3.2);
  floors[0].add(backDoor);

  // Masjid digeser mundur supaya tidak menabrak gedung yang sudah diperbesar
  const MOSQUE_GAP = 20; // makin besar, makin jauh di belakang gedung
  const dx = -20.5 * (S - 1);
  const mx = -8 + dx;
  const mz = -30 - MOSQUE_GAP;
  const mosque = createMosque();
  mosque.position.set(mx, 0, mz);
  building.add(mosque);

  // Jalan penghubung dari pintu masuk ke pintu masjid
  const roadX = -21 + dx;   // jalan menyamping dari pintu masuk
  const doorX = mx - 9;     // titik di depan pintu masjid
  box(building, 5, 0.1, 4, M.corridor, -20.5 * S, -0.15, 0);                    // depan pintu masuk
  box(building, 4, 0.1, 2 - mz, M.corridor, roadX, -0.16, (2 + mz) / 2);        // menuju belakang gedung
  box(building, Math.abs(doorX - roadX) + 4, 0.1, 4, M.corridor,
    (doorX + roadX) / 2, -0.15, mz);                                            // penyambung ke masjid
  box(building, 4, 0.1, 4, M.corridor, doorX, -0.15, mz);  
  
  // Kantin di luar gedung, sisi kanan (setelah area tangga)
  const KANTIN_GAP = 25;            // jarak dari gedung ke kantin, makin besar makin jauh
  const edgeX = 22 * S;             // tepi kanan gedung (area tangga)
  const kantin = createKantin();
  kantin.position.set(edgeX + KANTIN_GAP + 8, 0, 0);
  building.add(kantin);

  // Jalan dari pintu belakang gedung ke kantin
  box(building, KANTIN_GAP, 0.1, 4, M.corridor,
    edgeX + KANTIN_GAP / 2, -0.15, 0);

  // 0 = semua lantai, 1 = lantai 1, 2 = lantai 2
  building.userData.showFloor = (n) => {
    floors.forEach((f, i) => { f.visible = n === 0 || n === i + 1; });
  };
  window.addEventListener('keydown', (e) => {
    if (['0', '1', '2'].includes(e.key)) building.userData.showFloor(Number(e.key));
  });

  return building;
}