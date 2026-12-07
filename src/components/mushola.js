import { M, box } from './building/Shared.js';

export function mushola(room) {
  [-4, -2, 0, 2].forEach((x) => {
    [-3.2, -1.6, 0, 1.6].forEach((z) => {
      box(room, 1.6, 0.04, 1.1, M.green, x, 0.03, z);
      box(room, 0.15, 0.05, 0.8, M.gold, x - 0.55, 0.04, z);
    });
  });
  // Rak perlengkapan ibadah
  box(room, 0.7, 1.4, 2.4, M.wood, 5.3, 0.7, -2.5);
  [-3.2, -2.5, -1.8].forEach((z) => box(room, 0.5, 0.2, 0.5, M.white, 5.2, 1.52, z));
}