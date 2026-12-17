import * as THREE from 'three';

// ==========================================
// 1. SCENE SETTINGS
// ==========================================

const scene = new THREE.Scene();

let nightMode = false;

const daySky = 0x87ceeb;
const nightSky = 0x10182e;

scene.background = new THREE.Color(daySky);
scene.fog = new THREE.Fog(daySky, 45, 190);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    350
);

camera.position.set(0, 5.5, 13);
camera.lookAt(0, 1.5, -10);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.body.appendChild(renderer.domElement);

// ==========================================
// 2. LIGHTING
// ==========================================

const ambientLight = new THREE.HemisphereLight(
    0xffffff, 0x526b48, 2
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 2.2);

sunlight.position.set(-20, 35, 15);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);

scene.add(sunlight);

// ==========================================
// 3. MATERIALS
// ==========================================

const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x292d33,
    roughness: 0.9
});

const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x398c42
});

const sidewalkMaterial = new THREE.MeshStandardMaterial({
    color: 0xaaaaaa
});

const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
});

// ==========================================
// 4. ROAD
// ==========================================

const road = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.2, 260),
    roadMaterial
);

road.position.set(0, -0.15, -100);
road.receiveShadow = true;
scene.add(road);

for (const x of [-7, 7]) {
    const sidewalk = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.3, 260),
        sidewalkMaterial
    );

    sidewalk.position.set(x, -0.05, -100);
    scene.add(sidewalk);
}

for (const x of [-20, 20]) {
    const grass = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.2, 260),
        grassMaterial
    );

    grass.position.set(x, -0.3, -100);
    scene.add(grass);
}

// ==========================================
// 5. ROAD LINES
// ==========================================

const roadLines = [];

for (let z = 5; z > -250; z -= 9) {
    for (const x of [-2, 2]) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.03, 4),
            whiteMaterial
        );

        line.position.set(x, -0.025, z);
        scene.add(line);
        roadLines.push(line);
    }
}

// ==========================================
// 6. CITY BUILDINGS
// ==========================================

const buildingColors = [
    0x899bb7, 0xe5a16b, 0xd8d8d8,
    0x8aa9c2, 0xb78cbf, 0xe7c17c, 0x9ab7a0
];

const cityObjects = [];

function createBuilding(x, z) {
    const group = new THREE.Group();

    const width = 5 + Math.random() * 3;
    const height = 10 + Math.random() * 17;

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 6),
        new THREE.MeshStandardMaterial({
            color: buildingColors[
                Math.floor(Math.random() * buildingColors.length)
            ]
        })
    );

    building.position.y = height / 2;
    building.castShadow = true;
    group.add(building);

    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x9be8ff,
        emissive: 0x123344
    });

    for (let y = 2; y < height - 1; y += 3) {
        for (let wx = -width / 2 + 1; wx < width / 2; wx += 2) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.9, 1.2, 0.08),
                windowMaterial
            );

            windowMesh.position.set(wx, y, 3.05);
            group.add(windowMesh);
        }
    }

    const signColors = [
        0xff3333, 0x2255ff, 0x22aa66, 0xffaa00
    ];

    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.8, 0.8, 0.15),
        new THREE.MeshStandardMaterial({
            color: signColors[
                Math.floor(Math.random() * signColors.length)
            ],
            emissive: 0x222222
        })
    );

    sign.position.set(0, 2, 3.15);
    group.add(sign);

    group.position.set(x, 0, z);
    scene.add(group);
    cityObjects.push(group);
}

for (let z = -15; z > -250; z -= 17) {
    createBuilding(-12.5, z);
    createBuilding(12.5, z);
}

// ==========================================
// 7. TREES
// ==========================================

const trees = [];

function createTree(x, z) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.3, 2),
        new THREE.MeshStandardMaterial({ color: 0x754523 })
    );

    trunk.position.y = 1;
    group.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x168a36 })
    );

    leaves.position.y = 2.7;
    group.add(leaves);

    group.position.set(x, 0, z);
    scene.add(group);
    trees.push(group);
}

for (let z = 5; z > -250; z -= 14) {
    createTree(-8.5, z);
    createTree(8.5, z);
}

// ==========================================
// 8. STREET LIGHTS
// ==========================================

const streetLights = [];

function createStreetLight(x, z) {
    const group = new THREE.Group();

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, 6),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );

    pole.position.y = 3;
    group.add(pole);

    const arm = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.12, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );

    arm.position.set(x < 0 ? 0.5 : -0.5, 5.8, 0);
    group.add(arm);

    const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.2, 0.5),
        new THREE.MeshStandardMaterial({
            color: 0xfff1b0,
            emissive: 0x665522
        })
    );

    lamp.position.set(x < 0 ? 1 : -1, 5.7, 0);
    group.add(lamp);

    group.position.set(x, 0, z);
    scene.add(group);
    streetLights.push(group);
}

for (let z = 0; z > -250; z -= 30) {
    createStreetLight(-7.8, z);
    createStreetLight(7.8, z);
}

// ==========================================
// 9. PLAYER CHARACTER
// ==========================================

const player = new THREE.Group();
scene.add(player);

