import * as THREE from 'three';
import { createKantin } from '../building/Kantin.js';

export function createOutdoorArea() {
    const outdoorGroup = new THREE.Group();
    outdoorGroup.name = 'outdoor-area';

    // ============================================================
    // 0. MATERIALS
    // ============================================================

    const mat = {
        grass: new THREE.MeshStandardMaterial({
            color: 0x4d9950,
            roughness: 1
        }),
        grassDark: new THREE.MeshStandardMaterial({
            color: 0x347a3d,
            roughness: 1
        }),
        road: new THREE.MeshStandardMaterial({
            color: 0x343638,
            roughness: 0.94
        }),
        roadEdge: new THREE.MeshStandardMaterial({
            color: 0xbfc4c1,
            roughness: 0.9
        }),
        sidewalk: new THREE.MeshStandardMaterial({
            color: 0xc9c9bd,
            roughness: 0.95
        }),
        line: new THREE.MeshStandardMaterial({
            color: 0xf4f3e9,
            roughness: 0.8
        }),
        redRoof: new THREE.MeshStandardMaterial({
            color: 0xc93618,
            roughness: 0.8
        }),
        orangeRoof: new THREE.MeshStandardMaterial({
            color: 0xf06416,
            roughness: 0.8
        }),
        wall: new THREE.MeshStandardMaterial({
            color: 0xd9d9d0,
            roughness: 0.9
        }),
        mosqueRoof: new THREE.MeshStandardMaterial({
            color: 0x079b70,
            roughness: 0.75
        }),
        blue: new THREE.MeshStandardMaterial({
            color: 0x1688d4,
            roughness: 0.35,
            metalness: 0.15
        }),
        water: new THREE.MeshStandardMaterial({
            color: 0x36a9e8,
            roughness: 0.18,
            metalness: 0.25
        }),
        white: new THREE.MeshStandardMaterial({
            color: 0xf4f4ed,
            roughness: 0.8
        }),
        treeTrunk: new THREE.MeshStandardMaterial({
            color: 0x67432e,
            roughness: 1
        }),
        treeLeaves: new THREE.MeshStandardMaterial({
            color: 0x226b31,
            roughness: 1
        }),
        shrub: new THREE.MeshStandardMaterial({
            color: 0x398b36,
            roughness: 1
        }),
        gateRoof: new THREE.MeshStandardMaterial({
            color: 0xb92d20,
            roughness: 0.8
        })
    };

    const Y_GROUND = 0;
    const Y_ROAD = 0.035;
    const Y_MARK = 0.075;

    // ============================================================
    // 1. HELPER FUNCTIONS
    // ============================================================

    function addPlane(width, depth, material, x, z, y = Y_GROUND) {
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(width, depth),
            material
        );

        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(x, y, z);
        mesh.receiveShadow = true;

        outdoorGroup.add(mesh);
        return mesh;
    }

    function addBox(width, height, depth, material, x, y, z, cast = true) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            material
        );

        mesh.position.set(x, y, z);
        mesh.castShadow = cast;
        mesh.receiveShadow = true;

        outdoorGroup.add(mesh);
        return mesh;
    }

    function addCylinder(
        radiusTop,
        radiusBottom,
        height,
        material,
        x,
        y,
        z,
        segments = 24
    ) {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(
                radiusTop,
                radiusBottom,
                height,
                segments
            ),
            material
        );

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        outdoorGroup.add(mesh);
        return mesh;
    }

    // ============================================================
    // ROUNDED RECTANGLE ROAD
    // ============================================================

    function roundedRectPath(path, cx, cz, width, depth, radius) {
        const x0 = cx - width / 2;
        const x1 = cx + width / 2;
        const z0 = -cz - depth / 2;
        const z1 = -cz + depth / 2;

        const r = Math.min(
            radius,
            width / 2,
            depth / 2
        );

        path.moveTo(x0 + r, z0);
        path.lineTo(x1 - r, z0);
        path.quadraticCurveTo(x1, z0, x1, z0 + r);

        path.lineTo(x1, z1 - r);
        path.quadraticCurveTo(x1, z1, x1 - r, z1);

        path.lineTo(x0 + r, z1);
        path.quadraticCurveTo(x0, z1, x0, z1 - r);

        path.lineTo(x0, z0 + r);
        path.quadraticCurveTo(x0, z0, x0 + r, z0);

        path.closePath();
    }

    function addRoundedBorder(
        cx,
        cz,
        width,
        depth,
        radius,
        thickness,
        material,
        y
    ) {
        const shape = new THREE.Shape();

        roundedRectPath(
            shape,
            cx,
            cz,
            width,
            depth,
            radius
        );

        const points = shape.getPoints(80);

        const geometry = new THREE.BufferGeometry().setFromPoints(
            points.map(p =>
                new THREE.Vector3(p.x, y, -p.y)
            )
        );

        const line = new THREE.LineLoop(
            geometry,
            new THREE.LineBasicMaterial({
                color: material.color,
                linewidth: thickness
            })
        );

        outdoorGroup.add(line);
    }

    function addRoundedRoadLoop(
        cx,
        cz,
        outerW,
        outerD,
        innerW,
        innerD,
        radius
    ) {
        const shape = new THREE.Shape();

        roundedRectPath(
            shape,
            cx,
            cz,
            outerW,
            outerD,
            radius
        );

        const hole = new THREE.Path();

        roundedRectPath(
            hole,
            cx,
            cz,
            innerW,
            innerD,
            Math.max(
                2,
                radius - (outerW - innerW) / 2
            )
        );

        shape.holes.push(hole);

        const geometry = new THREE.ShapeGeometry(
            shape,
            12
        );

        const road = new THREE.Mesh(
            geometry,
            mat.road
        );

        road.rotation.x = -Math.PI / 2;
        road.position.y = Y_ROAD;
        road.receiveShadow = true;

        outdoorGroup.add(road);

        // Outer road border.
        addRoundedBorder(
            cx,
            cz,
            outerW,
            outerD,
            radius,
            0.28,
            mat.roadEdge,
            Y_ROAD + 0.008
        );

        // Inner road border.
        addRoundedBorder(
            cx,
            cz,
            innerW,
            innerD,
            Math.max(
                2,
                radius - (outerW - innerW) / 2
            ),
            0.22,
            mat.roadEdge,
            Y_ROAD + 0.009
        );
    }

    // ============================================================
    // ROAD MARKINGS
    // ============================================================

    function addDash(
        x,
        z,
        length = 2.2,
        angle = 0
    ) {
        const dash = new THREE.Mesh(
            new THREE.PlaneGeometry(
                length,
                0.18
            ),
            mat.line
        );

        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = angle;
        dash.position.set(x, Y_MARK, z);

        outdoorGroup.add(dash);
    }

    function addHorizontalDashes(
        x1,
        x2,
        z,
        spacing = 5,
        dashLength = 2.2
    ) {
        for (let x = x1; x <= x2; x += spacing) {
            addDash(x, z, dashLength, 0);
        }
    }

    function addVerticalDashes(
        x,
        z1,
        z2,
        spacing = 5,
        dashLength = 2.2
    ) {
        for (let z = z1; z <= z2; z += spacing) {
            addDash(
                x,
                z,
                dashLength,
                Math.PI / 2
            );
        }
    }

    function addCrosswalk(
        x,
        z,
        orientation = 'horizontal',
        count = 7,
        stripeLength = 4.5
    ) {
        const stripeWidth = 0.42;
        const gap = 0.42;

        for (let i = 0; i < count; i++) {
            const offset =
                (i - (count - 1) / 2) *
                (stripeWidth + gap);

            const stripe = new THREE.Mesh(
                new THREE.PlaneGeometry(
                    orientation === 'horizontal'
                        ? stripeWidth
                        : stripeLength,

                    orientation === 'horizontal'
                        ? stripeLength
                        : stripeWidth
                ),
                mat.line
            );

            stripe.rotation.x = -Math.PI / 2;

            stripe.position.set(
                orientation === 'horizontal'
                    ? x + offset
                    : x,

                Y_MARK + 0.005,

                orientation === 'horizontal'
                    ? z
                    : z + offset
            );

            outdoorGroup.add(stripe);
        }
    }

    // ============================================================
    // LABELS
    // ============================================================

    function addLabel(
        text,
        x,
        y,
        z,
        color = '#ffffff',
        size = 64
    ) {
        const canvas = document.createElement('canvas');

        canvas.width = 512;
        canvas.height = 128;

        const ctx = canvas.getContext('2d');

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = 'rgba(15, 70, 55, 0.92)';
        ctx.fillRect(8, 8, 496, 112);

        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 5;
        ctx.strokeRect(8, 8, 496, 112);

        ctx.fillStyle = color;
        ctx.font = `bold ${size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.fillText(
            text,
            256,
            65
        );

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: texture,
                transparent: true
            })
        );

        sprite.position.set(x, y, z);
        sprite.scale.set(10, 2.5, 1);

        outdoorGroup.add(sprite);

        return sprite;
    }

    // ============================================================
    // 2. GROUND / LANDSCAPE
    // ============================================================

    // Larger land area so the front gate and fence stay inside it.
    addPlane(
        200,
        200,
        mat.grass,
        0,
        0,
        -0.22
    );

    // Garden area around the central building.
    addPlane(
        46,
        56,
        mat.grassDark,
        0,
        0,
        -0.12
    );

    addPlane(
        42,
        52,
        mat.grass,
        0,
        0,
        -0.08
    );

    
    // ============================================================
    // 3. CENTRAL BUILDING - ORIGINAL BUILDING PRESERVED
    // ============================================================

    // Bangunan utama, laboratorium, ruangan, dinding,
    // dan atap menggunakan model asli dari scene utama.
    //
    // Jangan membuat BoxGeometry tambahan di sini.
    // Jangan membuat atap merah tambahan.
    // Jangan menutupi laboratorium dengan objek outdoor.

    // Hanya jalur pedestrian di sekitar bangunan.
    // Letakkan di luar footprint bangunan.

    addPlane(
        45.5,
        1.2,
        mat.sidewalk,
        0,
        -27.8,
        0.015
    );

    addPlane(
        45.5,
        1.2,
        mat.sidewalk,
        0,
        27.8,
        0.015
    );

    addPlane(
        1.2,
        53,
        mat.sidewalk,
        -22.8,
        0,
        0.015
    );

    addPlane(
        1.2,
        53,
        mat.sidewalk,
        22.8,
        0,
        0.015
    );


    
// ============================================================
// 4. WIDER MAIN RECTANGULAR LOOP ROAD
// ============================================================

// Jalan diperlebar dan jarak dari gedung utama ditambah.
//
// Ukuran gedung:
// X = -21.5 sampai +21.5
// Z = -26.5 sampai +26.5
//
// Batas dalam jalan:
// X = -32 sampai +32
// Z = -38 sampai +38
//
// Dengan demikian jalan tidak menabrak bangunan.

addRoundedRoadLoop(
    0,      // Center X
    0,      // Center Z
    82,     // Outer width (sebelumnya 72)
    94,     // Outer depth (sebelumnya 84)
    64,     // Inner width (sebelumnya 58)
    76,     // Inner depth (sebelumnya 70)
    13      // Corner radius
);

// ------------------------------------------------------------
// ROAD LANE MARKINGS
// ------------------------------------------------------------

// Jalur horizontal bagian belakang.
addHorizontalDashes(
    -27,
    27,
    -42.5,
    5.5,
    2.5
);

// Jalur horizontal bagian depan.
addHorizontalDashes(
    -27,
    27,
    42.5,
    5.5,
    2.5
);

// Jalur vertikal sisi kiri.
addVerticalDashes(
    -36.5,
    -30,
    30,
    5.5,
    2.5
);

// Jalur vertikal sisi kanan.
addVerticalDashes(
    36.5,
    -30,
    30,
    5.5,
    2.5
);


    
    // ============================================================
    // 5. KANTIN ACCESS - NORTH / BACK
    // ============================================================

    // Pedestrian border.
    addPlane(
        9,
        17,
        mat.sidewalk,
        0,
        -49.3,
        0.012
    );

    // Straight road to the canteen.
    addPlane(
        7.4,
        17,
        mat.road,
        0,
        -49.3,
        Y_ROAD
    );

    addVerticalDashes(
        0,
        -55.5,
        -45,
        5,
        2.0
    );

    // Zebra crossing.
    addCrosswalk(
        0,
        -41.8,
        'horizontal',
        7,
        4.0
    );

    addCrosswalk(
        0,
        -55.4,
        'horizontal',
        7,
        4.0
    );

    // ------------------------------------------------------------
    // KANTIN - SAME DESIGN AS BUILDING/KANTIN.JS
    // ------------------------------------------------------------

    const kantinOutdoor = createKantin();

    // Posisi kantin tetap di lokasi kantin lama.
    kantinOutdoor.position.set(
        0,
        0,
        -65
    );

    outdoorGroup.add(kantinOutdoor);


    // ============================================================
    // 6. LONG PARKING AREA - EAST / RIGHT
    // ============================================================

    const parkingX = 65;
    const parkingZ = 0;

    const parkingWidth = 27;
    const parkingDepth = 78;

    // Outer concrete border.
    addPlane(
        parkingWidth + 1.2,
        parkingDepth + 1.2,
        mat.roadEdge,
        parkingX,
        parkingZ,
        Y_ROAD - 0.014
    );

    // Parking asphalt.
    addPlane(
        parkingWidth,
        parkingDepth,
        mat.road,
        parkingX,
        parkingZ,
        Y_ROAD
    );

    // Central two-way parking aisle.
    addPlane(
        7.5,
        parkingDepth - 2,
        mat.road,
        parkingX,
        parkingZ,
        Y_ROAD + 0.006
    );

    addVerticalDashes(
        parkingX,
        -35,
        35,
        5.5,
        2.0
    );

    // Parking bay dividers on the left and right.
    for (
        let z = -35;
        z <= 35;
        z += 5.5
    ) {
        const leftLine = new THREE.Mesh(
            new THREE.PlaneGeometry(
                8.8,
                0.16
            ),
            mat.line
        );

        leftLine.rotation.x = -Math.PI / 2;

        leftLine.position.set(
            parkingX - 9.2,
            Y_MARK,
            z
        );

        outdoorGroup.add(leftLine);

        const rightLine = new THREE.Mesh(
            new THREE.PlaneGeometry(
                8.8,
                0.16
            ),
            mat.line
        );

        rightLine.rotation.x = -Math.PI / 2;

        rightLine.position.set(
            parkingX + 9.2,
            Y_MARK,
            z
        );

        outdoorGroup.add(rightLine);
    }

    // One direct driveway connecting the main road to parking.
    // No road circles around the parking lot.
    addPlane(
        17,
        9.5,
        mat.roadEdge,
        45.5,
        0,
        Y_ROAD - 0.014
    );

    addPlane(
        17,
        8.5,
        mat.road,
        45.5,
        0,
        Y_ROAD + 0.004
    );

    addHorizontalDashes(
        39,
        52,
        0,
        4.5,
        2.0
    );

    // ============================================================
    // 7. MUSHOLA AND MOSQUE - SOUTHWEST
    // ============================================================

    // MUSHOLA.
    addBox(
        12,
        1.0,
        8,
        mat.wall,
        -49.5,
        0.8,
        17
    );

    addBox(
        12.5,
        0.55,
        8.5,
        mat.mosqueRoof,
        -49.5,
        1.55,
        17
    );

    addLabel(
        'MUSHOLA',
        -49.5,
        2.45,
        17,
        '#ffffff',
        54
    );

    // MASJID.
    addBox(
        16,
        1.0,
        15,
        mat.wall,
        -49.5,
        0.8,
        33
    );

    addBox(
        16.5,
        0.55,
        15.5,
        mat.mosqueRoof,
        -49.5,
        1.55,
        33
    );

    // Mosque dome base.
    addCylinder(
        0.15,
        5.1,
        0.65,
        mat.mosqueRoof,
        -49.5,
        2.05,
        33,
        32
    );

    // Green dome.
    const dome = new THREE.Mesh(
        new THREE.SphereGeometry(
            4.6,
            24,
            16,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2
        ),
        mat.mosqueRoof
    );

    dome.position.set(
        -49.5,
        2.35,
        33
    );

    dome.castShadow = true;

    outdoorGroup.add(dome);

    // Dome top.
    addCylinder(
        0.12,
        0.12,
        2.0,
        mat.gateRoof,
        -49.5,
        6.5,
        33,
        12
    );

    addLabel(
        'MASJID',
        -49.5,
        2.8,
        33,
        '#ffffff',
        58
    );

    // IMPORTANT:
    // No vehicle road circles around the mosque or mushola.
    // Their access is pedestrian-only.

    // Pedestrian forecourts.
    addPlane(
        14,
        3.2,
        mat.sidewalk,
        -49.5,
        21.5,
        0.02
    );

    addPlane(
        17,
        3.5,
        mat.sidewalk,
        -49.5,
        41.7,
        0.02
    );

    // ============================================================
    // 8. FRONT ROUNDABOUT AND FOUNTAIN - SOUTH / +Z
    // ============================================================

    // The main building ends around Z=+26.5.
    // The roundabout is moved to Z=+60 so it is fully visible.

    const roundX = 0;
    const roundZ = 60;

    // Road connecting the lower loop to the roundabout.
    addPlane(
        10.5,
        13,
        mat.roadEdge,
        0,
        45.5,
        Y_ROAD - 0.014
    );

    addPlane(
        9.5,
        13,
        mat.road,
        0,
        45.5,
        Y_ROAD + 0.004
    );

    addVerticalDashes(
        0,
        42.5,
        49,
        4.0,
        1.8
    );

    // Circular asphalt roundabout.
    addCylinder(
        12.6,
        12.6,
        0.18,
        mat.road,
        roundX,
        Y_ROAD,
        roundZ,
        64
    );

    // Outer island border.
    addCylinder(
        7.8,
        7.8,
        0.24,
        mat.roadEdge,
        roundX,
        0.16,
        roundZ,
        64
    );

    // Green center island.
    addCylinder(
        7.15,
        7.15,
        0.18,
        mat.grassDark,
        roundX,
        0.34,
        roundZ,
        64
    );

    // Fountain basin.
    addCylinder(
        5.65,
        5.65,
        0.42,
        mat.wall,
        roundX,
        0.55,
        roundZ,
        48
    );

    // Water.
    addCylinder(
        5.12,
        5.12,
        0.12,
        mat.water,
        roundX,
        0.82,
        roundZ,
        48
    );

    // Fountain column.
    addCylinder(
        0.62,
        0.9,
        2.9,
        mat.white,
        roundX,
        2.28,
        roundZ,
        24
    );

    // Fountain upper bowl.
    addCylinder(
        1.0,
        1.0,
        0.24,
        mat.blue,
        roundX,
        3.82,
        roundZ,
        32
    );

    addCylinder(
        0.58,
        0.58,
        0.65,
        mat.white,
        roundX,
        4.25,
        roundZ,
        24
    );

    // Golden fountain finial.
    const fountainBall = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.78,
            20,
            16
        ),
        new THREE.MeshStandardMaterial({
            color: 0xe5bd38,
            metalness: 0.55,
            roughness: 0.3
        })
    );

    fountainBall.position.set(
        roundX,
        4.95,
        roundZ
    );

    fountainBall.castShadow = true;

    outdoorGroup.add(fountainBall);

    // ============================================================
    // 9. ROAD FROM ROUNDABOUT TO FRONT GATE
    // ============================================================

    addPlane(
        10.5,
        25.5,
        mat.roadEdge,
        0,
        79.25,
        Y_ROAD - 0.014
    );

    addPlane(
        9.5,
        25.5,
        mat.road,
        0,
        79.25,
        Y_ROAD + 0.004
    );

    addVerticalDashes(
        0,
        68.5,
        89.5,
        4.5,
        2.0
    );

    // Crosswalk before roundabout.
    addCrosswalk(
        0,
        42.2,
        'horizontal',
        7,
        4.2
    );

    // Crosswalk before gate.
    addCrosswalk(
        0,
        83.0,
        'horizontal',
        7,
        4.2
    );

    // ============================================================
    // 10. FRONT GATE AND FRONT FENCE
    // ============================================================

    function createFrontGate(x, z) {
        const gate = new THREE.Group();

        const pillarMat = new THREE.MeshStandardMaterial({
            color: 0xe1e1d9,
            roughness: 0.85
        });

        // Left pillar.
        const pillarGeo = new THREE.BoxGeometry(
            2.2,
            7,
            2.4
        );

        const left = new THREE.Mesh(
            pillarGeo,
            pillarMat
        );

        left.position.set(
            -7.2,
            3.5,
            0
        );

        left.castShadow = true;
        left.receiveShadow = true;

        // Right pillar.
        const right = new THREE.Mesh(
            pillarGeo,
            pillarMat
        );

        right.position.set(
            7.2,
            3.5,
            0
        );

        right.castShadow = true;
        right.receiveShadow = true;

        // Gate roof.
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(
                18,
                1.2,
                3.5
            ),
            mat.gateRoof
        );

        roof.position.set(
            0,
            7.7,
            0
        );

        roof.castShadow = true;

        gate.add(
            left,
            right,
            roof
        );

        gate.position.set(
            x,
            0,
            z
        );

        outdoorGroup.add(gate);
    }

    // Front gate.
    createFrontGate(
        0,
        85.5
    );

    // ============================================================
    // FRONT BOUNDARY FENCE
    // ============================================================

    const fenceMat = new THREE.MeshStandardMaterial({
        color: 0x168bd0,
        metalness: 0.35,
        roughness: 0.5
    });

    // Fence spans the front side.
    // The middle section is left open for the entrance.

    for (
        let x = -86;
        x <= 86;
        x += 3
    ) {
        if (Math.abs(x) < 10) continue;

        const post = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.22,
                2.8,
                0.22
            ),
            fenceMat
        );

        post.position.set(
            x,
            1.4,
            91
        );

        post.castShadow = true;

        outdoorGroup.add(post);

        if (x < 86) {
            const rail1 = new THREE.Mesh(
                new THREE.BoxGeometry(
                    3,
                    0.12,
                    0.12
                ),
                fenceMat
            );

            rail1.position.set(
                x + 1.5,
                0.9,
                91
            );

            outdoorGroup.add(rail1);

            const rail2 = new THREE.Mesh(
                new THREE.BoxGeometry(
                    3,
                    0.12,
                    0.12
                ),
                fenceMat
            );

            rail2.position.set(
                x + 1.5,
                2.0,
                91
            );

            outdoorGroup.add(rail2);
        }
    }

    // ============================================================
    // 11. TREES AND LANDSCAPING
    // ============================================================

    function createTree(x, z, scale = 1) {
        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.35 * scale,
                0.55 * scale,
                2.6 * scale,
                8
            ),
            mat.treeTrunk
        );

        trunk.position.y = 1.3 * scale;
        trunk.castShadow = true;

        tree.add(trunk);

        const crown = new THREE.Mesh(
            new THREE.SphereGeometry(
                1.65 * scale,
                12,
                10
            ),
            mat.treeLeaves
        );

        crown.position.y = 3.1 * scale;
        crown.scale.set(
            1.0,
            0.88,
            1.0
        );

        crown.castShadow = true;

        tree.add(crown);

        tree.position.set(
            x,
            0,
            z
        );

        outdoorGroup.add(tree);
    }

    function createShrub(x, z, scale = 1) {
        const bush = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.7 * scale,
                10,
                8
            ),
            mat.shrub
        );

        bush.position.set(
            x,
            0.55 * scale,
            z
        );

        bush.scale.set(
            1.0,
            0.8,
            1.0
        );

        bush.castShadow = true;

        outdoorGroup.add(bush);
    }

    // Trees around the outer lawn.
    // Positions avoid the main roads, gate and parking.

    const treePositions = [
        [-78, -62, 1.15],
        [-72, -34, 1.0],
        [-78, 4, 1.0],
        [-76, 58, 1.0],
        [-60, 72, 1.1],

        [-24, -76, 1.0],
        [22, -76, 1.05],
        [42, -70, 1.0],

        [84, -62, 1.0],
        [84, -28, 1.0],
        [84, 28, 1.0],
        [83, 63, 1.05],

        [-24, 70, 1.0],
        [-72, 48, 0.95],
        [-72, 10, 0.95],

        [42, 32, 0.95],
        [42, -30, 0.95]
    ];

    treePositions.forEach(p => {
        createTree(
            p[0],
            p[1],
            p[2]
        );
    });

    // Small shrubs along the central building garden.
    for (
        let x = -20;
        x <= 20;
        x += 3.2
    ) {
        createShrub(
            x,
            -28.4,
            0.62
        );

        createShrub(
            x,
            28.4,
            0.62
        );
    }

    for (
        let z = -25;
        z <= 25;
        z += 3.2
    ) {
        createShrub(
            -23.5,
            z,
            0.58
        );

        createShrub(
            23.5,
            z,
            0.58
        );
    }

    // Shrubs near mosque and canteen pedestrian areas.
    for (
        let x = -58;
        x <= -42;
        x += 4
    ) {
        createShrub(
            x,
            44.5,
            0.62
        );

        createShrub(
            x,
            8.0,
            0.58
        );
    }

    for (
        let x = -10;
        x <= 10;
        x += 3.5
    ) {
        createShrub(
            x,
            -57.5,
            0.6
        );
    }

    // Landscaping around the fountain island.
    for (
        let i = 0;
        i < 20;
        i++
    ) {
        const angle =
            (i / 20) * Math.PI * 2;

        createShrub(
            Math.cos(angle) * 6.55,
            roundZ + Math.sin(angle) * 6.55,
            0.42
        );
    }

    // ============================================================
    // 12. SHADOW SETTINGS
    // ============================================================

    outdoorGroup.traverse(object => {
        if (object.isMesh) {
            object.castShadow =
                object.castShadow || false;

            object.receiveShadow =
                object.receiveShadow || false;
        }
    });

    return outdoorGroup;
}
