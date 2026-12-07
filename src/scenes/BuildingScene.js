
import * as THREE from 'three';
import { createCameraControls } from '../interactions/CameraControl.js';

const sceneObjects = [];

const materials = {
    wall: new THREE.MeshStandardMaterial({ color: 0xe8e4dc }),
    floor: new THREE.MeshStandardMaterial({ color: 0x999999 }),
    corridor: new THREE.MeshStandardMaterial({ color: 0xc5c5c5 }),
    door: new THREE.MeshStandardMaterial({ color: 0x754c24 }),
    glass: new THREE.MeshStandardMaterial({
        color: 0x8bc9e8,
        transparent: true,
        opacity: 0.45
    }),
    frame: new THREE.MeshStandardMaterial({ color: 0x444444 }),
    stair: new THREE.MeshStandardMaterial({ color: 0x777777 })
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
    addBox(
        group, width, wallHeight, wallThickness,
        0, centerY, -depth / 2,
        materials.wall
    );

    // Dinding kiri dan kanan
    addBox(
        group, wallThickness, wallHeight, depth,
        -width / 2, centerY, 0,
        materials.wall
    );

    addBox(
        group, wallThickness, wallHeight, depth,
        width / 2, centerY, 0,
        materials.wall
    );

    // Dinding depan dengan bukaan pintu
    const sideWidth = (width - doorWidth) / 2;

    if (doorSide === 'front') {
        addBox(
            group, sideWidth, wallHeight, wallThickness,
            -(doorWidth + sideWidth) / 2,
            centerY, depth / 2,
            materials.wall
        );

        addBox(
            group, sideWidth, wallHeight, wallThickness,
            (doorWidth + sideWidth) / 2,
            centerY, depth / 2,
            materials.wall
        );

        addBox(
            group, doorWidth, wallHeight - doorHeight, wallThickness,
            0, floorY + doorHeight + (wallHeight - doorHeight) / 2,
            depth / 2,
            materials.wall
        );

        // Daun pintu
        addBox(
            group, doorWidth - 0.08, doorHeight, 0.12,
            0, floorY + doorHeight / 2, depth / 2,
            materials.door
        );
    }

    parent.add(group);
    sceneObjects.push(group);

    return group;
}

function addCorridor(parent, x, z, width, depth, y) {
    addBox(
        parent, width, 0.15, depth,
        x, y - 0.075, z,
        materials.corridor
    );
}

function addStaircase(parent, x, z, y) {
    const group = new THREE.Group();

    for (let i = 0; i < 14; i++) {
        const step = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.22, 0.55),
            materials.stair
        );

        step.position.set(
            x,
            y + i * 0.25,
            z - i * 0.48
        );

        step.castShadow = true;
        step.receiveShadow = true;
        group.add(step);
    }

    parent.add(group);
}

function addFloor(parent, y) {
    addBox(
        parent, 30, 0.3, 22,
        0, y - 0.15, 0,
        materials.floor
    );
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

    firstFloor.forEach(room => {
        addRoom(
            parent,
            room.name,
            room.x,
            room.z,
            room.w,
            room.d,
            0
        );
    });

    secondFloor.forEach(room => {
        addRoom(
            parent,
            room.name,
            room.x,
            room.z,
            room.w,
            room.d,
            4.2
        );
    });

    // Lorong depan dan belakang
    addCorridor(parent, 0, 0, 29, 2, 0);
    addCorridor(parent, 0, 0, 29, 2, 4.2);

    // Tangga
    addStaircase(parent, 13, 7, 0);
}

export function createBuildingScene(container) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbfd4e5);

    const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

    camera.position.set(23, 18, 28);
    camera.lookAt(0, 3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const sunlight = new THREE.DirectionalLight(0xffffff, 2);
    sunlight.position.set(15, 25, 15);
    sunlight.castShadow = true;
    scene.add(sunlight);

    createBuilding(scene);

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