const skin = new THREE.MeshStandardMaterial({ color: 0xd99b72 });
const shirt = new THREE.MeshStandardMaterial({ color: 0x1769ff });
const pants = new THREE.MeshStandardMaterial({ color: 0x202b42 });
const shoesMaterial = new THREE.MeshStandardMaterial({ color: 0x151515 });
const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x211713 });
const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff });
const black = new THREE.MeshStandardMaterial({ color: 0x151515 });

function addPart(parent, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
}

const body = addPart(
    player,
    new THREE.CapsuleGeometry(0.42, 0.65, 6, 12),
    shirt,
    0, 1.65, 0
);

addPart(
    player,
    new THREE.CylinderGeometry(0.13, 0.15, 0.25, 16),
    skin,
    0, 2.25, 0
);

const headGroup = new THREE.Group();
headGroup.position.set(0, 2.55, 0);
player.add(headGroup);

addPart(
    headGroup,
    new THREE.SphereGeometry(0.36, 24, 24),
    skin,
    0, 0, 0
);

addPart(
    headGroup,
    new THREE.SphereGeometry(0.37, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    hairMaterial,
    0, 0.12, 0
);

for (const x of [-0.13, 0.13]) {
    addPart(headGroup, new THREE.SphereGeometry(0.06, 12, 12), eyeWhite, x, 0.04, 0.31);
    addPart(headGroup, new THREE.SphereGeometry(0.03, 10, 10), black, x, 0.04, 0.36);
}

addPart(headGroup, new THREE.SphereGeometry(0.07, 12, 12), skin, 0, -0.07, 0.36);
addPart(headGroup, new THREE.BoxGeometry(0.13, 0.025, 0.025), black, 0, -0.19, 0.345);

for (const x of [-0.35, 0.35]) {
    addPart(headGroup, new THREE.SphereGeometry(0.09, 12, 12), skin, x, 0, 0);
}

addPart(headGroup, new THREE.BoxGeometry(0.5, 0.12, 0.18), hairMaterial, 0, 0.28, 0.25);

const legs = [];

for (const x of [-0.22, 0.22]) {
    const leg = new THREE.Group();
    leg.position.set(x, 1.15, 0);
    player.add(leg);

    addPart(leg, new THREE.CapsuleGeometry(0.15, 0.48, 5, 10), pants, 0, -0.35, 0);
    addPart(leg, new THREE.SphereGeometry(0.15, 12, 12), pants, 0, -0.75, 0);
    addPart(leg, new THREE.BoxGeometry(0.3, 0.18, 0.48), shoesMaterial, 0, -0.85, 0.1);

    legs.push(leg);
}

const arms = [];

for (const x of [-0.53, 0.53]) {
    const arm = new THREE.Group();
    arm.position.set(x, 2.05, 0);
    player.add(arm);

    addPart(arm, new THREE.CapsuleGeometry(0.12, 0.48, 5, 10), shirt, 0, -0.3, 0);
    addPart(arm, new THREE.SphereGeometry(0.13, 12, 12), skin, 0, -0.65, 0);

    arms.push(arm);
}

for (const x of [-0.48, 0.48]) {
    addPart(player, new THREE.SphereGeometry(0.22, 16, 16), shirt, x, 2.02, 0);
}

player.position.set(0, 0, 3);
player.rotation.set(0, Math.PI, 0);

// ==========================================
// 10. GAME STATE
// ==========================================

let playing = false;
let paused = false;

let score = 0;
let coins = 0;
let speed = 0.45;
let lane = 0;
let lives = 3;

let jumping = false;
let jumpVelocity = 0;

let spawnTimer = 0;
let powerTimer = 0;

let magnetActive = false;
let shieldActive = false;
let boostActive = false;

let magnetTime = 0;
let shieldTime = 0;
let boostTime = 0;

let invincibleTime = 0;
let gameTime = 0;

let highScore = Number(
    localStorage.getItem("cityRunnerHighScore") || 0
);

// ==========================================
// 11. OBJECT ARRAYS
// ==========================================

const cars = [];
const obstacles = [];
const coinsList = [];
const powerUps = [];

// ==========================================
// 12. SOUND
// ==========================================

let audioContext = null;

function playSound(frequency, duration = 0.12, type = "sine") {
    try {
        if (!audioContext) {
            audioContext = new (
                window.AudioContext || window.webkitAudioContext
            )();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.12, audioContext.currentTime);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.warn("Audio unavailable");
    }
}

// ==========================================
// 13. UI
// ==========================================

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");

const message = document.getElementById("message");
const gameOverScreen = document.getElementById("gameOver");

const extraUI = document.createElement("div");

extraUI.innerHTML = `
    <div id="gameHUD">
        <div id="livesDisplay">❤️ ❤️ ❤️</div>
        <div id="highScoreDisplay">BEST: ${highScore}</div>
        <div id="powerDisplay">POWER: NONE</div>
    </div>

    <button id="pauseGameBtn">⏸</button>

    <div id="pauseScreen">
        <h1>GAME PAUSED</h1>
        <button id="resumeGameBtn">RESUME</button>
    </div>

    <button id="dayNightBtn">🌙 NIGHT</button>
`;

document.body.appendChild(extraUI);

const livesDisplay = document.getElementById("livesDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");
const powerDisplay = document.getElementById("powerDisplay");

const pauseScreen = document.getElementById("pauseScreen");

const pauseGameBtn = document.getElementById("pauseGameBtn");
const resumeGameBtn = document.getElementById("resumeGameBtn");
const dayNightBtn = document.getElementById("dayNightBtn");

// ==========================================
// 14. HUD DESIGN
// ==========================================

const uiStyle = document.createElement("style");

uiStyle.textContent = `
#gameHUD {
    position: fixed;
    top: 85px;
    left: 12px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    pointer-events: none;
    z-index: 500;
}

#livesDisplay,
#highScoreDisplay,
#powerDisplay {
    color: white;
    background: rgba(0,0,0,0.78);
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: bold;
    min-width: 125px;
    text-align: left;
    box-shadow: 0 3px 12px rgba(0,0,0,0.3);
}

#pauseGameBtn {
    position: fixed;
    top: 85px;
    right: 15px;
    padding: 10px 15px;
    font-size: 20px;
    background: #ffb000;
    color: #111;
    border: none;
    border-radius: 10px;
    z-index: 600;
}

#dayNightBtn {
    position: fixed;
    top: 145px;
    right: 15px;
    padding: 9px 13px;
    border-radius: 10px;
    background: #26334f;
    color: white;
    border: none;
    z-index: 600;
    font-size: 13px;
}

#pauseScreen {
    display: none;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%,-50%);
    background: rgba(0,0,0,0.92);
    color: white;
    padding: 35px;
    border-radius: 18px;
    text-align: center;
    z-index: 2000;
    min-width: 260px;
}

#pauseScreen.show {
    display: block;
}

#pauseScreen h1 {
    color: #00e5ff;
}

#resumeGameBtn {
    background: #00ff99;
    color: #111;
    border: none;
    padding: 12px 22px;
    border-radius: 9px;
    font-weight: bold;
}

@media(max-width:600px) {
    #gameHUD {
        top: 75px;
        left: 8px;
        gap: 6px;
    }

    #livesDisplay,
    #highScoreDisplay,
    #powerDisplay {
        font-size: 11px;
        padding: 8px;
        min-width: 105px;
    }

    #pauseGameBtn {
        top: 75px;
        right: 10px;
        padding: 8px 12px;
    }

    #dayNightBtn {
        top: 130px;
        right: 10px;
        font-size: 11px;
    }
}
`;

document.head.appendChild(uiStyle);

// ==========================================
// 15. HUD UPDATE
// ==========================================

function updateHUD() {
    scoreText.textContent = Math.floor(score);
    coinsText.textContent = coins;

    livesDisplay.textContent =
        "❤️ ".repeat(lives) + "🖤 ".repeat(3 - lives);

    highScoreDisplay.textContent = "BEST: " + highScore;

    const powers = [];

    if (magnetActive) powers.push("🧲 MAGNET");
    if (shieldActive) powers.push("🛡️ SHIELD");
    if (boostActive) powers.push("🚀 BOOST");

    powerDisplay.textContent =
        powers.length ? powers.join(" | ") : "POWER: NONE";
}

// ==========================================
// 16. DAY AND NIGHT
// ==========================================

function toggleDayNight() {
    nightMode = !nightMode;

    if (nightMode) {
        scene.background.setHex(nightSky);
        scene.fog.color.setHex(nightSky);

        ambientLight.intensity = 0.55;
        sunlight.intensity = 0.35;

        dayNightBtn.textContent = "☀️ DAY";
    } else {
        scene.background.setHex(daySky);
        scene.fog.color.setHex(daySky);

        ambientLight.intensity = 2;
        sunlight.intensity = 2.2;

        dayNightBtn.textContent = "🌙 NIGHT";
    }
}

dayNightBtn.addEventListener("click", toggleDayNight);

// ==========================================
// 17. TRAFFIC CARS AND BUSES
// ==========================================

function createVehicle() {
    const vehicle = new THREE.Group();

    const vehicleLane = Math.floor(Math.random() * 3) - 1;
    const isBus = Math.random() < 0.25;

    const colors = [
        0xff3333, 0x2255ff, 0xffffff,
        0xffcc00, 0x222222, 0x00aa77
    ];

    const color = colors[Math.floor(Math.random() * colors.length)];

    const length = isBus ? 5.2 : 3.1;
    const height = isBus ? 1.3 : 0.7;

    const vehicleBody = new THREE.Mesh(
        new THREE.BoxGeometry(isBus ? 2.1 : 1.9, height, length),
        new THREE.MeshStandardMaterial({
            color,
            metalness: 0.2,
            roughness: 0.5
        })
    );

    vehicleBody.position.y = isBus ? 1.05 : 0.7;
    vehicle.add(vehicleBody);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(
            isBus ? 1.9 : 1.5,
            0.55,
            isBus ? 4.7 : 1.6
        ),
        new THREE.MeshStandardMaterial({ color: 0x34485a })
    );

    roof.position.set(0, isBus ? 1.9 : 1.35, 0);
    vehicle.add(roof);

    const glass = new THREE.MeshStandardMaterial({
        color: 0x8edbff,
        metalness: 0.2,
        roughness: 0.2
    });

    const wheelCount = isBus ? 6 : 4;

    for (let i = 0; i < wheelCount; i++) {
        const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );

        wheel.rotation.z = Math.PI / 2;

        const wheelZ =
            -length / 2 + 0.7 +
            i * (length - 1.4) / Math.max(1, wheelCount - 1);

        wheel.position.set(-1, 0.35, wheelZ);
        vehicle.add(wheel);

        const secondWheel = wheel.clone();
        secondWheel.position.x = 1;
        vehicle.add(secondWheel);
    }

    for (const x of [-0.7, 0.7]) {
        const windowMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.45, 0.08),
            glass
        );

        windowMesh.position.set(
            x,
            isBus ? 1.9 : 1.35,
            length / 2 - 0.1
        );

        vehicle.add(windowMesh);
    }

    vehicle.position.set(vehicleLane * 4, 0, -110);
    scene.add(vehicle);

    cars.push({ mesh: vehicle, isBus });
}

