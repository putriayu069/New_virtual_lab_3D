
import * as THREE from 'three';

// ============================================================
// TEXTURE GENERATOR
// ============================================================

function createTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  if (type === 'wood') {
    ctx.fillStyle = '#80502f';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = '#a87549';
      ctx.fillRect(0, y, 512, 3);

      ctx.fillStyle = '#57351f';
      ctx.fillRect(0, y + 4, 512, 2);

      for (let i = 0; i < 12; i++) {
        const x = Math.random() * 512;
        ctx.strokeStyle = 'rgba(40,20,10,0.22)';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 10, y + 55);
        ctx.stroke();
      }
    }
  }

  if (type === 'roof') {
    ctx.fillStyle = '#963b24';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 40) {
      for (let x = 0; x < 512; x += 64) {
        const offset = (y / 40) % 2 ? 32 : 0;

        ctx.fillStyle = '#b85232';
        ctx.fillRect(x + offset, y, 60, 34);

        ctx.strokeStyle = '#71301f';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + offset, y, 60, 34);

        ctx.fillStyle = 'rgba(255,190,130,0.16)';
        ctx.fillRect(x + offset + 3, y + 3, 54, 5);
      }
    }
  }

  if (type === 'wall') {
    ctx.fillStyle = '#e5e1d7';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 128) {
      ctx.fillStyle = 'rgba(120,110,90,0.08)';
      ctx.fillRect(0, y, 512, 2);
    }
  }

  if (type === 'concrete') {
    ctx.fillStyle = '#aaa9a2';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;

      ctx.fillStyle = Math.random() > 0.5
        ? 'rgba(255,255,255,0.12)'
        : 'rgba(40,40,40,0.08)';

      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;

  return texture;
}

// ============================================================
// MATERIALS
// ============================================================

export function createFacilityMaterials() {
  return {
    wood: new THREE.MeshStandardMaterial({
      map: createTexture('wood'),
      roughness: 0.9
    }),

    roof: new THREE.MeshStandardMaterial({
      map: createTexture('roof'),
      roughness: 0.85
    }),

    wall: new THREE.MeshStandardMaterial({
      map: createTexture('wall'),
      roughness: 0.9
    }),

    concrete: new THREE.MeshStandardMaterial({
      map: createTexture('concrete'),
      roughness: 1
    }),

    white: new THREE.MeshStandardMaterial({
      color: '#f5f3eb',
      roughness: 0.85
    }),

    blue: new THREE.MeshStandardMaterial({
      color: '#237ca5',
      roughness: 0.5
    }),

    glass: new THREE.MeshStandardMaterial({
      color: '#78c9e8',
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55
    }),

    darkGlass: new THREE.MeshStandardMaterial({
      color: '#315b70',
      roughness: 0.2,
      metalness: 0.15
    }),

    metal: new THREE.MeshStandardMaterial({
      color: '#626c72',
      metalness: 0.75,
      roughness: 0.35
    }),

    red: new THREE.MeshStandardMaterial({
      color: '#c83227',
      roughness: 0.7
    }),

    green: new THREE.MeshStandardMaterial({
      color: '#347a3d',
      roughness: 1
    }),

    grass: new THREE.MeshStandardMaterial({
      color: '#59994a',
      roughness: 1
    }),

    lamp: new THREE.MeshStandardMaterial({
      color: '#fff0a8',
      emissive: '#ffd76a',
      emissiveIntensity: 1.5
    })
  };
}

// ============================================================
// OBJECT HELPERS
// ============================================================

export function addBox(
  group,
  width,
  height,
  depth,
  material,
  x,
  y,
  z
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  group.add(mesh);
  return mesh;
}

export function addPlane(
  group,
  width,
  depth,
  material,
  x,
  y,
  z
) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    material
  );

  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;

  group.add(mesh);
  return mesh;
}

export function addLabel(
  group,
  text,
  x,
  y,
  z,
  width = 6,
  height = 1.5
) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#173c52';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 118);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    })
  );

  sprite.position.set(x, y, z);
  sprite.scale.set(width, height, 1);

  group.add(sprite);
  return sprite;
}

// ============================================================
// TREE HELPER
// ============================================================

export function addTree(group, x, z, scale = 1, materials) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.18 * scale,
      0.28 * scale,
      2 * scale,
      8
    ),
    materials.wood
  );

  trunk.position.set(x, scale, z);
  trunk.castShadow = true;
  group.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(1.3 * scale, 10, 8),
    materials.green
  );

  leaves.position.set(x, 2.7 * scale, z);
  leaves.castShadow = true;
  group.add(leaves);
}
