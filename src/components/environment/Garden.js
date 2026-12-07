import * as THREE from 'three';
// Import loader jika pakai model GLTF
// import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function createGarden() {
    const gardenGroup = new THREE.Group();

    // 1. Buat Rumput
    const grassGeometry = new THREE.PlaneGeometry(50, 50);
    const grassMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4caf50, // Warna hijau (bisa diganti tekstur)
        roughness: 0.8 
    });
    const grass = new THREE.Mesh(grassGeometry, grassMaterial);
    grass.rotation.x = -Math.PI / 2; // Agar datar
    gardenGroup.add(grass);

    // 2. Tambahkan Pohon (Contoh pakai bentuk dasar dulu)
    const treeTrunkGeo = new THREE.CylinderGeometry(0.2, 0.3, 2);
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const treeTrunk = new THREE.Mesh(treeTrunkGeo, treeTrunkMat);
    treeTrunk.position.set(5, 1, -5); // Posisi X, Y, Z
    gardenGroup.add(treeTrunk);

    // Daun
    const leavesGeo = new THREE.SphereGeometry(1.5, 16, 16);
    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57 });
    const leaves = new THREE.Mesh(leavesGeo, leavesMat);
    leaves.position.set(5, 2.5, -5);
    gardenGroup.add(leaves);

    // Tambahkan bayangan (Shadow) agar realistis
    treeTrunk.castShadow = true;
    treeTrunk.receiveShadow = true;
    leaves.castShadow = true;
    leaves.receiveShadow = true;
    grass.receiveShadow = true;

    return gardenGroup;
}