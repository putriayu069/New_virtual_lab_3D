
import * as THREE from 'three';

import {
  createFacilityMaterials,
  addBox,
  addPlane,
  addTree
} from './FacilityShared.js';

export function createGazeboGarden() {
  const group = new THREE.Group();
  group.name = 'gazebo-garden';

  const M = createFacilityMaterials();

  // ----------------------------------------------------------
  // GAZEBO
  // ----------------------------------------------------------

  function createGazebo(x, z, scale = 1) {
    const g = new THREE.Group();

    const W = 8 * scale;
    const D = 7 * scale;
    const H = 3.2 * scale;

    // Pondasi dan lantai.
    addBox(
      g, W + 0.5, 0.3, D + 0.5,
      M.concrete, 0, 0.15 * scale, 0
    );

    addBox(
      g, W, 0.15, D,
      M.wood, 0, 0.38 * scale, 0
    );

    // Empat tiang utama.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(
          g,
          0.42 * scale,
          H,
          0.42 * scale,
          M.wood,
          sx * (W / 2 - 0.3 * scale),
          H / 2 + 0.4 * scale,
          sz * (D / 2 - 0.3 * scale)
        );

        // Ornamen kepala tiang.
        addBox(
          g,
          0.65 * scale,
          0.2 * scale,
          0.65 * scale,
          M.roof,
          sx * (W / 2 - 0.3 * scale),
          H + 0.35 * scale,
          sz * (D / 2 - 0.3 * scale)
        );
      }
    }

    // Balok pengikat atas.
    addBox(g, W + 0.2, 0.25, 0.3, M.wood, 0, H + 0.15, -D / 2 + 0.3);
    addBox(g, W + 0.2, 0.25, 0.3, M.wood, 0, H + 0.15, D / 2 - 0.3);

    addBox(g, 0.3, 0.25, D, M.wood, -W / 2 + 0.3, H + 0.15, 0);
    addBox(g, 0.3, 0.25, D, M.wood, W / 2 - 0.3, H + 0.15, 0);

    // Atap utama.
    addBox(
      g,
      W + 1.4 * scale,
      0.25 * scale,
      D + 1.4 * scale,
      M.wood,
      0,
      H + 0.5 * scale,
      0
    );

    // Atap genteng berbentuk limasan.
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(
        6.2 * scale,
        2.2 * scale,
        4,
        1
      ),
      M.roof
    );

    roof.position.y = H + 1.65 * scale;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 0.8, 0.85);
    roof.castShadow = true;

    g.add(roof);

    // Lis atap.
    addBox(
      g,
      W + 1.5 * scale,
      0.15 * scale,
      0.2 * scale,
      M.red || M.roof,
      0,
      H + 0.55 * scale,
      D / 2 + 0.7 * scale
    );

    // Meja tengah.
    addBox(
      g, 2.4 * scale, 0.18, 1.6 * scale,
      M.wood, 0, 1.0 * scale, 0
    );

    addBox(
      g, 0.25, 0.8 * scale, 0.25,
      M.metal, 0, 0.55 * scale, 0
    );

    // Bangku di empat sisi.
    const seats = [
      [0, -2.3, 2.8, 0.3],
      [0, 2.3, 2.8, 0.3],
      [-3.0, 0, 0.3, 2.8],
      [3.0, 0, 0.3, 2.8]
    ];

    seats.forEach(([sx, sz, w, d]) => {
      addBox(
        g, w * scale, 0.18 * scale, d * scale,
        M.wood,
        sx * scale,
        0.8 * scale,
        sz * scale
      );

      // Kaki bangku.
      for (const side of [-1, 1]) {
        addBox(
          g,
          0.15 * scale,
          0.7 * scale,
          0.15 * scale,
          M.metal,
          sx * scale + side * w * scale * 0.35,
          0.43 * scale,
          sz * scale
        );
      }
    });

    // Lampu gantung.
    addBox(
      g, 0.15, 0.7, 0.15,
      M.metal, 0, H - 0.05, 0
    );

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 * scale, 12, 10),
      M.lamp
    );

    lamp.position.set(0, H - 0.5 * scale, 0);
    g.add(lamp);

    g.position.set(x, 0, z);
    group.add(g);
  }

  // ----------------------------------------------------------
  // THREE GAZEBOS
  // ----------------------------------------------------------

  createGazebo(-10, 0, 1);
  createGazebo(10, 0, 1);
  createGazebo(0, 12, 0.9);

  // ----------------------------------------------------------
  // GARDEN FLOOR
  // ----------------------------------------------------------

  addPlane(
    group,
    34,
    32,
    M.grass,
    0,
    0.02,
    5
  );

  // Pathway antar gazebo.
  for (let i = -5; i <= 5; i += 2.5) {
    addBox(
      group,
      1.8,
      0.12,
      1.8,
      M.concrete,
      i,
      0.12,
      -5
    );

    addBox(
      group,
      1.8,
      0.12,
      1.8,
      M.concrete,
      i,
      0.12,
      15
    );
  }

  // Pohon taman.
  [
    [-15, -8],
    [15, -8],
    [-15, 17],
    [15, 17],
    [0, 22]
  ].forEach(([x, z]) => {
    addTree(group, x, z, 0.85, M);
  });

  // Lampu taman.
  for (const x of [-13, 13]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 3.5, 8),
      M.metal
    );

    pole.position.set(x, 1.75, 5);
    group.add(pole);

    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 12, 8),
      M.lamp
    );

    light.position.set(x, 3.55, 5);
    group.add(light);
  }

  return group;
}