// ==========================================
// 18. ADVANCED OBSTACLES
// ==========================================

function createObstacle() {
    const obstacle = new THREE.Group();

    const types = [
        "barrier", "rotating", "falling", "warning", "double"
    ];

    const type = types[Math.floor(Math.random() * types.length)];
    const obstacleLane = Math.floor(Math.random() * 3) - 1;

    const orange = new THREE.MeshStandardMaterial({
        color: 0xff6600,
        roughness: 0.5,
        emissive: 0x441100
    });

    const yellow = new THREE.MeshStandardMaterial({
        color: 0xffdd00,
        emissive: 0x443300
    });

    const dark = new THREE.MeshStandardMaterial({
        color: 0x30343b,
        metalness: 0.5,
        roughness: 0.4
    });

    if (type === "barrier") {
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.5, 0.5),
            orange
        );

        base.position.y = 1.1;
        obstacle.add(base);

        const pole1 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.12, 2.2, 12),
            dark
        );

        pole1.position.set(-0.9, 0.8, 0);
        obstacle.add(pole1);

        const pole2 = pole1.clone();
        pole2.position.x = 0.9;
        obstacle.add(pole2);

        obstacle.userData.type = "barrier";
        obstacle.userData.startX = obstacleLane * 4;
    }

    else if (type === "rotating") {
        const center = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16),
            dark
        );

        center.rotation.z = Math.PI / 2;
        center.position.y = 1.1;
        obstacle.add(center);

        const arm = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.22, 0.35),
            yellow
        );

        arm.position.y = 1.1;
        obstacle.add(arm);

        const arm2 = arm.clone();
        arm2.rotation.y = Math.PI / 2;
        obstacle.add(arm2);

        obstacle.userData.type = "rotating";
        obstacle.userData.arm = arm;
        obstacle.userData.arm2 = arm2;
    }

    else if (type === "falling") {
        const crate = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 1.5, 1.5),
            new THREE.MeshStandardMaterial({
                color: 0x9b5428,
                roughness: 0.8
            })
        );

        crate.position.y = 1;
        obstacle.add(crate);

        const stripe = new THREE.Mesh(
            new THREE.BoxGeometry(1.55, 0.15, 1.55),
            yellow
        );

        stripe.position.y = 1;
        obstacle.add(stripe);

        obstacle.userData.type = "falling";
        obstacle.userData.fallSpeed = 0;
        obstacle.userData.landed = false;

        obstacle.position.y = 7;
    }

    else if (type === "warning") {
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 1.2, 0.5),
            orange
        );

        base.position.y = 0.7;
        obstacle.add(base);

        const warningLight = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 16, 16),
            new THREE.MeshStandardMaterial({
                color: 0xff0000,
                emissive: 0xff0000,
                emissiveIntensity: 1
            })
        );

        warningLight.position.y = 1.7;
        obstacle.add(warningLight);

        obstacle.userData.type = "warning";
        obstacle.userData.light = warningLight;
    }

    else if (type === "double") {
        const otherLane = obstacleLane === 1 ? 0 : obstacleLane + 1;

        for (const currentLane of [obstacleLane, otherLane]) {
            const block = new THREE.Mesh(
                new THREE.BoxGeometry(2.1, 1.5, 1.2),
                new THREE.MeshStandardMaterial({
                    color: 0x5555ff,
                    emissive: 0x111144
                })
            );

            block.position.set(
                (currentLane - obstacleLane) * 4,
                0.75,
                0
            );

            obstacle.add(block);
        }

        obstacle.userData.type = "double";
        obstacle.userData.secondLane = otherLane;
    }

    obstacle.position.x = obstacleLane * 4;

    if (type !== "falling") {
        obstacle.position.y = 0;
    }

    obstacle.position.z = -110;

    scene.add(obstacle);
    obstacles.push(obstacle);
}

