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

export const BUILDING_SCALE = 1.5; // 1 = ukuran semula
const S = BUILDING_SCALE;

// ---------- Gedung ----------
export function createBuilding() {
  const building = new THREE.Group();
  building.name = 'gedung';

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

  // ---------- Area tangga di kedua ujung gedung ----------
  // sx = +1 : kanan (dekat pintu belakang), sx = -1 : kiri (dekat pintu masuk, cermin)
  [1, -1].forEach((sx) => {
    box(floors[0], 4, 0.2, 24, M.corridor, 20 * sx, -0.1, 0);   // lantai area tangga
    box(floors[1], 4, 0.2, 4, M.corridor, 20 * sx, -0.1, 0);    // bordes lantai 2

    // Selasar lantai 2 di sebelah tangga (|x| 20..22, z 2..12), menyambung ke bordes
    box(floors[1], 2, 0.2, 10, M.corridor, 21 * sx, -0.1, 7);
    // Pagar pengaman di tepi lubang tangga (dibuka di dekat puncak supaya bisa berpindah)
    box(floors[1], 0.06, 0.9, 8.2, M.partition, 20.03 * sx, 0.45, 6.3);

    // Tiang penyangga selasar lantai 2 (sisi dalam & luar) + balok di bawah pelat
    [20.15, 21.85].forEach((x) => {
      [2.3, 7, 11.7].forEach((z) => {
        box(floors[1], 0.3, FLOOR_H, 0.3, M.partition, x * sx, -FLOOR_H / 2 - 0.1, z);
      });
      box(floors[1], 0.3, 0.3, 10, M.partition, x * sx, -0.35, 7);   // balok
    });

    // Pagar penutup bagian depan lubang tangga (sisi lorong/bordes)
    box(floors[1], 2, 0.9, 0.06, M.partition, 19 * sx, 0.45, 2.05);

    // Pagar tepi depan bordes lantai 2 + tiang & balok penyangga
    box(floors[1], 4, 0.9, 0.06, M.partition, 20 * sx, 0.45, -1.95);
    [18.15, 21.85].forEach((x) => {
      box(floors[1], 0.3, FLOOR_H, 0.3, M.partition, x * sx, -FLOOR_H / 2 - 0.1, -1.75);
    });
    box(floors[1], 4, 0.3, 0.3, M.partition, 20 * sx, -0.35, -1.75);
  });

  floors[0].add(createStairs());   // 2 tangga (kiri & kanan)
  floors.forEach(closeEnds);

  // ---------- Pintu belakang ----------
  // Ukuran HARUS sama dengan lubang di Entrance.js (OW * 2 = 1.5 dan DH = 2.6)
  const HOLE_W = 1.5;
  const HOLE_H = 2.6;
  const GAP = 0.01;     // celah daun-lubang
  const TRIM = 0.12;    // lebar lis kusen

  const backDoor = new THREE.Group();
  backDoor.position.set(22, 0, 0);     // tepat di tengah dinding area tangga
  backDoor.rotation.y = Math.PI / 2;   // local +z = arah luar (kantin)

  // Lis di sisi luar dinding, menutupi celah di tepi daun pintu
  const trimZ = T / 2 + 0.02;
  [-1, 1].forEach((s) =>
    box(backDoor, TRIM, HOLE_H + TRIM, 0.04, M.partition,
      s * (HOLE_W / 2 + TRIM / 2 - 0.02), (HOLE_H + TRIM) / 2, trimZ));
  box(backDoor, HOLE_W + TRIM * 2 - 0.04, TRIM, 0.05, M.partition,
    0, HOLE_H - 0.02 + TRIM / 2, trimZ + 0.005);

  // Daun pintu: di dalam lubang, sebidang dengan dinding
  const leafW = HOLE_W - GAP * 2;
  const leafH = HOLE_H - GAP * 2;
  const hinge = new THREE.Group();
  hinge.name = 'pintu';                              // supaya bisa dibuka dengan klik
  hinge.position.set(HOLE_W / 2 - GAP, 0, 0);        // engsel di sisi kanan
  box(hinge, leafW, leafH, 0.06, M.door, -leafW / 2, GAP + leafH / 2, 0);
  box(hinge, 0.1, 0.1, 0.16, M.gold, -(leafW - 0.25), 1.1, 0);   // gagang
  backDoor.add(hinge);

  // Atap teras di atas pintu belakang
  const PORCH_W = 3.4;    // lebar atap
  const PORCH_D = 2.8;    // panjang atap keluar dari dinding
  const PORCH_Y = 3.8;    // tinggi atap di sisi dinding
  const canopy = new THREE.Group();
  canopy.position.set(0, PORCH_Y, T / 2);   // mulai dari muka luar dinding
  canopy.rotation.x = 0.1;                  // sedikit miring ke depan (air hujan turun)
  box(canopy, PORCH_W, 0.12, PORCH_D, M.dark, 0, 0, PORCH_D / 2);
  box(canopy, PORCH_W + 0.1, 0.2, 0.08, M.white, 0, -0.04, PORCH_D);  // lis depan atap
  backDoor.add(canopy);

  // Dua tiang penyangga atap teras di sisi depan
  [-1.35, 1.35].forEach((x) =>
    box(backDoor, 0.14, 3.5, 0.14, M.partition, x, 1.75, 2.5)
  );

  // Papan nama digantung di bawah atap teras
  label(backDoor, 'PINTU BELAKANG', 0, 3.0, 1.35, 2.4);

  floors[0].add(backDoor);

  // ---------- Atap pelana gedung ----------
  const ROOF_MAT = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 });
  const OVERHANG = 1.2;   // atap keluar dari dinding
  const RISE = 2.5;       // tinggi bubungan
  const maxExtra = Math.max(0, ...plan.flat().map(([, f]) => f.extra || 0));
  const halfSpan = (CORRIDOR_D + ROOM_D) / 2 + ROOM_D / 2 + maxExtra + OVERHANG;
  const xMin = -22 - OVERHANG;            // sampai tangga kiri (pintu masuk)
  const xMax = 22 + T / 2 + OVERHANG;     // sampai tangga kanan (pintu belakang)

  // Penampang segitiga (x = arah depan-belakang gedung, y = tinggi), di-extrude sepanjang gedung
  const profile = new THREE.Shape();
  profile.moveTo(-halfSpan, 0);
  profile.lineTo(halfSpan, 0);
  profile.lineTo(0, RISE);
  profile.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(profile, {
    depth: xMax - xMin,
    bevelEnabled: false,
  });
  // Material [0] = tutup ujung (warna dinding), [1] = bidang miring (genteng)
  const roofMesh = new THREE.Mesh(roofGeo, [M.wall, ROOF_MAT]);
  roofMesh.rotation.y = Math.PI / 2;               // extrude sepanjang sumbu x
  roofMesh.position.set(xMin, WALL_H + 0.01, 0);   // duduk di atas dinding lantai 2
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;

  const roof = new THREE.Group();
  roof.name = 'atap';
  roof.scale.setScalar(S);
  roof.position.y = FLOOR_H * S;                   // dasar lantai 2
  roof.add(roofMesh);
  building.add(roof);

  // Masjid digeser mundur supaya tidak menabrak gedung yang sudah diperbesar
  const MOSQUE_GAP = 20; // makin besar, makin jauh di belakang gedung
  const dx = -20.5 * (S - 1);
  const mx = -8 + dx;
  const mz = -30 - MOSQUE_GAP;
  const mosque = createMosque();
  mosque.position.set(mx, 0, mz);
  building.add(mosque);

  // Jalan penghubung dari pintu masuk ke pintu masjid
  const entryX = -22 * S;        // dinding luar sisi pintu masuk
  const roadX = entryX - 3;      // jalan menyamping dari pintu masuk
  const doorX = mx - 9;          // titik di depan pintu masjid
  box(building, 5, 0.1, 4, M.corridor, entryX - 2.5, -0.15, 0);                 // depan pintu masuk
  box(building, 4, 0.1, 2 - mz, M.corridor, roadX, -0.16, (2 + mz) / 2);        // menuju belakang gedung
  box(building, Math.abs(doorX - roadX) + 4, 0.1, 4, M.corridor,
    (doorX + roadX) / 2, -0.15, mz);                                            // penyambung ke masjid
  box(building, 4, 0.1, 4, M.corridor, doorX, -0.15, mz);

  // Kantin di luar gedung, sisi kanan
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