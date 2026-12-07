import * as THREE from 'three';
import { createCameraControls } from '../interactions/CameraControl.js';

const sceneObjects = [];

// ---------------------------------------------------------
// MATERIAL UPGRADE (Mempertahankan milik Anda)
// ---------------------------------------------------------
const materials = {
    wall: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.9, metalness: 0.0 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.8, metalness: 0.1 }),
    corridor: new THREE.MeshStandardMaterial({ color: 0xc5c5c5, roughness: 0.8, metalness: 0.1 }),
    door: new THREE.MeshStandardMaterial({ color: 0x754c24, roughness: 0.7, metalness: 0.2 }),
    glass: new THREE.MeshPhysicalMaterial({ 
        color: 0x8bc9e8, 
        transparent: true, 
        opacity: 0.45,
        roughness: 0.1,
        metalness: 0.9,
        transmission: 0.5 // Efek kaca tembus pandang
    }),
    frame: new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.5, metalness: 0.8 }),
    stair: new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.9 })
};

function addBox(parent, width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

function addRoom(parent, name, x, z, width, depth, floorY, doorSide = 'front') {
    const group = new THREE.Group();
    group.name = name;

    const wallHeight = 3.5;
    const wallThickness = 0.2;
    const doorWidth = 1.5;
    const doorHeight = 2.6;

    const centerY = floorY + wallHeight / 2;

    addBox(group, width, 0.15, depth, 0, floorY - 0.075, 0, materials.floor);

    // Dinding belakang
    addBox(group, width, wallHeight, wallThickness, 0, centerY, -depth / 2, materials.wall);

    // Dinding kiri dan kanan
    addBox(group, wallThickness, wallHeight, depth, -width / 2, centerY, 0, materials.wall);
    addBox(group, wallThickness, wallHeight, depth, width / 2, centerY, 0, materials.wall);

    // Dinding depan dengan bukaan pintu
    const sideWidth = (width - doorWidth) / 2;

    if (doorSide === 'front') {
        addBox(group, sideWidth, wallHeight, wallThickness, -(doorWidth + sideWidth) / 2, centerY, depth / 2, materials.wall);
        addBox(group, sideWidth, wallHeight, wallThickness, (doorWidth + sideWidth) / 2, centerY, depth / 2, materials.wall);
        addBox(group, doorWidth, wallHeight - doorHeight, wallThickness, 0, floorY + doorHeight + (wallHeight - doorHeight) / 2, depth / 2, materials.wall);

        // Daun pintu
        addBox(group, doorWidth - 0.08, doorHeight, 0.12, 0, floorY + doorHeight / 2, depth / 2, materials.door);
    }

    parent.add(group);
    sceneObjects.push(group);

    return group;
}

function addCorridor(parent, x, z, width, depth, y) {
    addBox(parent, width, 0.15, depth, x, y - 0.075, z, materials.corridor);
}

function addStaircase(parent, x, z, y) {
    const group = new THREE.Group();

    for (let i = 0; i < 14; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(3, 0.22, 0.55), materials.stair);
        step.position.set(x, y + i * 0.25, z - i * 0.48);
        step.castShadow = true;
        step.receiveShadow = true;
        group.add(step);
    }

    parent.add(group);
}

function addFloor(parent, y) {
    addBox(parent, 30, 0.3, 22, 0, y - 0.15, 0, materials.floor);
}