// ==========================================
// 19. COINS - TRIPLE COIN SYSTEM
// ==========================================
// ==========================================
// 19. COINS - SUPER COIN SYSTEM
// ==========================================

function createCoin() {
    const coinLane = Math.floor(Math.random() * 3) - 1;

    // One spawn creates 2 to 5 coins
    const coinCount = Math.floor(Math.random() * 4) + 2;

    for (let i = 0; i < coinCount; i++) {

        const coin = new THREE.Mesh(
            new THREE.TorusGeometry(0.35, 0.12, 12, 24),
            new THREE.MeshStandardMaterial({
                color: 0xffd700,
                metalness: 0.8,
                roughness: 0.2,
                emissive: 0x553300
            })
        );

        coin.position.set(
            coinLane * 4,
            1.5,
            -110 - (i * 2.5)
        );

        coin.castShadow = true;

        scene.add(coin);
        coinsList.push(coin);
    }
}

 

// ==========================================
// 20. POWER-UPS
// ==========================================

function createPowerUp() {
    const laneNumber = Math.floor(Math.random() * 3) - 1;

    const types = ["magnet", "shield", "boost"];
    const type = types[Math.floor(Math.random() * types.length)];

    const colors = {
        magnet: 0xff00ff,
        shield: 0x00e5ff,
        boost: 0xff8800
    };

    const group = new THREE.Group();

    const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 18, 18),
        new THREE.MeshStandardMaterial({
            color: colors[type],
            emissive: colors[type],
            emissiveIntensity: 0.5,
            metalness: 0.4
        })
    );

    group.add(ball);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.08, 10, 24),
        new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: colors[type]
        })
    );

    group.add(ring);

    group.position.set(laneNumber * 4, 1.6, -110);
    scene.add(group);

    powerUps.push({ mesh: group, type });
}

