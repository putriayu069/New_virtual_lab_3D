import { WALL_H, M, box, table, chair, whiteboard } from './Shared.js';

export function classroom(room) {
  whiteboard(room);
  [-1.8, 1, 3.8].forEach((x) => [-3, -0.5, 2].forEach((z) => {
    table(room, x, z, 0.8, 1.4);
    chair(room, x + 0.8, z);
  }));
  // Proyektor
  box(room, 0.6, 0.25, 0.5, M.dark, 0, WALL_H - 0.2, 0);
}