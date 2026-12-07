import * as THREE from 'three';
import { ROOM_W, ROOM_D, WALL_H, T, M, box, label, frontWall } from './Shared.js';
import { toilet } from './Toilet.js';

// ---------- Satu ruangan ----------
export function createRoomUnit({ name, fill }) {
  const room = new THREE.Group();
  room.name = name;
  room.userData.isRoom = true;
  box(room, ROOM_W, 0.2, ROOM_D, M.floor, 0, -0.1, 0);

  // Dinding samping
  [-1, 1].forEach((s) => {
    box(room, T, WALL_H, ROOM_D, M.wall, s * (ROOM_W / 2 - T / 2), WALL_H / 2, 0);
  });

  const isToilet = fill === toilet;
  frontWall(room, isToilet ? [-3, 3] : [3.5]);
  fill(room);
  if (!isToilet) label(room, name, 0, 2.5, ROOM_D / 2 + 0.7);
  return room;
}