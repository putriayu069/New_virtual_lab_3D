
import * as THREE from 'three';

export function createPosSatpam() {
  const group = new THREE.Group();
  group.name = 'pos-satpam';

  // ==========================================================
  // MATERIAL
  // ==========================================================

  const M = {
    wall: new THREE.MeshStandardMaterial({
      color: 0xe5e2d8,
      roughness: 0.85
    }),

    concrete: new THREE.MeshStandardMaterial({
      color: 0x999b98,
      roughness: 0.95
    }),

    white: new THREE.MeshStandardMaterial({
      color: 0xf5f5f0,
      roughness: 0.8
    }),

    roof: new THREE.MeshStandardMaterial({
      color: 0x9b351f,
      roughness: 0.85
    }),

    roofDark: new THREE.MeshStandardMaterial({
      color: 0x702b1c,
      roughness: 0.9
    }),

    wood: new THREE.MeshStandardMaterial({
      color: 0x81502e,
      roughness: 0.9
    }),

    blue: new THREE.MeshStandardMaterial({
      color: 0x176fa8,
      metalness: 0.15,
      roughness: 0.35
    }),

    glass: new THREE.MeshPhysicalMaterial({
      color: 0x8ed9ed,
      transparent: true,
      opacity: 0.38,
      roughness: 0.12,
      metalness: 0.1
    }),

    dark: new THREE.MeshStandardMaterial({
      color: 0x202b35,
      roughness: 0.5
    }),

    red: new THREE.MeshStandardMaterial({
      color: 0xd62929,
      roughness: 0.65
    }),

    metal: new THREE.MeshStandardMaterial({
      color: 0x777f86,
      metalness: 0.7,
      roughness: 0.3
    })
  };

  // ==========================================================
  // HELPER
  // ==========================================================

  function addBox(
    parent,
    w, h, d,
    material,
    x, y, z
  ) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
  }

  function addLabel(text, x, y, z, width = 5, height = 1) {
    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#17365d';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true
      })
    );

    sprite.position.set(x, y, z);
    sprite.scale.set(width, height, 1);

    group.add(sprite);
    return sprite;
  }

  // ==========================================================
  // 1. FOUNDATION
  // ==========================================================

  const W = 7;
  const D = 6;
  const H = 3.2;

  addBox(
    group,
    W + 0.6, 0.3, D + 0.6,
    M.concrete,
    0, 0.15, 0
  );

  addBox(
    group,
    W, 0.12, D,
    M.white,
    0, 0.36, 0
  );

  // ==========================================================
  // 2. WALLS
  // ==========================================================

  const wallCenterY = 0.42 + H / 2;

  // Back wall.
  addBox(
    group,
    W, H, 0.22,
    M.wall,
    0, wallCenterY, -D / 2
  );

  // Left wall.
  addBox(
    group,
    0.22, H, D,
    M.wall,
    -W / 2, wallCenterY, 0
  );

  // Right wall.
  addBox(
    group,
    0.22, H, D,
    M.wall,
    W / 2, wallCenterY, 0
  );

  // Front wall: two sections, leaving an entrance.
  addBox(
    group,
    2.1, H, 0.22,
    M.wall,
    -2.45, wallCenterY, D / 2
  );

  addBox(
    group,
    2.1, H, 0.22,
    M.wall,
    2.45, wallCenterY, D / 2
  );

  // ==========================================================
  // 3. WINDOWS
  // ==========================================================

  // Front blue window frames.
  for (const x of [-2.45, 2.45]) {
    addBox(
      group,
      1.75, 1.65, 0.08,
      M.blue,
      x, 2.3, D / 2 + 0.13
    );

    addBox(
      group,
      1.55, 1.45, 0.05,
      M.glass,
      x, 2.3, D / 2 + 0.18
    );
  }

  // Side glass window.
  addBox(
    group,
    0.08, 1.6, 3.2,
    M.blue,
    W / 2 + 0.13, 2.3, -0.3
  );

  addBox(
    group,
    0.05, 1.4, 2.95,
    M.glass,
    W / 2 + 0.18, 2.3, -0.3
  );

  // ==========================================================
  // 4. ENTRANCE
  // ==========================================================

  // Door frame.
  addBox(
    group,
    0.15, 2.8, 0.18,
    M.blue,
    -1.15, 1.8, D / 2 + 0.15
  );

  addBox(
    group,
    0.15, 2.8, 0.18,
    M.blue,
    1.15, 1.8, D / 2 + 0.15
  );

  addBox(
    group,
    2.3, 0.15, 0.18,
    M.blue,
    0, 3.15, D / 2 + 0.15
  );

  // Open door, placed toward the left side.
  const door = new THREE.Group();

  addBox(
    door,
    0.12, 2.5, 1.5,
    M.wood,
    0, 1.25, 0.75
  );

  door.position.set(-1.1, 0.42, D / 2 + 0.18);
  door.rotation.y = -0.4;

  group.add(door);

  // Door handle.
  addBox(
    group,
    0.08, 0.08, 0.08,
    M.metal,
    -0.9, 1.5, D / 2 + 0.8
  );

  // ==========================================================
  // 5. ROOF
  // ==========================================================

  // Roof foundation.
  addBox(
    group,
    W + 1,
    0.25,
    D + 1,
    M.roofDark,
    0,
    H + 0.55,
    0
  );

  // Pyramid roof.
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5.3, 1.7, 4),
    M.roof
  );

  roof.position.set(0, H + 1.45, 0);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  group.add(roof);

  // Decorative roof edges.
  addBox(
    group,
    W + 1.2, 0.15, 0.18,
    M.white,
    0, H + 0.4, D / 2 + 0.5
  );

  addBox(
    group,
    W + 1.2, 0.15, 0.18,
    M.white,
    0, H + 0.4, -D / 2 - 0.5
  );

  // ==========================================================
  // 6. INTERIOR
  // ==========================================================

  // Officer desk.
  addBox(
    group,
    2.6, 1.0, 1.1,
    M.wood,
    0, 1.0, -1.1
  );

  addBox(
    group,
    2.75, 0.12, 1.2,
    M.white,
    0, 1.55, -1.1
  );

  // Computer monitor.
  addBox(
    group,
    0.9, 0.6, 0.12,
    M.dark,
    0, 1.95, -1.35
  );

  // Monitor stand.
  addBox(
    group,
    0.15, 0.25, 0.15,
    M.metal,
    0, 1.65, -1.35
  );

  // Keyboard.
  addBox(
    group,
    0.8, 0.06, 0.3,
    M.dark,
    0, 1.64, -0.8
  );

  // Officer chair.
  addBox(
    group,
    0.8, 0.15, 0.8,
    M.blue,
    -1.7, 0.8, -1.4
  );

  addBox(
    group,
    0.8, 0.9, 0.15,
    M.blue,
    -1.7, 1.2, -1.75
  );

  // Wall clock.
  const clock = new THREE.Mesh(
    new THREE.CircleGeometry(0.35, 32),
    M.white
  );

  clock.position.set(0, 2.8, -D / 2 + 0.13);
  group.add(clock);

  // ==========================================================
  // 7. SIGNBOARD
  // ==========================================================

  addLabel(
    'POS SATPAM',
    0,
    4.9,
    D / 2 + 0.45,
    5.5,
    1.2
  );

  // ==========================================================
  // 8. PARKING BARRIER
  // ==========================================================

  const barrier = new THREE.Group();

  // Barrier base.
  addBox(
    barrier,
    0.8, 0.8, 0.8,
    M.red,
    0, 0.4, 0
  );

  // Vertical pole.
  addBox(
    barrier,
    0.18, 2.3, 0.18,
    M.metal,
    0, 1.5, 0
  );

  // Horizontal white barrier arm.
  // Extends toward the left, across the driveway.
  addBox(
  barrier,
  10, 0.2, 0.22,
  M.white,
  -5, 2.5, 0
);

  // Red stripes.
  for (let i = 0; i < 6; i++) {
  addBox(
    barrier,
    0.5, 0.23, 0.25,
    M.red,
    -1.2 - i * 1.5,
    2.5,
    0
  );
}

  // Position the barrier in front of the guard post.
  barrier.position.set(-4.5, 0, 4.8);

  group.add(barrier);

  // ==========================================================
  // 9. LIGHTING
  // ==========================================================

  const lamp = new THREE.PointLight(
    0xffe8b0,
    1.5,
    12
  );

  lamp.position.set(0, 3.3, 0);
  group.add(lamp);

  // ==========================================================
  // SHADOWS
  // ==========================================================

  group.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return group;
}
