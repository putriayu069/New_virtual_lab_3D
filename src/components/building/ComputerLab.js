import { M, box, table, chair, whiteboard } from './Shared.js';

export function computerLab(room) {
  whiteboard(room);
  [-1.8, 1, 3.8].forEach((x) => [-3, -0.5, 2].forEach((z) => {
    table(room, x, z, 0.9, 1.8);

    // Badan monitor (bisa diklik)
    box(room, 0.08, 0.55, 0.85, M.dark, x - 0.25, 1.25, z);
    const body = room.children[room.children.length - 1];

    // Layar dengan material sendiri
    box(room, 0.02, 0.47, 0.77, M.screen, x - 0.2, 1.25, z);
    const screen = room.children[room.children.length - 1];
    screen.material = M.screen.clone();
    screen.userData.offColor = screen.material.color.getHex();
    screen.userData.on = false;
    screen.userData.screen = screen;
    body.userData.screen = screen;

    box(room, 0.25, 0.05, 0.65, M.dark, x + 0.15, 0.88, z);
    chair(room, x + 0.9, z);
  }));
}