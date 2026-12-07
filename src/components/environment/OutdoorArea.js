import * as THREE from 'three';

export function createOutdoorArea() {
    const outdoorGroup = new THREE.Group();
    outdoorGroup.name = 'outdoor-area';

    // 1. TANAH / RUMPUT (Base Plane luas)
    // Dibuat sangat luas agar menutupi area kosong di depan, samping, dan belakang gedung
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ 
        color: 0x4a7c59, // Hijau rumput natural
        roughness: 1.0,
        metalness: 0.0
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.2; // Sedikit di bawah level lantai dasar gedung (0)
    ground.receiveShadow = true;
    outdoorGroup.add(ground);

    // 2. JALAN SETAPAK (Pathway melengkung)
    // Menghubungkan area depan gedung ke area taman
    const pathCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 20),   // Depan gedung
        new THREE.Vector3(10, 0, 30),  // Belok kanan
        new THREE.Vector3(0, 0, 45),   // Belok kiri
        new THREE.Vector3(-15, 0, 50)  // Menuju area taman
    ]);
    const pathGeo = new THREE.TubeGeometry(pathCurve, 64, 2.0, 8, false);
    const pathMat = new THREE.MeshStandardMaterial({ 
        color: 0xaaaaaa, // Abu-abu batu
        roughness: 0.8 
    });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.position.y = -0.1; // Di atas rumput
    path.scale.y = 0.02;    // Ratakan tabung menjadi jalan datar
    path.receiveShadow = true;
    outdoorGroup.add(path);

    // 3. POHON (Trees) - Diletakkan di sekeliling area kosong
    const treeTrunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 3, 8);
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const treeLeavesGeo = new THREE.SphereGeometry(1.5, 8, 8);
    const treeLeavesMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27 });

    // Posisi pohon disesuaikan agar tidak menabrak gedung, masjid, atau kantin
    const treePositions = [
        [-15, 0, 25], [15, 0, 25], [-25, 0, 15], [25, 0, 15], // Depan gedung
        [-10, 0, 50], [10, 0, 50], [-30, 0, 45], [30, 0, 45], // Area taman jauh
        [-40, 0, 0], [50, 0, 10]                              // Samping kiri & kanan
    ];

    treePositions.forEach((pos) => {
        const trunk = new THREE.Mesh(treeTrunkGeo, treeTrunkMat);
        trunk.position.set(pos[0], 1.3, pos[2]);
        trunk.castShadow = true;
        trunk.receiveShadow = true;

        const leaves = new THREE.Mesh(treeLeavesGeo, treeLeavesMat);
        leaves.position.set(pos[0], 3.5, pos[2]);
        leaves.castShadow = true;
        leaves.receiveShadow = true;
        // Variasi skala agar tidak seragam
        leaves.scale.set(1 + Math.random()*0.3, 1 + Math.random()*0.3, 1 + Math.random()*0.3);

        outdoorGroup.add(trunk);
        outdoorGroup.add(leaves);
    });

    // 4. BANGKU TAMAN (Bench) di pinggir jalan setapak
    const createBench = (x, z, rotationY) => {
        const benchGroup = new THREE.Group();
        const benchMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 }); // Kayu
        
        const seat = new THREE.Mesh(new THREE.BoxGeometry(3, 0.2, 0.8), benchMat);
        seat.position.y = 0.6;
        seat.castShadow = true;
        benchGroup.add(seat);

        const backrest = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 0.2), benchMat);
        backrest.position.set(0, 1.0, -0.3);
        backrest.castShadow = true;
        benchGroup.add(backrest);

        const legMat = new THREE.MeshStandardMaterial({ color: 0x333333 }); // Besi
        const legGeo = new THREE.BoxGeometry(0.2, 0.6, 0.8);
        const leg1 = new THREE.Mesh(legGeo, legMat); leg1.position.set(-1.2, 0.3, 0);
        const leg2 = new THREE.Mesh(legGeo, legMat); leg2.position.set(1.2, 0.3, 0);
        benchGroup.add(leg1, leg2);
        
        benchGroup.position.set(x, -0.1, z);
        benchGroup.rotation.y = rotationY;
        return benchGroup;
    };

    outdoorGroup.add(createBench(12, 32, -Math.PI / 2)); // Bangku menghadap jalan
    outdoorGroup.add(createBench(-5, 42, Math.PI / 4));

    // 5. LAMPU TAMAN (Garden Lights)
    const createLamp = (x, z) => {
        const lampGroup = new THREE.Group();
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 2.5), 
            new THREE.MeshStandardMaterial({ color: 0x222222 })
        );
        pole.position.y = 1.25;
        pole.castShadow = true;
        
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.2),
            new THREE.MeshStandardMaterial({ 
                color: 0xffffee, 
                emissive: 0xffdd88, 
                emissiveIntensity: 2 
            })
        );
        bulb.position.y = 2.6;
        
        const light = new THREE.PointLight(0xffdd88, 1.5, 8);
        light.position.y = 2.6;

        lampGroup.add(pole, bulb, light);
        lampGroup.position.set(x, -0.1, z);
        return lampGroup;
    };

    outdoorGroup.add(createLamp(5, 25));
    outdoorGroup.add(createLamp(-5, 38));
    outdoorGroup.add(createLamp(15, 45));

        // 6. AIR MANCUR ALA TUGU PANCORAN
    const createPancoranFountain = (x, z) => {
        const fountainGroup = new THREE.Group();
        
        // A. Alas / Kolam Bundar
        const poolGeo = new THREE.CylinderGeometry(6, 6, 0.5, 32);
        const poolMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6 });
        const pool = new THREE.Mesh(poolGeo, poolMat);
        pool.position.y = 0.25;
        pool.receiveShadow = true;
        pool.castShadow = true;
        fountainGroup.add(pool);

        // B. Air di dalam kolam (Warna biru transparan)
        const waterGeo = new THREE.CylinderGeometry(5.8, 5.8, 0.3, 32);
        const waterMat = new THREE.MeshStandardMaterial({ 
            color: 0x4facfe, 
            transparent: true, 
            opacity: 0.7,
            roughness: 0.1,
            metalness: 0.5
        });
        const water = new THREE.Mesh(waterGeo, waterMat);
        water.position.y = 0.45;
        fountainGroup.add(water);

        // C. Tiang Utama (Pilar Pancoran)
        const pillarGeo = new THREE.CylinderGeometry(0.8, 1.5, 12, 16);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.y = 6.5;
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        fountainGroup.add(pillar);

        // D. Ornamen Atas (Patung / Bola Emas)
        const orbGeo = new THREE.SphereGeometry(1.5, 16, 16);
        const orbMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 }); // Emas
        const orb = new THREE.Mesh(orbGeo, orbMat);
        orb.position.y = 13.5;
        orb.castShadow = true;
        fountainGroup.add(orb);

        // E. Semprotan Air (Menggunakan Garis / Lines sederhana)
        const waterJets = new THREE.Group();
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const jetLength = 4;
            
            // Membuat lengkungan air (parabola) pakai TubeGeometry
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(0, 2, 0), // Mulai dari tengah tiang
                new THREE.Vector3(Math.cos(angle) * 4, 6, Math.sin(angle) * 4), // Titik puncak lengkungan
                new THREE.Vector3(Math.cos(angle) * 5.5, 0.5, Math.sin(angle) * 5.5) // Jatuh ke kolam
            );
            
            const jetGeo = new THREE.TubeGeometry(curve, 20, 0.1, 8, false);
            const jetMat = new THREE.MeshStandardMaterial({ 
                color: 0xffffff, 
                transparent: true, 
                opacity: 0.6,
                emissive: 0x88ccff,
                emissiveIntensity: 0.5
            });
            const jet = new THREE.Mesh(jetGeo, jetMat);
            waterJets.add(jet);
        }
        fountainGroup.add(waterJets);

        fountainGroup.position.set(x, -0.1, z);
        return fountainGroup;
    };

    // Panggil air mancur dan letakkan di tengah taman depan
    outdoorGroup.add(createPancoranFountain(0, 35));

    return outdoorGroup;
}