// ==========================================
// 21. ACTIVATE POWER-UPS
// ==========================================

function activatePower(type) {
    playSound(750, 0.25);

    if (type === "magnet") {
        magnetActive = true;
        magnetTime = 10;
    }

    if (type === "shield") {
        shieldActive = true;
        shieldTime = 12;
    }

    if (type === "boost") {
        boostActive = true;
        boostTime = 5;
    }

    updateHUD();
}

// ==========================================
// 22. COLLISION AND LIVES
// ==========================================

function takeDamage() {
    if (invincibleTime > 0) return;

    if (shieldActive) {
        shieldActive = false;
        invincibleTime = 1.5;

        playSound(850, 0.25);
        updateHUD();
        return;
    }

    lives--;
    invincibleTime = 1.5;

    playSound(120, 0.35, "sawtooth");
    updateHUD();

    if (lives <= 0) {
        endGame();
    } else {
        player.scale.set(1.15, 1.15, 1.15);

        setTimeout(() => {
            player.scale.set(1, 1, 1);
        }, 250);
    }
}

// ==========================================
// 23. SCORE-ONLY LEADERBOARD DATA
// ==========================================

function getLeaderboard() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("cityRunnerLeaderboard") || "[]"
        );

        // Convert old name-based entries into score-only entries
        return saved
            .map(item => Number(
                typeof item === "number" ? item : item.score
            ))
            .filter(value => Number.isFinite(value) && value >= 0)
            .sort((a, b) => b - a)
            .slice(0, 10);

    } catch {
        return [];
    }
}

function saveLeaderboardScore() {
    const leaderboard = getLeaderboard();

    leaderboard.push(Math.floor(score));

    leaderboard.sort((a, b) => b - a);

    const topScores = leaderboard.slice(0, 10);

    localStorage.setItem(
        "cityRunnerLeaderboard",
        JSON.stringify(topScores)
    );
}

// ==========================================
// 24. LEADERBOARD UI
// ==========================================

const leaderboardButton = document.createElement("button");

leaderboardButton.id = "leaderboardButton";
leaderboardButton.textContent = "🏆 LEADERBOARD";

document.body.appendChild(leaderboardButton);

const leaderboardScreen = document.createElement("div");

leaderboardScreen.id = "leaderboardScreen";

leaderboardScreen.innerHTML = `
    <div class="leaderboardBox">
        <h1>🏆 LEADERBOARD</h1>
        <p class="leaderboardSubtitle">TOP 10 SCORES</p>
        <div id="leaderboardList"></div>
        <button id="closeLeaderboard">CLOSE</button>
    </div>
`;

document.body.appendChild(leaderboardScreen);

// ==========================================
// 25. LEADERBOARD DESIGN
// ==========================================

const leaderboardStyle = document.createElement("style");

leaderboardStyle.textContent = `
#leaderboardButton {
    position: fixed;
    top: 200px;
    right: 15px;
    z-index: 700;
    padding: 11px 15px;
    background: linear-gradient(135deg,#ffb300,#ff7800);
    color: #111;
    border: none;
    border-radius: 10px;
    font-weight: bold;
    cursor: pointer;
    font-size: 13px;
}

#leaderboardScreen {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.85);
    z-index: 3000;
    justify-content: center;
    align-items: center;
    padding: 15px;
}

#leaderboardScreen.show {
    display: flex;
}

.leaderboardBox {
    width: 100%;
    max-width: 420px;
    max-height: 85vh;
    overflow-y: auto;
    background: linear-gradient(145deg,#182848,#243b55);
    color: white;
    padding: 25px;
    border-radius: 20px;
    text-align: center;
    box-shadow: 0 0 30px rgba(0,0,0,0.6);
}

.leaderboardBox h1 {
    color: #ffd700;
    margin-top: 0;
    font-size: 25px;
}

.leaderboardSubtitle {
    color: #aaa;
    font-weight: bold;
    letter-spacing: 3px;
}

.leaderboardRow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(255,255,255,0.1);
    padding: 12px;
    margin: 8px 0;
    border-radius: 10px;
    font-weight: bold;
}

.leaderboardRank {
    width: 45px;
    color: #ffd700;
    text-align: left;
}

.leaderboardScore {
    color: #00ffbb;
    flex: 1;
    text-align: right;
    font-size: 17px;
}

#closeLeaderboard {
    margin-top: 18px;
    padding: 12px 30px;
    border: none;
    border-radius: 10px;
    background: #ff4757;
    color: white;
    font-weight: bold;
    cursor: pointer;
}

@media(max-width:600px) {
    #leaderboardButton {
        top: 185px;
        right: 10px;
        font-size: 11px;
        padding: 9px;
    }

    .leaderboardBox {
        padding: 18px;
    }
}
`;

