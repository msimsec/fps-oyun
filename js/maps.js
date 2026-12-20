'use strict';

// =====================================================================
//  BÖLÜMLER (haritalar)
//  Her bölüm kendi sahnesini mapGroup içine kurar ve walls dizisini doldurur.
//  walls elemanı: { x, z, w, d, h: üst yüzey, b: alt yüzey }
//  floorY: zemin yüksekliği (-Infinity = zemin yok, aşağısı boşluk)
// =====================================================================
let mapGroup = null;
let currentMapId = null;
let jumpPads = [];
let mapAnimators = [];          // her karede çağrılan görsel efektler (ör. rampa parlaması)

const MAP_IDS = ['depot', 'space', 'desert', 'snow', 'harbor', 'tower'];

// Zeminli bölümlerde düşman doğma noktası: oyuncudan 18-28 birim uzakta, engelsiz ve
// oyuncuya yürüyerek ulaşılabilen (yol bulma alanında mesafesi olan) bir yer
function floorSpawn(px, pz) {
    for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 18 + Math.random() * 10;
        const x = px + Math.cos(angle) * radius;
        const z = pz + Math.sin(angle) * radius;
        if (Math.abs(x) >= 42 || Math.abs(z) >= 42 || collides(x, z, 1.0)) continue;
        if (NAV.dist && NAV.mapId === currentMapId) {
            const ci = navCell(x), cj = navCell(z);
            if (!navInside(ci, cj) || NAV.dist[navIdx(ci, cj)] < 0) continue;   // kapalı avlu vb.
        }
        return { x, y: 0, z };
    }
    return null;
}
const MAPS = {
    depot: {
        name: 'Depo',
        desc: 'Tuğla duvarlı kapalı depo; kasalar ve siperler',
        floorY: 0, killY: -Infinity, bulletMinY: 0, bulletMaxY: 10, enemyRange: 25,
        bound: 43.4, ceiling: 10,     // roketle zıplayan oyuncu duvar/tavan dışına çıkmasın
        spawn: { x: 0, y: 0, z: 10, angle: 0 },
        duel: { player: { x: 0, y: 0, z: 12, angle: Math.PI }, bot: { x: 0, y: 0, z: 34 } },
        build: buildDepot,
        enemySpawn: floorSpawn
    },
    space: {
        name: 'Space',
        desc: 'Boşlukta yüzen platformlar; turuncu rampalar fırlatır, düşen 35 can kaybeder',
        floorY: -Infinity, killY: -25, bulletMinY: -60, bulletMaxY: 80, enemyRange: 50,
        spawn: { x: 0, y: 0, z: 4, angle: 0 },
        duel: { player: { x: 0, y: 0, z: 6, angle: 0 }, bot: { x: 0, y: 0, z: -6 } },
        build: buildSpace,
        enemySpawn: (px, pz) => {
            // Rastgele bir platformda, oyuncudan uzak ve siperlerin dışında bir nokta
            for (let i = 0; i < 30; i++) {
                const p = SPACE_PLATFORMS[Math.floor(Math.random() * SPACE_PLATFORMS.length)];
                const x = p.x + (Math.random() - 0.5) * (p.w - 3);
                const z = p.z + (Math.random() - 0.5) * (p.d - 3);
                if (Math.hypot(x - px, z - pz) < 12) continue;
                if (collides(x, z, 1.0, p.top)) continue;
                return { x, y: p.top, z };
            }
            return null;
        }
    }
};

MAPS.desert = {
    name: 'Çöl',
    desc: 'Kum taşı kasaba; dar sokaklar, kemerler, pazar meydanı ve çatısına çıkılan gözetleme evi',
    floorY: 0, killY: -Infinity, bulletMinY: 0, bulletMaxY: 60, enemyRange: 30, bound: 43.4,
    spawn: { x: 0, y: 0, z: 36, angle: 0 },
    duel: { player: { x: 0, y: 0, z: 20, angle: 0 }, bot: { x: 0, y: 0, z: -10 } },
    climbs: [{ box: [22, 28, 1, 7], y: 3, foot: { x: 17.2, z: 4 }, top: { x: 24, z: 4 } }],       // gözetleme evinin çatısı
    build: buildDesert,
    enemySpawn: floorSpawn
};

MAPS.snow = {
    name: 'Kar Üssü',
    desc: 'Karlı dağdaki askerî üs; konteynerler, yakıt tankları, kışla ve basamaklı gözetleme kulesi',
    floorY: 0, killY: -Infinity, bulletMinY: 0, bulletMaxY: 60, enemyRange: 30, bound: 43.4,
    spawn: { x: 0, y: 0, z: 34, angle: 0 },
    duel: { player: { x: 0, y: 0, z: 18, angle: 0 }, bot: { x: 0, y: 0, z: -12 } },
    climbs: [{ box: [33, 39, 15, 21], y: 3, foot: { x: 28.2, z: 18 }, top: { x: 35, z: 18 } }],   // gözetleme kulesi
    build: buildSnow,
    enemySpawn: floorSpawn
};

MAPS.harbor = {
    name: 'Gece Limanı',
    desc: 'Gece, konteyner limanı; lamba ışıkları, vinç, açık depo ve rıhtımdaki gemi. Fenerin F tuşunda',
    night: true,
    floorY: 0, killY: -Infinity, bulletMinY: 0, bulletMaxY: 60, enemyRange: 30, bound: 43.4,
    spawn: { x: 0, y: 0, z: 36, angle: 0 },
    duel: { player: { x: 0, y: 0, z: 18, angle: 0 }, bot: { x: 0, y: 0, z: -12 } },
    climbs: [{ box: [23, 29, 32.75, 35.25], y: 2.6, foot: { x: 18.7, z: 34 }, top: { x: 25, z: 34 } }],   // basamaklı konteyner
    build: buildHarbor,
    enemySpawn: floorSpawn
};

MAPS.tower = {
    name: 'Kule Arenası',
    desc: 'Gün batımında çok katlı arena; ortada kule, köşelerde balkonlar, zıplatma rampaları ve ışınlayıcılar',
    floorY: 0, killY: -Infinity, bulletMinY: 0, bulletMaxY: 60, enemyRange: 30, bound: 43.4,
    spawn: { x: 0, y: 0, z: 36, angle: 0 },
    // Düello hattı (x=22) kule ve balkonların dışında, arada duvar yok
    duel: { player: { x: 22, y: 0, z: 22, angle: 0 }, bot: { x: 22, y: 0, z: -16 } },
    // Basamakla çıkılan yerler: box [x0, x1, z0, z1], y: üst yüzey, foot: basamakların dibi, top: giriş
    climbs: [
        { box: [-6, 6, -6, 6], y: 4, foot: { x: 0, z: -12.2 }, top: { x: 0, z: -4.5 } },
        ...[[-32, -32], [32, -32], [-32, 32], [32, 32]].map(([bx, bz]) => ({
            box: [bx - 5, bx + 5, bz - 5, bz + 5], y: 3,
            foot: { x: bx - Math.sign(bx) * 9.2, z: bz }, top: { x: bx - Math.sign(bx) * 3.5, z: bz } }))
    ],
    build: buildTower,
    enemySpawn: floorSpawn
};

