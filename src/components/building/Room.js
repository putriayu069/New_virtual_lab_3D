import * as THREE from 'three';

export function createRoom(scene) {

  const room = new THREE.Group();

  // Material
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xdce3eb,
    roughness: 0.8
  });

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2f5f9,
    roughness: 0.9
  });

  // Lantai
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.3, 12),
    floorMaterial
  );

  floor.position.y = -0.15;
  floor.receiveShadow = true;
  room.add(floor);

  // Dinding belakang bagian bawah
  const backBottom = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.95, 0.2),
    wallMaterial
  );

  backBottom.position.set(0, 1.475, -6);
  room.add(backBottom);

  // Dinding belakang bagian atas
  const backTop = new THREE.Mesh(
    new THREE.BoxGeometry(16, 1.35, 0.2),
    wallMaterial
  );

  backTop.position.set(0, 5.325, -6);
  room.add(backTop);

  // Dinding antara jendela
  for (const x of [-7.2, 0, 7.2]) {
    const width = x === 0 ? 7.2 : 1.6;

    const wallPart = new THREE.Mesh(
      new THREE.BoxGeometry(width, 1.7, 0.2),
      wallMaterial
    );

    wallPart.position.set(x, 3.8, -6);
    room.add(wallPart);
  }

  // Dinding kiri
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 6, 12),
    wallMaterial
  );

  leftWall.position.set(-8, 3, 0);
  room.add(leftWall);

  // Dinding kanan
  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 6, 12),
    wallMaterial
  );

  rightWall.position.set(8, 3, 0);
  room.add(rightWall);

  /// Dinding depan sebelah kiri pintu
const frontLeft = new THREE.Mesh(
  new THREE.BoxGeometry(11.25, 6, 0.2),
  wallMaterial
);

frontLeft.position.set(-2.375, 3, 6);
room.add(frontLeft);

// Dinding depan sebelah kanan pintu
const frontRight = new THREE.Mesh(
  new THREE.BoxGeometry(3.25, 6, 0.2),
  wallMaterial
);

frontRight.position.set(6.375, 3, 6);
room.add(frontRight);

// Dinding bagian atas pintu
const frontTop = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 2.8, 0.2),
  wallMaterial
);

frontTop.position.set(4, 4.6, 6);
room.add(frontTop);

  // Material kaca jendela
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.55,
    roughness: 0.2
  });

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
  });

  // Jendela belakang
  for (const x of [-5, 5]) {
    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.7, 0.08),
      glassMaterial
    );

    windowGlass.position.set(x, 3.8, -5.86);
    room.add(windowGlass);

    // Bingkai atas dan bawah
    for (const y of [2.95, 4.65]) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(2.95, 0.08, 0.12),
        frameMaterial
      );

      frame.position.set(x, y, -5.82);
      room.add(frame);
    }

    // Bingkai samping
    for (const offset of [-1.45, 1.45]) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.75, 0.12),
        frameMaterial
      );

      frame.position.set(x + offset, 3.8, -5.82);
      room.add(frame);
    }
  }

  // Papan tulis
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 1.5, 0.12),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5
    })
  );

  board.position.set(0, 2.7, -5.82);
  room.add(board);

  // Bingkai papan tulis
  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.7, 1.7, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x64748b
    })
  );

  boardFrame.position.set(0, 2.7, -5.9);
  room.add(boardFrame);

  // Garis pembatas lantai
  const grid = new THREE.GridHelper(
    16,
    16,
    0x94a3b8,
    0xcbd5e1
  );

  grid.position.y = 0.01;
  room.add(grid);

  // Lampu plafon
  const lampMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.8
  });

  for (const x of [-4, 0, 4]) {
    for (const z of [-3, 3]) {
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.08, 0.5),
        lampMaterial
      );

      lamp.position.set(x, 5.7, z);
      room.add(lamp);
    }
  }

  scene.add(room);

  return room;
}
