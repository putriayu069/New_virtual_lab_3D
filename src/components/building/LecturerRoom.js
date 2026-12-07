import { M, box, table } from './Shared.js';
import { D, extendRoom, seat, plant } from './Decor.js';

// Meja kerja dosen dengan sekat dan komputer
function workDesk(parent, x, z) {
  table(parent, x, z, 1.3, 2);
  box(parent, 0.08, 0.7, 2.1, D.sofa, x - 0.68, 1.15, z);      // sekat
  box(parent, 0.1, 0.1, 0.25, M.dark, x - 0.35, 0.9, z);
  box(parent, 0.08, 0.5, 0.8, M.dark, x - 0.35, 1.2, z);
  box(parent, 0.02, 0.42, 0.72, M.screen, x - 0.3, 1.2, z);
  box(parent, 0.25, 0.04, 0.6, M.dark, x + 0.15, 0.87, z);
  box(parent, 0.3, 0.15, 0.4, M.white, x - 0.1, 0.93, z + 0.7); // berkas
  seat(parent, x + 1.1, z, '+x');
}

export function lecturerRoom(room) {
  extendRoom(room, lecturerRoom.extra);

  // Area kerja
  [-4.4, -1.1, 2.2].forEach((x) => [-1.9, 0.5].forEach((z) => {
    workDesk(room, x, z);
  }));

  // Area rapat di bagian belakang
  box(room, 7.4, 0.02, 4, D.rugRed, -0.8, 0.01, -6.2);
  table(room, -0.8, -6.2, 4.6, 1.7);
  [-2.4, -0.8, 0.8].forEach((x) => {
    seat(room, x, -4.9, '+z');
    seat(room, x, -7.5, '-z');
  });
  [-2.2, -0.6, 0.8].forEach((x) => box(room, 0.5, 0.04, 0.35, M.white, x, 0.88, -6.2));

  // Papan tulis rapat
  box(room, 4.2, 1.7, 0.08, M.dark, -0.8, 2, -8.82);
  box(room, 4.05, 1.55, 0.06, M.white, -0.8, 2, -8.77);

  // Lemari arsip
  [-6.6, -4.7, -2.8, -0.9].forEach((z) => {
    box(room, 0.7, 2.4, 1.7, D.darkWood, 5.45, 1.2, z);
    box(room, 0.04, 2.2, 0.04, M.dark, 5.08, 1.2, z);
    [-0.15, 0.15].forEach((dz) => box(room, 0.06, 0.3, 0.06, M.gold, 5.06, 1.2, z + dz));
  });

  // Sofa tamu dan meja
  box(room, 2.4, 0.02, 2.6, D.cream, -3.7, 0.01, 3.2);
  box(room, 3, 0.5, 1, D.sofa, -3.7, 0.35, 4);
  box(room, 3, 0.8, 0.25, D.sofa, -3.7, 0.9, 4.6);
  [-5.25, -2.15].forEach((x) => box(room, 0.2, 0.8, 1, D.sofa, x, 0.5, 4));
  table(room, -3.7, 2.6, 1.6, 0.8);

  // Dispenser dan tanaman
  box(room, 0.6, 1.2, 0.6, M.white, 0.2, 0.6, 4.5);
  box(room, 0.4, 0.5, 0.4, M.mirror, 0.2, 1.45, 4.5);
  plant(room, 5.3, 1.2);
  plant(room, 5.3, -8.3);
  plant(room, -5.4, -8.3);
}

lecturerRoom.extra = 4; // tambahan panjang ruangan