const curMap = () => MAPS[currentMapId] || MAPS.depot;

function addWall(x, y, z, w, h, d, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mapGroup.add(mesh);
    walls.push({ x, z, w, d, h: y + h / 2, b: y - h / 2 });
    return mesh;
}

function buildMap(id) {
    if (!own(MAPS, id)) id = 'depot';
    if (mapGroup) {
        scene.remove(mapGroup);
        mapGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    mapGroup = new THREE.Group();
    scene.add(mapGroup);
    walls = [];
    jumpPads = [];
    mapAnimators = [];
    // Önceki bölümden kalan cesetler, bombalar ve yerdeki eşyalar yeni bölüme taşınmasın
    clearCorpses(); clearGrenades(); clearDrops(); clearBeams();
    currentMapId = id;
    // Gündüz ışıkları; gece bölümü kendi kurulumunda kısar
    ambientLight.color.setHex(0xffffff); ambientLight.intensity = 0.6;
    sunLight.color.setHex(0xffffff); sunLight.intensity = 0.8;
    MAPS[id].build();
    buildMapItems(id);            // sabit eşyalar ve güç kutusu (arena.js)
    updateFlashlight();
    updateNightFaces();
}

// Fener yalnızca gece bölümünde ve açıkken yanar
function updateFlashlight() {
    if (!flashlight) return;
    flashlight.intensity = curMap().night && flashlightOn ? 2.2 : 0;
}
function toggleFlashlight() {
    if (!curMap().night) { showToast('Fener yalnızca gece bölümünde (Gece Limanı) yanar'); return; }
    flashlightOn = !flashlightOn;
    updateFlashlight();
    sfx('switch');
    showToast(flashlightOn ? '🔦 Fener açık' : '🔦 Fener kapalı');
}

function updateMapEffects(dt) {
    for (const fn of mapAnimators) fn(dt);
}

// ---------------------------------------------------------------------
//  DEPO — v1.0'dan beri oynanan tuğla harita
// ---------------------------------------------------------------------
function buildDepot() {
    scene.background = new THREE.Color(0x0b0f19);
    scene.fog = new THREE.FogExp2(0x0b0f19, 0.025);

    const floorGeo = new THREE.PlaneGeometry(100, 100);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);
    const ceiling = new THREE.Mesh(floorGeo, floorMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 10;
    mapGroup.add(ceiling);

    createBrickMap();
    createCover();
}

// ---------------------------------------------------------------------
//  SPACE — boşlukta yüzen platformlar, zıplatma rampaları, yıldızlar ve gezegen
//  Platformlar arası boşluklar yürüyerek geçilemez; turuncu rampalar fırlatır.
// ---------------------------------------------------------------------
// x, z: merkez · w, d: boyut · top: üst yüzey yüksekliği
const SPACE_PLATFORMS = [
    { x: 0, z: 0, w: 26, d: 24, top: 0 },        // A: ana platform
    { x: 0, z: -40, w: 16, d: 12, top: 4 },      // B: kuzey
    { x: 36, z: -8, w: 12, d: 16, top: 2 },      // C: doğu
    { x: -36, z: -8, w: 12, d: 16, top: 2 },     // D: batı
    { x: 0, z: 36, w: 18, d: 10, top: -3 },      // E: güney (alçak)
    { x: 18, z: -26, w: 7, d: 7, top: 11 }       // F: yüksek nişancı kulesi (uçuş yollarının dışında)
];
// Rampa: konum ve fırlattığı hedef nokta (hedef hiçbir rampanın üstünde değil)
const SPACE_PADS = [
    { x: 0, z: -9, to: { x: 0, z: -36 } },        // A → B
    { x: 10, z: -3, to: { x: 33, z: -8 } },        // A → C
    { x: -10, z: -3, to: { x: -33, z: -8 } },      // A → D
    { x: 0, z: 9.5, to: { x: 0, z: 34 } },         // A → E
    { x: -4.5, z: -42, to: { x: -3, z: 5 } },      // B → A
    { x: 5.5, z: -43, to: { x: 16.5, z: -25 } },    // B → F
    { x: 38, z: -13, to: { x: 6, z: 4 } },          // C → A
    { x: -38, z: -13, to: { x: -6, z: 4 } },        // D → A
    { x: 6, z: 37, to: { x: 3, z: 6 } },            // E → A
    { x: 19.8, z: -24.2, to: { x: 6, z: 6 } }       // F → A
];

function createPanelTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2a3140';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            const v = 40 + Math.floor(Math.random() * 14);
            ctx.fillStyle = `rgb(${v},${v + 6},${v + 16})`;
            ctx.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
        }
    }
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let k = 0; k <= 256; k += 64) {
        ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(256, k); ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function buildSpace() {
    scene.background = new THREE.Color(0x02030a);
    scene.fog = new THREE.FogExp2(0x02030a, 0.004);

    // Yıldızlar: uzak bir küre üzerinde rastgele noktalar
    const starCount = 2500, pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 420;
        const s = Math.sqrt(1 - u * u);
        pos[i * 3] = r * s * Math.cos(th); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * s * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false }));
    mapGroup.add(stars);

    // Uzakta halkalı bir gezegen
    const planet = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32),
        new THREE.MeshStandardMaterial({ color: 0x3b5bdb, emissive: 0x0b1a4a, roughness: 0.9, fog: false }));
    planet.position.set(-180, -40, -260);
    mapGroup.add(planet);
    const ring = new THREE.Mesh(new THREE.RingGeometry(95, 130, 64),
        new THREE.MeshBasicMaterial({ color: 0x9fb4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.35, fog: false }));
    ring.position.copy(planet.position);
    ring.rotation.set(Math.PI / 2.4, 0.3, 0);
    mapGroup.add(ring);
    const planetLight = new THREE.PointLight(0x6d8cff, 0.6, 600);
    planetLight.position.set(-120, 20, -160);
    mapGroup.add(planetLight);

    const panelTex = createPanelTexture();
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff });
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.6 });

    for (const p of SPACE_PLATFORMS) {
        const tex = panelTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(p.w / 4, p.d / 4);
        const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.4 });
        const thick = 1.5;
        addWall(p.x, p.top - thick / 2, p.z, p.w, thick, p.d, mat);
        // Kenar ışıkları (çarpışması yok, sadece görsel)
        const e = 0.12;
        [[p.w, e, p.x, p.z - p.d / 2], [p.w, e, p.x, p.z + p.d / 2]].forEach(([w, d, x, z]) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), edgeMat); m.position.set(x, p.top + 0.02, z); mapGroup.add(m);
        });
        [[e, p.d, p.x - p.w / 2, p.z], [e, p.d, p.x + p.w / 2, p.z]].forEach(([w, d, x, z]) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), edgeMat); m.position.set(x, p.top + 0.02, z); mapGroup.add(m);
        });
        // Platform altında hafif ışıklı itici
        const thruster = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(p.w, p.d) * 0.18, Math.min(p.w, p.d) * 0.3, 1.2, 16),
            new THREE.MeshBasicMaterial({ color: 0x1e40af }));
        thruster.position.set(p.x, p.top - thick - 0.6, p.z);
        mapGroup.add(thruster);
    }

    // Siperler (platform üstünde): x, z, w, yükseklik, d, bulunduğu platformun üstü
    const cover = (x, z, w, h, d, top) => addWall(x, top + h / 2, z, w, h, d, coverMat);
    cover(-6, 2, 3, 1.2, 1.2, 0);
    cover(6, 2, 3, 1.2, 1.2, 0);
    cover(-8, -6, 1.2, 1.2, 3, 0);
    cover(8, -6, 1.2, 1.2, 3, 0);
    cover(-10, 8, 1.6, 4, 1.6, 0);
    cover(10, 8, 1.6, 4, 1.6, 0);
    cover(3, -37, 3, 1.2, 1.2, 4);
    cover(-3, -37, 3, 1.2, 1.2, 4);
    cover(34, -4, 1.2, 1.2, 3, 2);
    cover(-34, -4, 1.2, 1.2, 3, 2);
    cover(-4, 36, 2, 1.2, 1.2, -3);
    cover(17, -28, 3, 1, 0.6, 11);

    // Zıplatma rampaları: hedefe ulaşacak fırlatma hızını önceden hesapla
    const padMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
    const padGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.6 });
    for (const pd of SPACE_PADS) {
        const from = SPACE_PLATFORMS.find(p => Math.abs(pd.x - p.x) <= p.w / 2 && Math.abs(pd.z - p.z) <= p.d / 2);
        const to = SPACE_PLATFORMS.find(p => Math.abs(pd.to.x - p.x) <= p.w / 2 && Math.abs(pd.to.z - p.z) <= p.d / 2);
        const y = from.top, ty = to.top;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 0.18, 24), padMat);
        base.position.set(pd.x, y + 0.09, pd.z);
        const glow = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.08, 8, 32), padGlowMat);
        glow.rotation.x = Math.PI / 2;
        glow.position.set(pd.x, y + 0.25, pd.z);
        mapGroup.add(base, glow);
        // Balistik: tepe noktası iki platformun yükseğinin 6 birim üstünde
        const apex = Math.max(y, ty) + 6;
        const vy = Math.sqrt(2 * CFG.gravity * (apex - y));
        const time = vy / CFG.gravity + Math.sqrt(2 * (apex - ty) / CFG.gravity);
        jumpPads.push({ x: pd.x, z: pd.z, y, r: 1.4, vy, vx: (pd.to.x - pd.x) / time, vz: (pd.to.z - pd.z) / time,
                        from: SPACE_PLATFORMS.indexOf(from), to: SPACE_PLATFORMS.indexOf(to) });
        let t = Math.random() * 6;
        mapAnimators.push((dt) => {
            t += dt * 3;
            glow.position.y = y + 0.25 + (Math.sin(t) * 0.5 + 0.5) * 0.6;
            glow.scale.setScalar(0.9 + (Math.sin(t) * 0.5 + 0.5) * 0.35);
        });
    }
}