function createBuilding(parent) {
    // Lantai dasar
    addFloor(parent, 0);

    // Lantai dua
    addFloor(parent, 4.2);

    const firstFloor = [
        { name: 'Lab Komputer 1', x: -10, z: -5, w: 8, d: 7 },
        { name: 'Lab Komputer 2', x: 0, z: -5, w: 8, d: 7 },
        { name: 'Ruang Belajar 1', x: 10, z: -5, w: 8, d: 7 },
        { name: 'Ruang Belajar 2', x: -10, z: 5, w: 8, d: 7 },
        { name: 'Perpustakaan', x: 0, z: 5, w: 8, d: 7 },
        { name: 'Toilet Cewe', x: 8, z: 5, w: 4, d: 7 },
        { name: 'Toilet Cowo', x: 13, z: 5, w: 4, d: 7 }
    ];

    const secondFloor = [
        { name: 'Lab Komputer 3', x: -10, z: -5, w: 8, d: 7 },
        { name: 'Lab Komputer 4', x: 0, z: -5, w: 8, d: 7 },
        { name: 'Lab Komputer 5', x: 10, z: -5, w: 8, d: 7 },
        { name: 'Ruang Belajar 3', x: -10, z: 5, w: 8, d: 7 },
        { name: 'Ruang Belajar 4', x: 0, z: 5, w: 8, d: 7 },
        { name: 'Mushola', x: 10, z: 5, w: 8, d: 7 }
    ];

    firstFloor.forEach(room => addRoom(parent, room.name, room.x, room.z, room.w, room.d, 0));
    secondFloor.forEach(room => addRoom(parent, room.name, room.x, room.z, room.w, room.d, 4.2));

    addCorridor(parent, 0, 0, 29, 2, 0);
    addCorridor(parent, 0, 0, 29, 2, 4.2);

    addStaircase(parent, 13, 7, 0);
}

// =========================================================
// AREA UTAMA: SETUP SCENE, CAMERA, LIGHTING & RENDERER
// =========================================================
export function createBuildingScene(container) {
    const scene = new THREE.Scene();
    
    // 1. Background & Fog (Kabut tipis untuk efek kedalaman)
    scene.background = new THREE.Color(0x87CEEB); // Biru langit cerah
    scene.fog = new THREE.FogExp2(0x87CEEB, 0.007); // Semakin besar angkanya, semakin tebal kabut

    const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

    camera.position.set(35, 25, 40); // Sedikit diubah agar lebih cinematic
    camera.lookAt(0, 3, 0);

    // 2. Renderer dengan Tone Mapping (Warna lebih sinematik)
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Performa lebih baik di layar HP/Retina
    
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Bayangan lebih halus
    
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Peningkatan warna drastis
    renderer.toneMappingExposure = 1.2; // Atur kecerahan (1.0 = normal, 1.2 = sedikit lebih terang)
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    // 3. LIGHTING (Pencahayaan Realistis)
    
    // A. Cahaya Langit (Hemisphere) - Pengganti AmbientLight
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    // B. Cahaya Matahari (Directional) - Sumber Bayangan
    const sunlight = new THREE.DirectionalLight(0xfff5e6, 2.5); // Warna sedikit hangat (seperti matahari sore)
    sunlight.position.set(40, 60, 30); // Posisi matahari (tinggi, depan, kanan)
    sunlight.castShadow = true;
    
    // Pengaturan Kualitas Bayangan
    sunlight.shadow.mapSize.width = 2048; // Resolusi bayangan lebih tajam
    sunlight.shadow.mapSize.height = 2048;
    sunlight.shadow.camera.near = 0.5;
    sunlight.shadow.camera.far = 200;
    sunlight.shadow.camera.left = -60;
    sunlight.shadow.camera.right = 60;
    sunlight.shadow.camera.top = 60;
    sunlight.shadow.camera.bottom = -60;
    sunlight.shadow.bias = -0.0005; // Menghilangkan garis-garis aneh di bayangan

    scene.add(sunlight);

    // C. Fill Light (Lampu pengisi dari arah berlawanan agar bayangan tidak hitam pekat)
    const fillLight = new THREE.DirectionalLight(0x8bc9e8, 0.5); // Cahaya biru redup
    fillLight.position.set(-30, 20, -30);
    scene.add(fillLight);

    // 4. Panggil Building & Environment
    createBuilding(scene);
    
    // CATATAN: Jika Anda memanggil createOutdoorArea di dalam file Building.js, 
    // biarkan baris di bawah ini tetap menjadi komentar.
    // import { createOutdoorArea } from '../components/environment/OutdoorArea.js';
    // scene.add(createOutdoorArea());

    const controls = createCameraControls(camera, renderer.domElement);

    function animate() {
        requestAnimationFrame(animate);
        controls?.update?.();
        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });

    return { scene, camera, renderer };
}