document.head.appendChild(leaderboardStyle);

// ==========================================
// 26. SHOW LEADERBOARD
// ==========================================

function showLeaderboard() {
    const leaderboard = getLeaderboard();
    const list = document.getElementById("leaderboardList");

    list.innerHTML = "";

    if (leaderboard.length === 0) {
        list.innerHTML = `
            <p>No scores yet!</p>
            <p>Play your first game.</p>
        `;
    } else {
        leaderboard.slice(0, 10).forEach((playerScore, index) => {
            const row = document.createElement("div");
            row.className = "leaderboardRow";

            const rank = document.createElement("span");
            rank.className = "leaderboardRank";

            rank.textContent =
                ["🥇", "🥈", "🥉"][index] || `#${index + 1}`;

            const scoreValue = document.createElement("span");
            scoreValue.className = "leaderboardScore";
            scoreValue.textContent = playerScore;

            row.append(rank, scoreValue);
            list.appendChild(row);
        });
    }

    leaderboardScreen.classList.add("show");
}

leaderboardButton.addEventListener("click", showLeaderboard);

document.getElementById("closeLeaderboard").addEventListener("click", () => {
    leaderboardScreen.classList.remove("show");
});

// ==========================================
// 27. START GAME
// ==========================================

function startGame() {
    score = 0;
    coins = 0;
    speed = 0.45;
    lane = 0;
    lives = 3;

    jumping = false;
    jumpVelocity = 0;

    spawnTimer = 0;
    powerTimer = 0;

    magnetActive = false;
    shieldActive = false;
    boostActive = false;

    magnetTime = 0;
    shieldTime = 0;
    boostTime = 0;

    invincibleTime = 0;
    gameTime = 0;

    paused = false;
    playing = true;

    player.position.set(0, 0, 3);
    player.rotation.set(0, Math.PI, 0);
    player.scale.set(1, 1, 1);

    headGroup.rotation.set(0, 0, 0);
    body.position.y = 1.65;

    legs.forEach(leg => leg.rotation.set(0, 0, 0));
    arms.forEach(arm => arm.rotation.set(0, 0, 0));

    for (const item of cars) scene.remove(item.mesh);
    for (const item of obstacles) scene.remove(item);
    for (const item of coinsList) scene.remove(item);
    for (const item of powerUps) scene.remove(item.mesh);

    cars.length = 0;
    obstacles.length = 0;
    coinsList.length = 0;
    powerUps.length = 0;

    if (nightMode) toggleDayNight();

    message.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.remove("show");

    pauseGameBtn.textContent = "⏸";

    updateHUD();
    clock.getDelta();

    playSound(500, 0.15);
}

// ==========================================
// 28. GAME OVER
// ==========================================

function endGame() {
    if (!playing) return;

    playing = false;
    paused = false;

    score = Math.floor(score);

    if (score > highScore) {
        highScore = score;

        localStorage.setItem(
            "cityRunnerHighScore",
            highScore
        );
    }

    highScoreDisplay.textContent = "BEST: " + highScore;

    document.getElementById("finalScore").textContent = score;

    gameOverScreen.classList.remove("hidden");
    pauseScreen.classList.remove("show");

    saveLeaderboardScore();

    playSound(100, 0.5, "sawtooth");
}

// ==========================================
// 29. PAUSE AND RESUME
// ==========================================

function pauseGame() {
    if (!playing) return;

    paused = true;
    pauseScreen.classList.add("show");
    pauseGameBtn.textContent = "▶";
}

function resumeGame() {
    if (!playing) return;

    paused = false;
    pauseScreen.classList.remove("show");
    pauseGameBtn.textContent = "⏸";

    clock.getDelta();
}

pauseGameBtn.addEventListener("click", () => {
    if (paused) {
        resumeGame();
    } else {
        pauseGame();
    }
});

resumeGameBtn.addEventListener("click", resumeGame);

// ==========================================
// 30. PLAYER CONTROLS
// ==========================================

function moveLeft() {
    if (!playing || paused) return;

    lane = Math.max(-1, lane - 1);
    playSound(250, 0.06);
}

function moveRight() {
    if (!playing || paused) return;

    lane = Math.min(1, lane + 1);
    playSound(300, 0.06);
}

function jump() {
    if (!playing || paused || jumping) return;

    jumping = true;
    jumpVelocity = 0.23;

    playSound(550, 0.12);
}

// KEYBOARD

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
        event.preventDefault();
    }

    if (key === "escape" || key === "p") {
        if (playing) {
            paused ? resumeGame() : pauseGame();
        }

        leaderboardScreen.classList.remove("show");
        return;
    }

    if (!playing || paused) return;

    if (key === "arrowleft" || key === "a") moveLeft();
    if (key === "arrowright" || key === "d") moveRight();
    if (key === "arrowup" || key === " ") jump();
});