// Space: (x, z, y) noktasının durduğu platformun sırası; platform üstünde değilse -1
function platformIndexAt(x, z, y) {
    if (currentMapId !== 'space') return 0;
    return SPACE_PLATFORMS.findIndex(p => Math.abs(x - p.x) <= p.w / 2 + 0.7 && Math.abs(z - p.z) <= p.d / 2 + 0.7 &&
        Math.abs(y - p.top) < 0.3);
}

// from platformundan to platformuna rampa zincirinin ilk rampası (en kısa yol, BFS)
function nextPad(from, to) {
    if (from < 0 || to < 0 || from === to) return null;
    const via = new Map([[from, null]]);
    const queue = [from];
    while (queue.length) {
        const n = queue.shift();
        if (n === to) break;
        for (const pd of jumpPads) {
            if (pd.from === n && !via.has(pd.to)) { via.set(pd.to, pd); queue.push(pd.to); }
        }
    }
    if (!via.has(to)) return null;
    let pd = via.get(to);
    while (pd && pd.from !== from) pd = via.get(pd.from);
    return pd;
}

// Oyuncu bir rampanın üstündeyse fırlat (yalnızca yerdeyken)
function checkJumpPads() {
    if (!player.onGround) return;
    const feet = footY();
    for (const pd of jumpPads) {
        if (Math.abs(feet - pd.y) > 0.1) continue;
        if (Math.hypot(camera.position.x - pd.x, camera.position.z - pd.z) > pd.r) continue;
        player.velY = pd.vy;
        player.airVX = pd.vx;
        player.airVZ = pd.vz;
        player.onGround = false;
        sfx('jumpPad');
        return;
    }
}

// Boşluğa düşen oyuncu: can kaybı ve başlangıç platformuna geri dönüş
function fellOut() {
    const s = curMap().spawn;
    damagePlayer(35, true, 300);
    if (state !== 'playing') return;              // düşüş öldürdüyse el bitti
    player.eye = CFG.eyeHeight;
    camera.position.set(s.x, s.y + CFG.eyeHeight, s.z);
    player.velY = 0; player.airVX = 0; player.airVZ = 0; player.onGround = true;
    showBanner('BOŞLUĞA DÜŞTÜN!', '-35 can', 1600);
}