// TOUCH BUTTONS

function setupButton(id, action) {
    const button = document.getElementById(id);

    if (!button) return;

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        action();
    });
}

setupButton("leftBtn", moveLeft);
setupButton("rightBtn", moveRight);
setupButton("jumpBtn", jump);

document.getElementById("startBtn").onclick = startGame;
document.getElementById("restartBtn").onclick = startGame;

highScoreDisplay.textContent = "BEST: " + highScore;

// ==========================================
// 31. MAIN GAME LOOP
// ==========================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (paused) {
        renderer.render(scene, camera);
        return;
    }

    if (playing) {
        gameTime += delta;

        let currentSpeed = speed;

        if (boostActive) {
            currentSpeed *= 1.8;
        }

        const movement = currentSpeed * delta * 60;

        // PLAYER MOVEMENT

        const targetX = lane * 4;

        player.position.x +=
            (targetX - player.position.x) *
            Math.min(1, delta * 12);

        // JUMP

        if (jumping) {
            player.position.y += jumpVelocity * delta * 60;
            jumpVelocity -= 0.012 * delta * 60;

            if (player.position.y <= 0) {
                player.position.y = 0;
                jumping = false;
                jumpVelocity = 0;

                playSound(180, 0.05);
            }
        }

        // RUN ANIMATION

        const runTime = performance.now() * 0.012;

        if (!jumping) {
            legs[0].rotation.x = Math.sin(runTime) * 0.85;
            legs[1].rotation.x = Math.sin(runTime + Math.PI) * 0.85;

            arms[0].rotation.x = Math.sin(runTime + Math.PI) * 0.75;
            arms[1].rotation.x = Math.sin(runTime) * 0.75;

            body.position.y =
                1.65 + Math.abs(Math.sin(runTime * 2)) * 0.07;
        } else {
            legs[0].rotation.x = -0.7;
            legs[1].rotation.x = 0.7;

            arms[0].rotation.x = -0.9;
            arms[1].rotation.x = -0.9;

            body.position.y = 1.65;
        }

        body.rotation.z = Math.sin(runTime) * 0.035;
        headGroup.rotation.x = Math.sin(runTime * 2) * 0.025;

        // ROAD LINES

        roadLines.forEach(line => {
            line.position.z += movement;

            if (line.position.z > 12) {
                line.position.z -= 255;
            }
        });

        // BUILDINGS

        cityObjects.forEach(building => {
            building.position.z += movement;

            if (building.position.z > 15) {
                building.position.z -= 255;
            }
        });

        // TREES

        trees.forEach(tree => {
            tree.position.z += movement;

            if (tree.position.z > 12) {
                tree.position.z -= 255;
            }
        });

        // STREET LIGHTS

        streetLights.forEach(light => {
            light.position.z += movement;

            if (light.position.z > 12) {
                light.position.z -= 270;
            }
        });

        // ==================================
        // ==================================
// DYNAMIC DIFFICULTY + SPAWNING
// ==================================

spawnTimer += delta;
powerTimer += delta;

let difficulty = 0;

if (score < 1000) {
    difficulty = 0;
} else if (score < 2000) {
    difficulty = 1;
} else if (score < 3000) {
    difficulty = 2;
} else {
    difficulty = 3;
}

// Score badhne par objects jaldi spawn honge
const spawnInterval = Math.max(
    0.55,
    1.3 - difficulty * 0.25
);

if (spawnTimer > spawnInterval) {
    spawnTimer = 0;

    const random = Math.random();

    if (random < 0.15 + difficulty * 0.05) {
        createVehicle();
    } else if (random < 0.55 + difficulty * 0.10) {
        createObstacle();
    } else {
        createCoin();
    }
}

// Power-ups
const powerInterval = score >= 1000 ? 7 : 8;

if (powerTimer > powerInterval) {
    powerTimer = 0;

    if (Math.random() < 0.65) {
        createPowerUp();
    }
}
    

        // ==================================
        // TRAFFIC MOVEMENT
        // ==================================

        for (let i = cars.length - 1; i >= 0; i--) {
            const vehicle = cars[i];

            vehicle.mesh.position.z += movement;

            const hitDistance = vehicle.isBus ? 3.2 : 2;

            if (
                Math.abs(vehicle.mesh.position.z - player.position.z) < hitDistance &&
                Math.abs(vehicle.mesh.position.x - player.position.x) < 1.4
            ) {
                takeDamage();

                scene.remove(vehicle.mesh);
                cars.splice(i, 1);

                if (!playing) break;
                continue;
            }

            if (vehicle.mesh.position.z > 18) {
                scene.remove(vehicle.mesh);
                cars.splice(i, 1);

                score += 10;
            }
        }

        // ==================================
        // ADVANCED OBSTACLE MOVEMENT
        // ==================================

        if (playing) {
            for (let i = obstacles.length - 1; i >= 0; i--) {
                const obstacle = obstacles[i];

                obstacle.position.z += movement;

                const type = obstacle.userData.type;

                if (type === "barrier") {
                    obstacle.position.x =
                        obstacle.userData.startX +
                        Math.sin(gameTime * 2.5) * 1.1;

                    obstacle.position.x = THREE.MathUtils.clamp(
                        obstacle.position.x, -4, 4
                    );
                }

                if (type === "rotating") {
                    obstacle.userData.arm.rotation.z += delta * 4;
                    obstacle.userData.arm2.rotation.z -= delta * 4;
                }

                if (type === "falling") {
                    if (!obstacle.userData.landed) {
                        obstacle.userData.fallSpeed += 0.025 * delta * 60;

                        obstacle.position.y -=
                            obstacle.userData.fallSpeed * delta * 60;

                        if (obstacle.position.y <= 0) {
                            obstacle.position.y = 0;
                            obstacle.userData.landed = true;

                            playSound(160, 0.12, "sawtooth");
                        }
                    }
                }

                if (type === "warning") {
                    obstacle.userData.light.visible =
                        Math.sin(gameTime * 12) > 0;
                }

                // COLLISION

                let hit = false;

                const distanceZ = Math.abs(
                    obstacle.position.z - player.position.z
                );

                if (distanceZ < 1.25) {
                    if (type === "double") {
                        const lane1 = obstacle.position.x;
                        const lane2 = obstacle.userData.secondLane * 4;

                        const hitFirst =
                            Math.abs(player.position.x - lane1) < 1.25;

                        const hitSecond =
                            Math.abs(player.position.x - lane2) < 1.25;

                        hit = hitFirst || hitSecond;
                    }

                    else if (type === "barrier") {
                        hit =
                            Math.abs(player.position.x - obstacle.position.x) < 1.2 &&
                            player.position.y < 1.3;
                    }

                    else if (type === "rotating") {
                        hit =
                            Math.abs(player.position.x - obstacle.position.x) < 1.3 &&
                            player.position.y < 1.5;
                    }

                    else if (type === "falling") {
                        hit =
                            obstacle.userData.landed &&
                            Math.abs(player.position.x - obstacle.position.x) < 1.2 &&
                            player.position.y < 1.5;
                    }

                    else if (type === "warning") {
                        hit =
                            Math.abs(player.position.x - obstacle.position.x) < 1.5 &&
                            player.position.y < 1.3;
                    }
                }

                if (hit) {
                    takeDamage();

                    scene.remove(obstacle);
                    obstacles.splice(i, 1);

                    if (!playing) break;
                    continue;
                }

                if (obstacle.position.z > 15) {
                    scene.remove(obstacle);
                    obstacles.splice(i, 1);

                    score += 15;
                }
            }
        }

        // ==================================
        // COINS AND MAGNET
        // ==================================

        if (playing) {
            for (let i = coinsList.length - 1; i >= 0; i--) {
                const coin = coinsList[i];

                coin.position.z += movement;
                coin.rotation.y += delta * 5;

                if (magnetActive) {
                    const distance = Math.hypot(
                        coin.position.x - player.position.x,
                        coin.position.z - player.position.z
                    );

                    if (distance < 12) {
                        coin.position.x +=
                            (player.position.x - coin.position.x) * delta * 4;

                        coin.position.z +=
                            (player.position.z - coin.position.z) * delta * 4;
                    }
                }

                if (
                    Math.abs(coin.position.z - player.position.z) < 1.5 &&
                    Math.abs(coin.position.x - player.position.x) < 1.5
                ) {
                    scene.remove(coin);
                    coinsList.splice(i, 1);

                    coins++;
                    score += 5;

                    playSound(850, 0.1);
                    continue;
                }

                if (coin.position.z > 15) {
                    scene.remove(coin);
                    coinsList.splice(i, 1);
                }
            }
        }

        // ==================================
        // POWER-UP MOVEMENT
        // ==================================

        if (playing) {
            for (let i = powerUps.length - 1; i >= 0; i--) {
                const power = powerUps[i];

                power.mesh.position.z += movement;
                power.mesh.rotation.y += delta * 2;

                power.mesh.position.y =
                    1.6 + Math.sin(performance.now() * 0.004) * 0.15;

                if (
                    Math.abs(power.mesh.position.z - player.position.z) < 1.5 &&
                    Math.abs(power.mesh.position.x - player.position.x) < 1.5
                ) {
                    activatePower(power.type);

                    scene.remove(power.mesh);
                    powerUps.splice(i, 1);
                    continue;
                }

                if (power.mesh.position.z > 15) {
                    scene.remove(power.mesh);
                    powerUps.splice(i, 1);
                }
            }
        }

        // ==================================
        // POWER TIMERS
        // ==================================

        if (magnetActive) {
            magnetTime -= delta;

            if (magnetTime <= 0) magnetActive = false;
        }

        if (shieldActive) {
            shieldTime -= delta;

            if (shieldTime <= 0) shieldActive = false;
        }

        if (boostActive) {
            boostTime -= delta;

            if (boostTime <= 0) boostActive = false;
        }

        if (invincibleTime > 0) {
            invincibleTime -= delta;
        }

        // ==================================
        // SCORE AND SPEED
        // ==================================

        if (playing) {
            score += delta * 10;

            speed = Math.min(
                speed + delta * 0.008,
                1.5
            );

            updateHUD();
        }
    }

    renderer.render(scene, camera);
}

animate();

// ==========================================
// 32. RESPONSIVE SCREEN
// ==========================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// ==========================================
// 33. LEADERBOARD ESCAPE
// ==========================================

window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        leaderboardScreen.classList.remove("show");
    }
});

console.log("🏆 City Runner Ready!");