// ---------------------------------------------------------------------
//  ÇÖL — kum taşı bir kasaba. Yerleşim bu oyuna özgüdür:
//  ortada pazar meydanı, kuzey-güney ana cadde, iki yanda evler ve ara sokaklar,
//  kemerli geçitler, palmiyeler ve basamaklarla çatısına çıkılan bir gözetleme evi.
// ---------------------------------------------------------------------
function createSandTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d6b47a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
        const v = Math.random();
        ctx.fillStyle = v < 0.5 ? 'rgba(160,120,70,0.25)' : 'rgba(250,230,190,0.3)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function createSandstoneTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#b8935e';
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8, rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
        const off = r % 2 ? 32 : 0;
        for (let x = -64; x < 256; x += 64) {
            const v = 200 + Math.floor(Math.random() * 30);
            ctx.fillStyle = `rgb(${v},${Math.floor(v * 0.83)},${Math.floor(v * 0.58)})`;
            ctx.fillRect(x + off + 2, r * rh + 2, 60, rh - 4);
        }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function buildDesert() {
    scene.background = new THREE.Color(0xf2d9a7);
    scene.fog = new THREE.FogExp2(0xeed5a4, 0.011);
    mapGroup.add(new THREE.HemisphereLight(0xfff1d6, 0xb08850, 0.3));

    const sand = createSandTexture();
    sand.repeat.set(24, 24);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ map: sand, color: 0xc9b08a, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);

    const stoneTex = createSandstoneTexture();
    const stoneMat = (w, h) => {
        const t = stoneTex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 4), Math.max(1, h / 4));
        return new THREE.MeshStandardMaterial({ map: t, color: 0xdcc8a8, roughness: 0.95 });   // güneşte fazla parlamasın
    };
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.9 });
    const windowMat = new THREE.MeshBasicMaterial({ color: 0x2b1d12 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x9c7445, roughness: 0.9 });

    // Kasaba duvarı
    const B = 45;
    addWall(0, 4, -B, 90, 8, 2, stoneMat(90, 8));
    addWall(0, 4, B, 90, 8, 2, stoneMat(90, 8));
    addWall(-B, 4, 0, 2, 8, 90, stoneMat(90, 8));
    addWall(B, 4, 0, 2, 8, 90, stoneMat(90, 8));

    // Ev: duvar + çatı kenarı + kapı ve pencereler (kapı merkeze bakan yüzde)
    const house = (x, z, w, d, h) => {
        addWall(x, h / 2, z, w, h, d, stoneMat(Math.max(w, d), h));
        const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3), trimMat);
        rim.position.set(x, h + 0.15, z);
        mapGroup.add(rim);
        const faceX = Math.abs(x) > Math.abs(z);              // merkeze bakan yüz: x mi z mi
        const sx = -Math.sign(x) || 1, sz = -Math.sign(z) || 1;
        const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), doorMat);
        if (faceX) { door.position.set(x + sx * (w / 2 + 0.02), 1.2, z); door.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; }
        else { door.position.set(x, 1.2, z + sz * (d / 2 + 0.02)); door.rotation.y = sz > 0 ? 0 : Math.PI; }
        mapGroup.add(door);
        if (h >= 4) {
            for (const k of [-1, 1]) {
                const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), windowMat);
                if (faceX) { win.position.set(x + sx * (w / 2 + 0.02), h - 1.3, z + k * Math.min(2.5, d / 4)); win.rotation.y = door.rotation.y; }
                else { win.position.set(x + k * Math.min(2.5, w / 4), h - 1.3, z + sz * (d / 2 + 0.02)); win.rotation.y = door.rotation.y; }
                mapGroup.add(win);
            }
        }
    };
    // Batı yakası
    house(-14, -32, 14, 8, 6);
    house(-31, -31, 10, 12, 5);
    house(-14, -17, 8, 6, 4);
    house(-31, -13, 12, 8, 7);
    house(-21, 15, 10, 8, 5);
    house(-35, 15, 8, 12, 6);
    house(-17, 31, 14, 8, 5);
    house(-35, 34, 10, 8, 4);
    // Doğu yakası
    house(17, -33, 12, 8, 6);
    house(33, -29, 10, 12, 5);
    house(18, -17, 10, 6, 4);
    house(35, -6, 8, 10, 6);
    house(19, 17, 8, 10, 7);
    house(35, 21, 10, 8, 5);
    house(21, 34, 12, 6, 4);

    // Kemerli geçitler: iki sütun ve üstte taş kiriş (kirişin altından geçilir, mermi çarpar)
    const arch = (x, z, alongX, span) => {
        const m = stoneMat(4, 5);
        if (alongX) {
            addWall(x - span / 2, 2.5, z, 1.2, 5, 1.2, m);
            addWall(x + span / 2, 2.5, z, 1.2, 5, 1.2, m);
            addWall(x, 5.25, z, span + 1.2, 1, 1.4, m);
        } else {
            addWall(x, 2.5, z - span / 2, 1.2, 5, 1.2, m);
            addWall(x, 2.5, z + span / 2, 1.2, 5, 1.2, m);
            addWall(x, 5.25, z, 1.4, 1, span + 1.2, m);
        }
    };
    arch(0, -24, true, 8);      // kuzey cadde girişi
    arch(0, 24, true, 8);       // güney cadde girişi
    arch(11, 0, false, 6);      // meydandan doğuya
    arch(-11, 0, false, 6);     // meydandan batıya

    // Pazar meydanı: kuyu (ortadan kaydırılmış, cadde açık kalsın) ve gölgelikli tezgâhlar
    addWall(6, 0.6, 5, 3, 1.2, 3, stoneMat(3, 1.2));
    const well = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 8, 20), trimMat);
    well.rotation.x = Math.PI / 2; well.position.set(6, 1.25, 5); mapGroup.add(well);
    const canopyColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xb45309];
    [[-8, -6], [8, -7], [-7, 8]].forEach(([x, z], i) => {
        addWall(x, 0.55, z, 3, 1.1, 2, crateMaterial);
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 2.8),
            new THREE.MeshStandardMaterial({ color: canopyColors[i % canopyColors.length], roughness: 0.8 }));
        canopy.position.set(x, 2.5, z); canopy.rotation.z = 0.08;
        mapGroup.add(canopy);
        [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]].forEach(([dx, dz]) => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), trimMat);
            pole.position.set(x + dx, 1.25, z + dz); mapGroup.add(pole);
        });
    });

    // Kasalar ve alçak kum torbası siperleri
    [[-3.5, 14, 1.4, 1, 1.4], [3.5, -14, 1.4, 1, 1.4], [-24, 0, 2, 1, 2], [24, -24, 2, 1, 2], [-24, 24, 2, 1, 2]]
        .forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, crateMaterial));
    const sandbag = new THREE.MeshStandardMaterial({ color: 0xa88b5b, roughness: 1 });
    [[0, -38, 6, 0.9, 1], [-26, -22, 1, 0.9, 5], [27, 10, 1, 0.9, 5]].forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, sandbag));

    // Gözetleme evi: basamaklarla (1 → 2 birim) çatısına (3 birim) çıkılır
    house(25, 4, 6, 6, 3);
    addWall(19.2, 0.5, 4, 1.6, 1, 4, crateMaterial);
    addWall(21, 1, 4, 2, 2, 4, stoneMat(2, 2));

    // Palmiyeler: ince gövde (çarpışmalı) + yapraklar (görsel)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5530, roughness: 1 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f7d2c, roughness: 0.9, side: THREE.DoubleSide });
    [[-6, 14], [6, -16], [-38, -42 + 4], [38, 40], [-40, 2], [40, -40]].forEach(([x, z]) => {
        walls.push({ x, z, w: 0.6, d: 0.6, h: 6, b: 0 });
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 6, 8), trunkMat);
        trunk.position.set(x, 3, z); trunk.castShadow = true; mapGroup.add(trunk);
        for (let k = 0; k < 6; k++) {
            const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 4), leafMat);
            const a = (k / 6) * Math.PI * 2;
            leaf.position.set(x + Math.cos(a) * 1.2, 6, z + Math.sin(a) * 1.2);
            leaf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2);
            leaf.castShadow = true;
            mapGroup.add(leaf);
        }
    });
}

// ---------------------------------------------------------------------
//  KAR ÜSSÜ — karlı bir dağ yamacındaki askerî üs. Yerleşim bu oyuna özgüdür:
//  kuzeyde komuta binası, iki yanda kışlalar, ortada açık avlu ve konteyner yığınları,
//  batıda yakıt tankları, doğuda basamaklarla çıkılan gözetleme kulesi. Kar yağar.
// ---------------------------------------------------------------------
function createSnowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#eef3f8';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(170,190,215,0.25)' : 'rgba(255,255,255,0.6)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function createConcreteTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#7b8794';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) {
        const v = 100 + Math.floor(Math.random() * 60);
        ctx.fillStyle = `rgba(${v},${v + 6},${v + 14},0.35)`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let k = 0; k < 256; k += 64) { ctx.fillRect(0, k, 256, 2); ctx.fillRect(k, 0, 2, 256); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function buildSnow() {
    scene.background = new THREE.Color(0xc9d5e2);
    scene.fog = new THREE.FogExp2(0xd6e0ea, 0.017);
    mapGroup.add(new THREE.HemisphereLight(0xeaf2ff, 0x8a9bb0, 0.35));

    const snowTex = createSnowTexture();
    snowTex.repeat.set(20, 20);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100),
        new THREE.MeshStandardMaterial({ map: snowTex, color: 0xc9d3df, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);

    const concTex = createConcreteTexture();
    const concMat = (w, h) => {
        const t = concTex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 4), Math.max(1, h / 4));
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
    };
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf5f8fc, roughness: 1 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.5, metalness: 0.6 });
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });     // ışığı yanan pencereler
    // Çatısı karla kaplı yapı (kar örtüsü yalnızca görsel)
    const building = (x, z, w, d, h, mat) => {
        addWall(x, h / 2, z, w, h, d, mat || concMat(Math.max(w, d), h));
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.35, d + 0.4), snowCapMat);
        cap.position.set(x, h + 0.17, z);
        mapGroup.add(cap);
    };
    const windows = (x, z, w, d, h, faceZ) => {
        // faceZ: pencerelerin baktığı yön (+1 güney, -1 kuzey); yoksa x yüzlerine
        const n = Math.max(1, Math.floor((faceZ ? w : d) / 4));
        for (let k = 0; k < n; k++) {
            const off = -((faceZ ? w : d) / 2) + (k + 0.5) * ((faceZ ? w : d) / n);
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), windowMat);
            if (faceZ) { win.position.set(x + off, h - 1.4, z + faceZ * (d / 2 + 0.02)); win.rotation.y = faceZ > 0 ? 0 : Math.PI; }
            else { const sx = -Math.sign(x) || 1; win.position.set(x + sx * (w / 2 + 0.02), h - 1.4, z + off); win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; }
            mapGroup.add(win);
        }
    };

    // Üs çiti: beton duvar
    const B = 45;
    addWall(0, 3.5, -B, 90, 7, 2, concMat(90, 7));
    addWall(0, 3.5, B, 90, 7, 2, concMat(90, 7));
    addWall(-B, 3.5, 0, 2, 7, 90, concMat(90, 7));
    addWall(B, 3.5, 0, 2, 7, 90, concMat(90, 7));

    // Kuzeyde komuta binası, iki yanda kışlalar
    building(0, -32, 18, 8, 7); windows(0, -32, 18, 8, 7, 1);
    building(-32, -18, 8, 18, 4); windows(-32, -18, 8, 18, 4, 0);
    building(32, -20, 8, 14, 4); windows(32, -20, 8, 14, 4, 0);
    building(-31, 22, 10, 10, 5); windows(-31, 22, 10, 10, 5, 0);

    // Konteyner yığınları (renkli, oluklu görünüm için iki ton)
    const contColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xc2410c, 0x0f766e];
    let ci = 0;
    const container = (x, z, alongX, y = 0) => {
        const w = alongX ? 6 : 2.5, d = alongX ? 2.5 : 6, h = 2.6;
        const col = contColors[ci++ % contColors.length];
        addWall(x, y + h / 2, z, w, h, d, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: 0.3 }));
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.15, d + 0.1), snowCapMat);
        cap.position.set(x, y + h + 0.07, z);
        mapGroup.add(cap);
    };
    container(-12, -12, true);
    container(-12, -12, true, 2.6);     // üst üste iki konteyner (yüzen değil: alttaki taşır)
    container(13, -9, false);
    container(-15, 8, false);
    container(14, 12, true);
    container(-6, 22, true);
    container(20, 30, false);
    container(-22, -36, true);

    // Batıda yakıt tankları (yuvarlak görünüm, kare çarpışma)
    [[-36, 2], [-36, 9]].forEach(([x, z]) => {
        walls.push({ x, z, w: 4.4, d: 4.4, h: 4, b: 0 });
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 4, 20), metalMat);
        tank.position.set(x, 2, z); tank.castShadow = true; mapGroup.add(tank);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.25, 20), snowCapMat);
        top.position.set(x, 4.1, z); mapGroup.add(top);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.3, 20),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
        band.position.set(x, 2.6, z); mapGroup.add(band);
    });

    // Alçak siperler: kum torbası/beton bariyer (üstlerinden atlanır) ve kar yığınları
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    [[-10, 4, 6, 1], [-6, -2, 1, 5], [7, -2, 1, 5], [26, 6, 1, 6], [-24, -2, 6, 1], [6, -22, 6, 1], [-8, 32, 5, 1]]
        .forEach(([x, z, w, d]) => addWall(x, 0.5, z, w, 1, d, barrierMat));
    [[-20, 30, 3, 0.3, 3], [24, -4, 3, 0.3, 4], [0, -18, 4, 0.3, 2.5]]
        .forEach(([x, z, w, h, d]) => {
            addWall(x, h / 2, z, w, h, d, snowCapMat);           // üstünde yürünebilir kar tümseği
        });
    // Kasalar
    [[-26, 14, 1.4, 1, 1.4], [27, -36, 2, 1, 2], [-38, -38, 2, 1.2, 2], [38, 38, 2, 1, 2]]
        .forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, crateMaterial));

    // Doğuda gözetleme kulesi: basamaklar (1 → 2) ile 3 birimlik platforma çıkılır
    addWall(36, 1.5, 18, 6, 3, 6, concMat(6, 3));
    addWall(30.2, 0.5, 18, 1.6, 1, 4, crateMaterial);
    addWall(32, 1, 18, 2, 2, 4, concMat(2, 2));
    // Kulenin korkulukları (alçak, görsel + çarpışmalı) ve çatı direkleri
    [[36, 15.2, 6, 0.2], [36, 20.8, 6, 0.2], [38.8, 18, 0.2, 6]].forEach(([x, z, w, d]) =>
        addWall(x, 3.45, z, w, 0.9, d, metalMat));
    [[33.4, 15.4], [38.6, 15.4], [33.4, 20.6], [38.6, 20.6]].forEach(([x, z]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 6), metalMat);
        pole.position.set(x, 4.5, z); mapGroup.add(pole);
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.25, 6.4), snowCapMat);
    roof.position.set(36, 6.1, 18); mapGroup.add(roof);

    // Telsiz anteni (yalnızca görsel; tabanı çarpışmalı)
    addWall(20, 0.5, -30, 2, 1, 2, concMat(2, 1));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 16, 6), metalMat);
    mast.position.set(20, 9, -30); mapGroup.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
    beacon.position.set(20, 17.2, -30); mapGroup.add(beacon);

    // Çam ağaçları (çit dışında, sadece manzara)
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x1f4d3a, roughness: 0.9 });
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2, r = 52 + (i % 3) * 5;
        const x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.8 + (i % 4) * 0.2;
        const tree = new THREE.Mesh(new THREE.ConeGeometry(2.4 * s, 9 * s, 8), pineMat);
        tree.position.set(x, 4.5 * s, z); mapGroup.add(tree);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(1.1 * s, 2.6 * s, 8), snowCapMat);
        tip.position.set(x, 8 * s, z); mapGroup.add(tip);
    }

    // Kar yağışı: oyuncunun çevresinde düşen noktalar (yere inen tanecik tekrar yukarıdan başlar)
    const N = 1600, R = 30, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 2 * R;
        pos[i * 3 + 1] = Math.random() * 18;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 2 * R;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 }));
    mapGroup.add(flakes);
    let t = 0;
    mapAnimators.push((dt) => {
        t += dt;
        flakes.position.set(camera.position.x, 0, camera.position.z);   // yağış oyuncuyla gelir
        const arr = geo.attributes.position.array;
        for (let i = 0; i < N; i++) {
            let y = arr[i * 3 + 1] - dt * (1.6 + (i % 5) * 0.25);
            if (y < 0) y += 18;
            arr[i * 3 + 1] = y;
            arr[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.3;               // hafif rüzgâr salınımı
        }
        geo.attributes.position.needsUpdate = true;
    });
}

// ---------------------------------------------------------------------
//  GECE LİMANI — karanlık konteyner limanı. Ay ışığı ve sokak lambaları dışında karanlık;
//  oyuncunun feneri (F) baktığı yeri aydınlatır. Kuzeyde rıhtım ve deniz (geçilemez korkuluk).
// ---------------------------------------------------------------------
function createAsphaltTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
        const v = 40 + Math.floor(Math.random() * 50);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.55)`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;           // asfalt çatlakları
    for (let i = 0; i < 6; i++) {
        ctx.beginPath(); let x = Math.random() * 256, y = Math.random() * 256; ctx.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 50; y += (Math.random() - 0.5) * 50; ctx.lineTo(x, y); }
        ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function buildHarbor() {
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x060b17, 0.02);
    // Ay ışığı: soluk mavi, zayıf; ortam ışığı çok az (fener ve lambalar olmadan görüş kısa)
    ambientLight.color.setHex(0x5a6e9c); ambientLight.intensity = 0.2;
    sunLight.color.setHex(0x9db4ff); sunLight.intensity = 0.24;
    mapGroup.add(new THREE.HemisphereLight(0x33476e, 0x0b0d12, 0.18));

    const QUAY = -44;                                   // rıhtım kenarı (kuzey); ötesi deniz
    const asphalt = createAsphaltTexture();
    asphalt.repeat.set(18, 18);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 50 - QUAY),
        new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = (50 + QUAY) / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);
    // Yer çizgileri (sarı, yalnızca görsel)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x8a6d1c });
    const line = (x, z, w, d) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
        m.rotation.x = -Math.PI / 2; m.position.set(x, 0.01, z); mapGroup.add(m);
    };
    line(0, 6, 0.25, 70); line(-24, -2, 0.2, 40); line(10, -4, 40, 0.2); line(10, 30, 50, 0.2);

    // Deniz: rıhtımın kuzeyinde koyu, hafif parlak su ve ay
    const water = new THREE.Mesh(new THREE.PlaneGeometry(320, 160),
        new THREE.MeshStandardMaterial({ color: 0x0a1a33, roughness: 0.25, metalness: 0.7 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -1.2, QUAY - 80);
    mapGroup.add(water);
    const quayWall = new THREE.Mesh(new THREE.BoxGeometry(100, 1.2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 }));
    quayWall.position.set(0, -0.6, QUAY - 0.4);
    mapGroup.add(quayWall);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 16), new THREE.MeshBasicMaterial({ color: 0xe8eefc, fog: false }));
    moon.position.set(-70, 60, -190);
    mapGroup.add(moon);
    // Yıldızlar
    const starN = 500, sp = new Float32Array(starN * 3);
    for (let i = 0; i < starN; i++) {
        const a = Math.random() * Math.PI * 2, el = 0.15 + Math.random() * 1.2, r = 220;
        sp[i * 3] = Math.cos(a) * Math.cos(el) * r; sp[i * 3 + 1] = Math.sin(el) * r; sp[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    mapGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, fog: false })));

    const concTex = createConcreteTexture();
    const concMat = (w, h) => {
        const t = concTex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 4), Math.max(1, h / 4));
        return new THREE.MeshStandardMaterial({ map: t, color: 0x9aa3ad, roughness: 0.9 });
    };
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.5, metalness: 0.6 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd58a });           // yanan lamba / pencere

    // Çevre: güney, doğu, batı beton duvar; kuzeyde rıhtım korkuluğu (alçak görünür, aşılamaz)
    const B = 45;
    addWall(0, 3, B, 90, 6, 2, concMat(90, 6));
    addWall(-B, 3, 0, 2, 6, 90, concMat(90, 6));
    addWall(B, 3, 0, 2, 6, 90, concMat(90, 6));
    walls.push({ x: 0, z: QUAY - 1, w: 92, d: 2, h: 4, b: 0 });                 // korkuluğun çarpışma kutusu
    const railMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6, metalness: 0.4 });
    for (let x = -44; x <= 44; x += 4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 0.15), railMat);
        post.position.set(x, 0.55, QUAY - 0.3); mapGroup.add(post);
    }
    [0.5, 1.05].forEach(y => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(90, 0.08, 0.08), railMat);
        bar.position.set(0, y, QUAY - 0.3); mapGroup.add(bar);
    });

    // Rıhtımdaki gemi (yalnızca manzara): koyu gövde, beyaz köprü üstü, yanan lombozlar
    const hull = new THREE.Mesh(new THREE.BoxGeometry(70, 7, 12), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 }));
    hull.position.set(6, 1.5, QUAY - 14); mapGroup.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(70.2, 0.6, 12.2), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
    stripe.position.set(6, -1.4, QUAY - 14); mapGroup.add(stripe);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 9), new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.8 }));
    bridge.position.set(30, 8, QUAY - 14); mapGroup.add(bridge);
    for (let i = 0; i < 4; i++) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), glowMat);
        w.position.set(26.5 + i * 2.4, 9.5, QUAY - 9.45); mapGroup.add(w);
    }
    for (let i = 0; i < 14; i++) {
        const p = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), glowMat);
        p.position.set(-24 + i * 4, 2.8, QUAY - 7.95); mapGroup.add(p);
    }

    // Konteynerler (renkli, gece koyu tonlu); y: üst üste koymak için alt yükseklik
    const contColors = [0x9f1239, 0x1e40af, 0x166534, 0xb45309, 0x115e59, 0x6b21a8];
    let ci = 0;
    const container = (x, z, alongX, y = 0) => {
        const w = alongX ? 6 : 2.5, d = alongX ? 2.5 : 6, h = 2.6;
        addWall(x, y + h / 2, z, w, h, d,
            new THREE.MeshStandardMaterial({ color: contColors[ci++ % contColors.length], roughness: 0.7, metalness: 0.3 }));
    };
    // Doğu sahası: sıralar arasında koridorlar
    container(16, -24, false); container(16, -24, false, 2.6);
    container(22, -24, false);
    container(34, -26, false); container(34, -26, false, 2.6);
    container(18, -2, true);
    container(32, -6, true); container(32, -6, true, 2.6);
    container(28, 12, false);
    container(38, 14, false); container(38, 14, false, 2.6);
    container(16, 22, true);
    // Batı / orta
    container(-14, -16, true);
    container(-12, 22, false);
    container(-30, 32, true);
    // Basamaklarla çıkılan konteyner: kasa (1) → kasa (2) → konteyner üstü (2.6); yüksekten bakış
    container(26, 34, true);
    addWall(20.6, 0.5, 34, 1.4, 1, 2, crateMaterial);
    addWall(22.15, 1, 34, 1.7, 2, 2, crateMaterial);

    // Batıda açık depo: üç duvar ve çatı, doğuya açık; içinde lamba ve kasalar
    const WX = -34, WZ = 2;
    addWall(WX - 7.5, 3, WZ, 1, 6, 24, concMat(24, 6));                 // arka (batı)
    addWall(WX, 3, WZ - 11.5, 16, 6, 1, concMat(16, 6));                // kuzey
    addWall(WX, 3, WZ + 11.5, 16, 6, 1, concMat(16, 6));                // güney
    const roof = new THREE.Mesh(new THREE.BoxGeometry(17, 0.4, 25), metalMat);
    roof.position.set(WX, 6.2, WZ); mapGroup.add(roof);
    walls.push({ x: WX, z: WZ, w: 17, d: 25, h: 6.4, b: 6 });          // çatı: altından geçilir
    [[WX - 2, WZ - 6, 2, 1, 2], [WX - 3, WZ + 5, 1.4, 1, 1.4], [WX + 3, WZ - 1, 2, 1, 1.2]]
        .forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, crateMaterial));
    const shedLight = new THREE.PointLight(0xffc977, 1.2, 16, 1.6);
    shedLight.position.set(WX, 5.4, WZ); mapGroup.add(shedLight);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), glowMat);
    bulb.position.set(WX, 5.7, WZ); mapGroup.add(bulb);

    // Vinç (rıhtımda): dört bacak çarpışmalı, kiriş ve kabin görsel; tepede kırmızı ışık
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.6, metalness: 0.4 });
    [[6, -30], [6, -40], [26, -30], [26, -40]].forEach(([x, z]) => addWall(x, 8, z, 0.9, 16, 0.9, craneMat));
    [[-30], [-40]].forEach(([z]) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(22, 1, 1), craneMat);
        beam.position.set(16, 16.5, z); mapGroup.add(beam);
    });
    const boom = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 40), craneMat);
    boom.position.set(16, 17.5, -42); mapGroup.add(boom);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 3), metalMat);
    cab.position.set(16, 15, -35); mapGroup.add(cab);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2222, fog: false }));
    red.position.set(16, 18.4, -62); mapGroup.add(red);

    // Alçak siperler: beton bariyerler (üstünden atlanır), varil ve kasalar
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    [[-8, 8, 1, 5], [8, 4, 1, 5], [-20, -14, 6, 1], [-26, 24, 6, 1], [24, 2, 1, 4], [-8, -32, 6, 1], [36, 30, 1, 4]]
        .forEach(([x, z, w, d]) => addWall(x, 0.5, z, w, 1, d, barrierMat));
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6, metalness: 0.3 });
    [[-6, -24], [-4.8, -25.2], [12, 10], [-20, 12]].forEach(([x, z]) => {
        walls.push({ x, z, w: 1.1, d: 1.1, h: 1.3, b: 0 });
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 14), drumMat);
        drum.position.set(x, 0.65, z); drum.castShadow = true; mapGroup.add(drum);
    });
    [[-10, -22, 2, 1, 2], [6, 32, 1.4, 1, 1.4], [-38, 38, 2, 1, 2], [38, -40, 2, 1, 2], [-38, -36, 2, 1.2, 2]]
        .forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, crateMaterial));

    // Güney kapısında bekçi kulübesi (yanan pencere)
    addWall(32, 1.5, 40, 4, 3, 4, concMat(4, 3));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), glowMat);
    win.position.set(32, 1.8, 37.98); win.rotation.y = Math.PI; mapGroup.add(win);
    const win2 = win.clone(); win2.position.set(32, 1.8, 37.97); win2.rotation.y = 0; mapGroup.add(win2);

    // Sokak lambaları: direk (çarpışmalı), yanan başlık ve yere düşen ışık havuzu
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6, metalness: 0.5 });
    [[-16, -34], [18, -12], [-14, 4], [10, 24], [-22, 30], [36, 34]].forEach(([x, z]) => {
        walls.push({ x, z, w: 0.4, d: 0.4, h: 7, b: 0 });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 8), poleMat);
        pole.position.set(x, 3.5, z); mapGroup.add(pole);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.5), glowMat);
        head.position.set(x, 7, z); mapGroup.add(head);
        const lamp = new THREE.PointLight(0xffc56b, 1.5, 20, 1.6);
        lamp.position.set(x, 6.6, z); mapGroup.add(lamp);
    });

    // Bulutlar ayın önünden yavaşça geçer; denizde ay ışığı yansıması hafifçe kıpırdar
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(6, 60),
        new THREE.MeshBasicMaterial({ color: 0x8fa6d8, transparent: true, opacity: 0.18, fog: false }));
    glint.rotation.x = -Math.PI / 2; glint.position.set(-30, -1.15, QUAY - 70); mapGroup.add(glint);
    let t = 0;
    mapAnimators.push((dt) => {
        t += dt;
        glint.material.opacity = 0.14 + Math.sin(t * 1.3) * 0.05;
        red.visible = (t % 1.6) < 0.8;                                  // vinç ışığı yanıp söner
    });
}

// ---------------------------------------------------------------------
//  KULE ARENASI — gün batımında çok katlı arena. Ortada 4 birim yüksek kule (kuzeyden basamaklarla,
//  güneyden ve doğudan zıplatma rampasıyla çıkılır), dört köşede 3 birim yüksek balkonlar (iç
//  taraflarındaki iki basamakla çıkılır), iki tek yönlü ışınlayıcı. Rampa ve ışınlayıcıyı yalnızca
//  oyuncu kullanır; düşmanlar basamaklardan zıplayarak çıkar.
// ---------------------------------------------------------------------
const TOWER_PADS = [
    { x: 0, z: 14, to: { x: 0, z: 1.5, y: 4 } },      // güney rampası → kule tepesi
    { x: 14, z: 0, to: { x: 1.5, z: 0, y: 4 } }       // doğu rampası → kule tepesi
];
const TOWER_TELEPORTS = [
    { x: -20, z: 0, y: 0, to: { x: 30, z: -30, y: 3, angle: Math.PI * 0.75 } },     // zemin → kuzeydoğu balkonu
    { x: -32, z: 32, y: 3, to: { x: 20, z: 6, y: 0, angle: Math.PI / 2 } }              // güneybatı balkonu → zemin
];

function buildTower() {
    scene.background = new THREE.Color(0x2b1a3a);
    scene.fog = new THREE.FogExp2(0x3b2440, 0.012);
    mapGroup.add(new THREE.HemisphereLight(0xffc58a, 0x3b2440, 0.35));
    sunLight.color.setHex(0xffb37a); sunLight.intensity = 0.9;

    const floorTex = createConcreteTexture();
    floorTex.repeat.set(16, 16);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100),
        new THREE.MeshStandardMaterial({ map: floorTex, color: 0x6b5b73, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);
    // Zeminde ızgara çizgileri (görsel)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.35 });
    for (let k = -40; k <= 40; k += 10) {
        const a = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.08), lineMat); a.rotation.x = -Math.PI / 2; a.position.set(0, 0.01, k); mapGroup.add(a);
        const b = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 80), lineMat); b.rotation.x = -Math.PI / 2; b.position.set(k, 0.01, 0); mapGroup.add(b);
    }

    const concTex = createConcreteTexture();
    const panel = (w, h, tint = 0x8b7f99) => {
        const t = concTex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 4), Math.max(1, h / 4));
        return new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.75, metalness: 0.2 });
    };
    const glow = new THREE.MeshBasicMaterial({ color: 0xff8a3d });
    const strip = (x, y, z, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), glow); m.position.set(x, y, z); mapGroup.add(m); };

    // Çevre duvarları ve üstlerinde parlayan şerit
    const B = 45;
    addWall(0, 4, -B, 90, 8, 2, panel(90, 8)); addWall(0, 4, B, 90, 8, 2, panel(90, 8));
    addWall(-B, 4, 0, 2, 8, 90, panel(90, 8)); addWall(B, 4, 0, 2, 8, 90, panel(90, 8));
    strip(0, 6, -B + 1.05, 88, 0.1); strip(0, 6, B - 1.05, 88, 0.1); strip(-B + 1.05, 6, 0, 0.1, 88); strip(B - 1.05, 6, 0, 0.1, 88);

    // Orta kule (12x12, 4 birim) ve kuzey basamakları (1 → 2 → 3)
    addWall(0, 2, 0, 12, 4, 12, panel(12, 4, 0x9a8aa8));
    strip(0, 4.06, -6, 12.1, 0.12); strip(0, 4.06, 6, 12.1, 0.12); strip(-6, 4.06, 0, 0.12, 12.1); strip(6, 4.06, 0, 0.12, 12.1);
    [[3, -7, 1.5], [2, -8.5, 1.5], [1, -10, 1.5]].forEach(([h, z, d]) => addWall(0, h / 2, z, 4, h, d, panel(4, h, 0x7d6f8c)));

    // Köşe balkonları (10x10, 3 birim) ve iç taraflarındaki basamaklar (2 → 1)
    [[-32, -32], [32, -32], [-32, 32], [32, 32]].forEach(([bx, bz]) => {
        addWall(bx, 1.5, bz, 10, 3, 10, panel(10, 3, 0x857894));
        strip(bx, 3.06, bz - Math.sign(bz) * 5, 10.1, 0.12);
        const sx = Math.sign(bx);
        addWall(bx - sx * 5.75, 1, bz, 1.5, 2, 3, panel(2, 2, 0x7d6f8c));
        addWall(bx - sx * 7.25, 0.5, bz, 1.5, 1, 3, panel(2, 1, 0x7d6f8c));
    });

    // Sütunlar ve alçak siperler
    [[-16, 0], [16, -8], [0, 20], [-8, -20]].forEach(([x, z]) => addWall(x, 4, z, 1.6, 8, 1.6, panel(1.6, 8, 0x6e6280)));
    [[-12, 12, 5, 1], [12, 12, 1, 5], [-12, -12, 1, 5], [10, -18, 5, 1], [-26, 8, 1, 5], [28, 10, 5, 1], [8, 30, 5, 1], [-10, 30, 5, 1]]
        .forEach(([x, z, w, d]) => addWall(x, 0.5, z, w, 1, d, panel(Math.max(w, d), 1, 0x9c8fae)));
    [[-36, 0, 2, 1, 2], [36, -12, 2, 1, 2], [-20, -36, 1.4, 1, 1.4]].forEach(([x, z, w, h, d]) => addWall(x, h / 2, z, w, h, d, crateMaterial));

    // Gökyüzü: batan güneş ve uzak kayalık siluetler
    const sun = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffa25e, fog: false }));
    sun.position.set(-40, 12, -200); mapGroup.add(sun);
    const rockMat = new THREE.MeshBasicMaterial({ color: 0x1e1328, fog: false });
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, r = 140 + (i % 3) * 20, h = 20 + (i * 7) % 25;
        const rock = new THREE.Mesh(new THREE.ConeGeometry(14, h, 5), rockMat);
        rock.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r); mapGroup.add(rock);
    }

    // Zıplatma rampaları: hedefe 1.1 sn'de ulaşacak hız
    const padMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
    const T = 1.1;
    const pads = TOWER_PADS.map(pd => {
        const vx = (pd.to.x - pd.x) / T, vz = (pd.to.z - pd.z) / T, vy = (pd.to.y + 0.5 * CFG.gravity * T * T) / T;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.12, 24), padMat);
        m.position.set(pd.x, 0.06, pd.z); mapGroup.add(m);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.06, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.8 }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(pd.x, 0.15, pd.z); mapGroup.add(ring);
        return { ...pd, vx, vy, vz, ring };
    });
    // Işınlayıcılar: mor halka ve dönen ışık sütunu
    const tpMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    const tps = TOWER_TELEPORTS.map(tp => {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 24), new THREE.MeshBasicMaterial({ color: 0x7e22ce }));
        base.position.set(tp.x, tp.y + 0.05, tp.z); mapGroup.add(base);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.6, 20, 1, true), tpMat);
        col.position.set(tp.x, tp.y + 1.35, tp.z); mapGroup.add(col);
        return { ...tp, col };
    });

    let t = 0, tpCd = 0;
    mapAnimators.push((dt) => {
        t += dt; tpCd = Math.max(0, tpCd - dt);
        pads.forEach(p => { p.ring.position.y = 0.15 + (t * 1.5 % 1) * 0.8; p.ring.material.opacity = 0.8 * (1 - (t * 1.5 % 1)); });
        tps.forEach(p => { p.col.rotation.y += dt * 2; p.col.material.opacity = 0.35 + Math.sin(t * 4) * 0.12; });
        if (state !== 'playing') return;
        const feet = footY(), px = camera.position.x, pz = camera.position.z;
        if (player.onGround) {
            for (const p of pads) {
                if (Math.abs(feet) > 0.1 || Math.hypot(px - p.x, pz - p.z) > 1.1) continue;
                player.velY = p.vy; player.airVX = p.vx; player.airVZ = p.vz; player.onGround = false;
                sfx('jumpPad');
                break;
            }
        }
        if (tpCd > 0) return;
        for (const p of tps) {
            if (Math.abs(feet - p.y) > 0.6 || Math.hypot(px - p.x, pz - p.z) > 1) continue;
            makePuff(camera.position.clone(), 0xc084fc, 1.6, 0.5, true, null, 2);
            camera.position.set(p.to.x, p.to.y + player.eye, p.to.z);
            cameraAngleY = p.to.angle; applyCameraRotation();
            player.velY = 0; player.airVX = 0; player.airVZ = 0; player.onGround = false;
            makePuff(camera.position.clone(), 0xc084fc, 1.6, 0.5, true, null, 2);
            sfx('jumpPad');
            tpCd = 1;
            break;
        }
    });
}
