// living_world.js — High-Detail Procedural Living-World & Physical VFX Kit for comic-print-short (v2)
// Upgraded from user feedback:
//   1. Painted fluffy cumulus clouds (multi-layer feathered soft alpha billboards + sunlit warm tops / cool bases — ZERO hard faceted spheres!)
//   2. Smooth high-res FBM-ridged mountain ranges (128x28, slope-based snow & granite cliff rock strata, atmospheric haze — ZERO low-poly facets!)
//   3. Articulated 2-segment flapping seabirds (curved body + fanned tail + inner arm wing + angled outer dark-tip wing!)
//   4. Realistic spreading water spray & mist plumes (soft radial feathered droplets + expanding translucent mist cones!)
//   5. Ambient wind-drifting snow / dust / pollen / sea-mist particles!
//   6. Storytelling horizon silhouette props (wooden water tower + spinning windmill)!
import * as THREE from 'three';

const mkR = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const hash2 = (x, z, seed = 0) => {
  const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
};
const vnoise = (x, z, seed = 0) => {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zl = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zl * zl * (3 - 2 * zl);
  const a = hash2(xi, zi, seed), b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed), d = hash2(xi + 1, zi + 1, seed);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
};
const fbm = (x, z, seed = 0, oct = 5) => {
  let sum = 0, amp = 0.5, freq = 1.0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += vnoise(x * freq, z * freq, seed + i * 19) * amp; norm += amp; amp *= 0.5; freq *= 2.05; }
  return sum / norm;
};

// Soft radial feathered alpha disc (water mist, spray drops, dust, snow, frost sparkles)
export function makeSoftDiscTex(innerRGBA = 'rgba(255,255,255,1)', midRGBA = 'rgba(220,244,255,0.55)', outerRGBA = 'rgba(200,235,255,0)') {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0.0, innerRGBA); gr.addColorStop(0.38, midRGBA); gr.addColorStop(1.0, outerRGBA);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Painterly multi-puff feathered cumulus cloud texture (fluffy edges, sunlit crown, cool shaded belly!)
function makeCloudPuffTex(litRGB = [255, 250, 242], shadowRGB = [145, 170, 208], seed = 7) {
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  const R = mkR(seed);
  // Flat atmospheric base shadow layer
  const lobes = [
    [130, 168, 86, 54], [215, 152, 112, 72], [295, 150, 108, 70], [375, 172, 82, 52],
    [175, 122, 88, 66], [260, 102, 104, 78], [335, 126, 82, 60],
  ];
  for (let i = 0; i < lobes.length; i++) {
    const [cx, cy, rx, ry] = lobes[i];
    const jx = (R() - 0.5) * 14, jy = (R() - 0.5) * 8;
    // Soft underside shadow puff
    const sg = g.createRadialGradient(cx + jx, cy + jy + ry * 0.28, rx * 0.1, cx + jx, cy + jy, rx * 1.08);
    sg.addColorStop(0.0, `rgba(${shadowRGB[0]},${shadowRGB[1]},${shadowRGB[2]},0.78)`);
    sg.addColorStop(0.65, `rgba(${shadowRGB[0]},${shadowRGB[1]},${shadowRGB[2]},0.42)`);
    sg.addColorStop(1.0, `rgba(${shadowRGB[0]},${shadowRGB[1]},${shadowRGB[2]},0)`);
    g.save(); g.translate(cx + jx, cy + jy); g.scale(1, ry / rx); g.fillStyle = sg;
    g.beginPath(); g.arc(0, 0, rx * 1.08, 0, 7); g.fill(); g.restore();
  }
  for (let i = 0; i < lobes.length; i++) {
    const [cx, cy, rx, ry] = lobes[i];
    const jx = (R() - 0.5) * 14, jy = (R() - 0.5) * 8;
    // Warm sunlit billowy top crown
    const lg = g.createRadialGradient(cx + jx - rx * 0.12, cy + jy - ry * 0.34, rx * 0.08, cx + jx, cy + jy - ry * 0.12, rx * 0.96);
    lg.addColorStop(0.0, `rgba(${litRGB[0]},${litRGB[1]},${litRGB[2]},0.96)`);
    lg.addColorStop(0.55, `rgba(${litRGB[0]},${litRGB[1]},${litRGB[2]},0.62)`);
    lg.addColorStop(1.0, `rgba(${litRGB[0]},${litRGB[1]},${litRGB[2]},0)`);
    g.save(); g.translate(cx + jx, cy + jy - ry * 0.10); g.scale(1, ry / rx); g.fillStyle = lg;
    g.beginPath(); g.arc(0, 0, rx * 0.96, 0, 7); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Soft elongated teardrop streak texture (realistic high-speed spreading water droplet)
export function makeTeardropTex() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const g = cv.getContext('2d'); g.clearRect(0, 0, 64, 128);
  const gr = g.createLinearGradient(32, 6, 32, 124);
  gr.addColorStop(0.0, 'rgba(220,244,255,0.0)');
  gr.addColorStop(0.28, 'rgba(215,242,255,0.52)');
  gr.addColorStop(0.76, 'rgba(250,254,255,0.95)');
  gr.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(32, 6);
  g.bezierCurveTo(10, 56, 12, 114, 32, 122);
  g.bezierCurveTo(52, 114, 54, 56, 32, 6);
  g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 1. REALISTIC LAYERED FLUFFY CUMULUS CLOUDS (soft feathered multi-plane banks, zero hard faceted polygons!)
export function buildPaintedClouds(scene, opts = {}) {
  const {
    count = 11, radiusMin = 52, radiusMax = 112, yMin = 18, yMax = 40,
    litColor = '#fff9f0', shadowColor = '#8ea8cf', seed = 101, driftSpeed = 0.85,
  } = opts;
  const R = mkR(seed);
  const group = new THREE.Group(); group.userData.noInk = true; scene.add(group);
  const texs = [
    makeCloudPuffTex([255, 250, 242], [140, 166, 208], seed + 1),
    makeCloudPuffTex([252, 248, 245], [150, 174, 212], seed + 17),
    makeCloudPuffTex([255, 252, 246], [132, 158, 202], seed + 31),
  ];
  const mats = texs.map(t => new THREE.MeshBasicMaterial({
    map: t, color: new THREE.Color(litColor), transparent: true, opacity: 0.90,
    depthWrite: false, fog: true, side: THREE.DoubleSide,
  }));
  const planeGeo = new THREE.PlaneGeometry(1, 0.52);

  const clouds = [];
  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group(); cg.userData.noInk = true;
    const ang = -Math.PI * 0.94 + (i / Math.max(1, count - 1)) * Math.PI * 0.88 + (R() - 0.5) * 0.16;
    const dist = radiusMin + R() * (radiusMax - radiusMin);
    const y = yMin + R() * (yMax - yMin);
    const w = 22 + R() * 26;
    // Stack 2 slightly offset translucent layers for genuine volumetric depth!
    for (let l = 0; l < 2; l++) {
      const m = new THREE.Mesh(planeGeo, mats[(i + l) % mats.length]);
      m.scale.set(w * (l === 0 ? 1.0 : 0.78), w * (l === 0 ? 1.0 : 0.82), 1);
      m.position.set((l - 0.5) * 2.2, l * 0.8, l * 1.4);
      m.userData.noInk = true; cg.add(m);
    }
    const baseX = Math.cos(ang) * dist, baseZ = Math.sin(ang) * dist;
    cg.position.set(baseX, y, baseZ); cg.lookAt(0, y, 0);
    group.add(cg);
    clouds.push({ cg, baseX, baseZ, y, span: 16 + R() * 16, speed: driftSpeed * (0.6 + R() * 0.8), phase: R() * Math.PI * 2 });
  }
  const update = (t) => {
    for (const c of clouds) {
      c.cg.position.x = c.baseX + Math.sin(t * 0.045 * c.speed + c.phase) * c.span;
      c.cg.position.y = c.y + Math.sin(t * 0.13 + c.phase) * 0.35;
    }
  };
  const setTint = (litHex) => {
    const col = new THREE.Color(litHex);
    for (const m of mats) m.color.copy(col);
  };
  return { group, update, setTint };
}

// 2. HIGH-RES SMOOTH FBM-RIDGED MOUNTAINS WITH SLOPE-BASED SNOW & GRANITE ROCK STRATA!
export function buildRidgedMountains(scene, opts = {}) {
  const {
    seed = 33,
    layers = [
      { z: -48, width: 175, height: 16.0, baseColor: '#365640', rockColor: '#505b66', snowLine: 1.5 },
      { z: -78, width: 225, height: 30.0, baseColor: '#485f7d', rockColor: '#3f4f68', snowLine: 0.56 },
      { z: -116, width: 270, height: 46.0, baseColor: '#56729a', rockColor: '#4d607e', snowLine: 0.44 },
    ],
  } = opts;
  const group = new THREE.Group(); group.userData.noInk = true; scene.add(group);
  const mats = [];
  layers.forEach((L, li) => {
    const segX = 128, segZ = 28; // smooth natural alpine detail (zero blocky low-poly triangles!)
    const geo = new THREE.PlaneGeometry(L.width, 28, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const depthFade = Math.max(0, 1.0 - Math.abs(z / 14.0));
      const edgeFade = Math.max(0, 1.0 - Math.pow(Math.abs(x) / (L.width * 0.52), 3.0));
      // Ridged multifractal + erosion micro-gullies
      const r1 = 1.0 - Math.abs(fbm(x * 0.036, z * 0.065, seed + li * 41, 5) * 2.0 - 1.0);
      const r2 = 1.0 - Math.abs(fbm(x * 0.088, z * 0.12, seed + li * 73 + 9, 4) * 2.0 - 1.0);
      const micro = fbm(x * 0.22, z * 0.22, seed + li * 11, 3);
      const crest = Math.pow(r1, 1.35) * 0.68 + r2 * 0.24 + micro * 0.08;
      p.setY(i, Math.max(0, crest * L.height * depthFade * edgeFade) - 1.6);
    }
    geo.computeVertexNormals();
    // Slope-based vertex colouring: steep faces = dark rock cliff, upper flatter ledges = crisp snow!
    const nrm = geo.attributes.normal, colors = new Float32Array(p.count * 3);
    const cBase = new THREE.Color(L.baseColor), cRock = new THREE.Color(L.rockColor || '#4d5c72'), cSnow = new THREE.Color('#eef6ff'), cIce = new THREE.Color('#b8d4f2'), tc = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), ny = nrm.getY(i), nx = nrm.getX(i);
      const alt = Math.max(0, Math.min(1, (y + 1.6) / Math.max(0.1, L.height * 0.85)));
      const strata = 0.92 + 0.12 * Math.sin(y * 1.4 + fbm(x * 0.08, 0, seed + 5, 2) * 3.0);
      // Rock vs lush foothills blend
      tc.copy(cBase).lerp(cRock, Math.min(1, alt * 1.15 + (1 - ny) * 0.55));
      tc.multiplyScalar(strata);
      // Realistic snow accumulation on upper altitudes where slope isn't shear vertical!
      const snowNoise = (fbm(x * 0.09, y * 0.08, seed + 99, 3) - 0.5) * 0.18;
      const snowMask = Math.max(0, Math.min(1, (alt + ny * 0.36 - L.snowLine + snowNoise) / 0.20));
      const litSnow = nx < 0 ? cSnow : cIce; // cool blue glacial shadow side vs sunlit white crest!
      tc.lerp(litSnow, snowMask);
      colors[i * 3] = tc.r; colors[i * 3 + 1] = tc.g; colors[i * 3 + 2] = tc.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, flatShading: false });
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(0, 0, L.z);
    mesh.userData.noInk = true; group.add(mesh); mats.push(mat);
  });
  return { group, mats };
}

// 3. ARTICULATED 2-SEGMENT FLAPPING SEABIRDS (inner arm wing + bent dark-tip outer wing + curved body + fanned tail!)
export function buildFlockingBirds(scene, opts = {}) {
  const { count = 11, color = '#f2f6fb', tipColor = '#3a4658', centerY = 13.0, z = -22, spanX = 40, seed = 55, scale = 0.56 } = opts;
  const R = mkR(seed);
  const group = new THREE.Group(); group.userData.noInk = true; scene.add(group);
  const bodyMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const tipMat = new THREE.MeshBasicMaterial({ color: tipColor, side: THREE.DoubleSide });

  const innerWingGeo = new THREE.BufferGeometry();
  innerWingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0.24,  0, 0, -0.22,  0.86, 0.14, 0.02,
    0.86, 0.14, 0.02,  0, 0, -0.22,  0.84, 0.12, -0.26,
  ], 3));
  const outerWingGeo = new THREE.BufferGeometry();
  outerWingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0.14,  0, 0, -0.14,  0.92, -0.06, -0.28,
  ], 3));
  const bodyGeo = new THREE.CapsuleGeometry(0.09, 0.58, 4, 8); bodyGeo.rotateX(Math.PI / 2);
  const tailGeo = new THREE.ConeGeometry(0.18, 0.36, 3); tailGeo.rotateX(-Math.PI / 2); tailGeo.scale(1.3, 0.25, 1.0);

  const birds = [];
  for (let i = 0; i < count; i++) {
    const bg = new THREE.Group(); bg.userData.noInk = true;
    bg.add(new THREE.Mesh(bodyGeo, bodyMat));
    const tail = new THREE.Mesh(tailGeo, bodyMat); tail.position.set(0, 0, -0.46); bg.add(tail);

    // Hinged Right Wing (inner + outer bent primary tip!)
    const wR = new THREE.Group(); bg.add(wR);
    wR.add(new THREE.Mesh(innerWingGeo, bodyMat));
    const tR = new THREE.Mesh(outerWingGeo, tipMat); tR.position.set(0.84, 0.13, -0.12); wR.add(tR);

    // Hinged Left Wing (mirrored!)
    const wL = new THREE.Group(); wL.scale.x = -1; bg.add(wL);
    wL.add(new THREE.Mesh(innerWingGeo, bodyMat));
    const tL = new THREE.Mesh(outerWingGeo, tipMat); tL.position.set(0.84, 0.13, -0.12); wL.add(tL);

    const s = scale * (0.76 + R() * 0.50); bg.scale.setScalar(s);
    bg.traverse(o => { o.userData.noInk = true; });
    group.add(bg);
    birds.push({
      bg, wR, wL, tR, tL,
      baseY: centerY + (R() - 0.5) * 5.2,
      baseZ: z + (R() - 0.5) * 18,
      speed: 2.1 + R() * 1.6,
      flapFreq: 5.2 + R() * 2.4,
      phase: R() * Math.PI * 2,
      offset: (R() - 0.5) * spanX * 1.6,
    });
  }
  const update = (t) => {
    for (const b of birds) {
      const cycle = ((t * b.speed + b.offset + spanX) % (spanX * 2)) - spanX;
      const soar = Math.sin(t * 0.55 + b.phase); // alternate soaring glides & flaps!
      const flapAmp = soar > 0.35 ? 0.12 : 0.62;
      const y = b.baseY + Math.sin(t * 1.15 + b.phase) * 0.62;
      b.bg.position.set(cycle, y, b.baseZ + Math.cos(t * 0.45 + b.phase) * 2.2);
      b.bg.rotation.set(0, Math.PI * 0.5, Math.sin(t * 1.15 + b.phase) * 0.14);
      const inner = Math.sin(t * b.flapFreq + b.phase) * flapAmp;
      const outer = Math.sin(t * b.flapFreq + b.phase - 0.7) * (flapAmp * 0.85);
      b.wR.rotation.z = inner; b.wL.rotation.z = inner;
      b.tR.rotation.z = outer; b.tL.rotation.z = outer;
    }
  };
  return { group, update };
}

// 4. REALISTIC SPREADING WATER SPRAY & MIST PLUMES (NO BoxGeometry matchsticks!)
export function buildWaterSpray(parent, sources, opts = {}) {
  const { dropsPerSource = 120, mistPerSource = 30, spreadAngle = 0.28, gravity = 9.0, color = '#f0faff' } = opts;
  const group = new THREE.Group(); group.userData.noInk = true; parent.add(group);
  const totalDrops = sources.length * dropsPerSource;
  const totalMist = sources.length * mistPerSource;

  const dropGeo = new THREE.PlaneGeometry(0.14, 0.42);
  const dropMat = new THREE.MeshBasicMaterial({
    map: makeTeardropTex(), color, transparent: true, opacity: 0.90,
    depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending,
  });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, totalDrops);
  drops.userData.noInk = true; drops.frustumCulled = false; group.add(drops);

  const mistGeo = new THREE.PlaneGeometry(1.45, 1.45);
  const mistMat = new THREE.MeshBasicMaterial({
    map: makeSoftDiscTex('rgba(245,252,255,0.58)', 'rgba(210,238,255,0.28)', 'rgba(180,224,255,0)'),
    transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide,
  });
  const mist = new THREE.InstancedMesh(mistGeo, mistMat, totalMist);
  mist.userData.noInk = true; mist.frustumCulled = false; group.add(mist);

  const R = mkR(404);
  const dSeed = Array.from({ length: totalDrops }, () => ({
    ph: R(), yaw: (R() - 0.5) * spreadAngle * 2, pitch: (R() - 0.5) * spreadAngle * 1.35,
    spd: 0.72 + R() * 0.58, sz: 0.65 + R() * 0.95, life: 0.68 + R() * 0.42,
  }));
  const mSeed = Array.from({ length: totalMist }, () => ({
    ph: R(), yaw: (R() - 0.5) * spreadAngle * 2.8, pitch: (R() - 0.5) * spreadAngle * 1.8,
    spd: 0.42 + R() * 0.46, sz: 0.55 + R() * 0.85, life: 0.85 + R() * 0.45,
  }));
  const dm = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), vel = new THREE.Vector3(), p = new THREE.Vector3();

  const update = (t, active = 1.0, camPos = null) => {
    group.visible = active > 0.04;
    if (!group.visible) return;
    let di = 0, mi = 0;
    sources.forEach((src, si) => {
      const baseYaw = src.yaw ? src.yaw(t, si) : (src.head ? src.head.rotation.y : 0);
      const baseSpeed = src.speed ?? 4.6;
      const baseVy = src.vy ?? 2.85;
      for (let k = 0; k < dropsPerSource; k++) {
        const s = dSeed[di], age = ((t * 1.45 + s.ph) % 1.0) * s.life;
        const u = age / s.life;
        const ang = baseYaw + s.yaw * (0.55 + u * 1.15);
        const spd = baseSpeed * s.spd;
        const vx = Math.cos(ang) * spd, vy = (baseVy + s.pitch * 2.6) * s.spd, vz = Math.sin(ang) * spd;
        p.set(src.x + vx * age, src.y + vy * age - 0.5 * gravity * age * age, src.z + vz * age);
        vel.set(vx, vy - gravity * age, vz);
        const show = p.y > 0.04 ? active : 0;
        dm.position.copy(p);
        if (vel.lengthSq() > 0.001) dm.quaternion.setFromUnitVectors(up, vel.normalize());
        const wS = s.sz * (0.65 + u * 1.65) * show;
        const lS = s.sz * (1.25 - u * 0.45) * show;
        dm.scale.set(wS, lS, 1); dm.updateMatrix(); drops.setMatrixAt(di++, dm.matrix);
      }
      for (let k = 0; k < mistPerSource; k++) {
        const s = mSeed[mi], age = ((t * 1.15 + s.ph) % 1.0) * s.life;
        const u = age / s.life;
        const ang = baseYaw + s.yaw * (0.65 + u * 1.35);
        const spd = baseSpeed * s.spd * 0.85;
        const vx = Math.cos(ang) * spd, vy = (baseVy * 0.92 + s.pitch * 2.2) * s.spd, vz = Math.sin(ang) * spd;
        p.set(src.x + vx * age, src.y + vy * age - 0.34 * gravity * age * age, src.z + vz * age);
        const show = p.y > 0.05 ? active : 0;
        dm.position.copy(p);
        if (camPos) dm.lookAt(camPos[0], camPos[1], camPos[2]);
        const puffScale = s.sz * (0.35 + u * 2.45) * (1.0 - Math.max(0, u - 0.72) * 3.1) * show;
        dm.scale.setScalar(Math.max(0.001, puffScale)); dm.updateMatrix(); mist.setMatrixAt(mi++, dm.matrix);
      }
    });
    drops.instanceMatrix.needsUpdate = true;
    mist.instanceMatrix.needsUpdate = true;
  };
  return { group, update, dropMat, mistMat };
}

// 5. AMBIENT DRIFTING PARTICLES (dust motes, frost sparkles, pollen, wind-angled falling snow!)
export function buildAmbientParticles(scene, opts = {}) {
  const { count = 130, area = [24, 11, 20], center = [0, 4.0, -3], color = '#fff6dc', size = 0.24, speed = 0.42, fallSpeed = 0.0, windX = 0.0, seed = 91 } = opts;
  const R = mkR(seed);
  const geo = new THREE.PlaneGeometry(size, size);
  const mat = new THREE.MeshBasicMaterial({
    map: makeSoftDiscTex('rgba(255,255,255,1)', 'rgba(255,250,240,0.48)', 'rgba(255,255,255,0)'),
    color, transparent: true, opacity: 0.80, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const im = new THREE.InstancedMesh(geo, mat, count); im.userData.noInk = true; scene.add(im);
  const pts = Array.from({ length: count }, () => ({
    x: (R() - 0.5) * area[0], y: (R() - 0.5) * area[1], z: (R() - 0.5) * area[2],
    ph: R() * Math.PI * 2, spd: speed * (0.6 + R() * 0.8), sz: 0.52 + R() * 1.0,
  }));
  const dm = new THREE.Object3D();
  const update = (t, camPos = null, opacityScale = 1.0) => {
    mat.opacity = 0.80 * opacityScale; im.visible = opacityScale > 0.03;
    if (!im.visible) return;
    for (let i = 0; i < count; i++) {
      const q = pts[i];
      let px = center[0] + q.x + Math.sin(t * q.spd + q.ph) * 0.55;
      let py = center[1] + q.y + Math.cos(t * q.spd * 0.8 + q.ph) * 0.35;
      if (fallSpeed > 0.01) {
        const ySpan = area[1], xSpan = area[0];
        py = center[1] + area[1] * 0.5 - (((t * fallSpeed + q.ph * 2.0) % ySpan));
        px = center[0] + (((q.x + t * windX + xSpan * 4) % xSpan) - xSpan * 0.5);
      }
      dm.position.set(px, py, center[2] + q.z + Math.sin(t * q.spd * 0.5 + q.ph * 1.7) * 0.45);
      if (camPos) dm.lookAt(camPos[0], camPos[1], camPos[2]);
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.4 + q.ph);
      dm.scale.setScalar(q.sz * pulse); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  return { mesh: im, update, mat };
}

// 6. STORYTELLING HORIZON SILHOUETTE PROPS (water tower + spinning windmill)
export function buildWindmillTower(parent, x, z, opts = {}) {
  const { height = 9.2, woodMat, metalMat, accentColor = '#d4b483', scale = 1.0 } = opts;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); parent.add(g);
  const wMat = woodMat || new THREE.MeshStandardMaterial({ color: '#6b4c32', roughness: 0.9 });
  const mMat = metalMat || new THREE.MeshStandardMaterial({ color: '#7d8896', roughness: 0.45, metalness: 0.55 });
  const bMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.8, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, height, 6), wMat);
    leg.position.set(sx * 0.85, height * 0.5, sz * 0.85);
    leg.rotation.set(sz * 0.08, 0, -sx * 0.08); leg.castShadow = true; g.add(leg);
  }
  for (const y of [2.5, 5.2, 7.6]) {
    const s = 1.95 - (y / height) * 0.72;
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.15, 0.12, 0.12), wMat); bar1.position.set(0, y, s * 0.48); g.add(bar1);
    const bar2 = bar1.clone(); bar2.position.z = -s * 0.48; g.add(bar2);
    const bar3 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, s * 1.15), wMat); bar3.position.set(s * 0.48, y, 0); g.add(bar3);
    const bar4 = bar3.clone(); bar4.position.x = -s * 0.48; g.add(bar4);
  }
  const hub = new THREE.Group(); hub.position.set(0, height + 0.25, 0.45); g.add(hub);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 8), mMat); axle.rotation.x = Math.PI / 2; axle.position.z = -0.35; hub.add(axle);
  const wheel = new THREE.Group(); wheel.position.z = 0.22; hub.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 6, 20), mMat));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.035), bMat);
    bl.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0);
    bl.rotation.set(0.28, 0, a - Math.PI / 2); wheel.add(bl);
  }
  const vane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 1.65), mMat); vane.position.set(0, height + 0.25, -1.45); g.add(vane);
  return { group: g, update: (t, windSpeed = 1.0) => { wheel.rotation.z = t * 1.35 * windSpeed; } };
}

export function buildWaterTower(parent, x, z, opts = {}) {
  const { woodMat, roofMat, bandMat, scale = 1.0 } = opts;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); parent.add(g);
  const wMat = woodMat || new THREE.MeshStandardMaterial({ color: '#7a593a', roughness: 0.92 });
  const rMat = roofMat || new THREE.MeshStandardMaterial({ color: '#425268', roughness: 0.85 });
  const bMat = bandMat || new THREE.MeshStandardMaterial({ color: '#383d46', roughness: 0.4, metalness: 0.6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.2, 8), wMat);
    leg.position.set(sx * 1.35, 3.1, sz * 1.35); leg.castShadow = true; g.add(leg);
  }
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.28, 16), wMat); deck.position.y = 6.2; g.add(deck);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 3.6, 16), wMat); tank.position.y = 8.1; tank.castShadow = true; g.add(tank);
  for (const by of [6.8, 7.8, 8.8, 9.6]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.87, 0.045, 6, 20), bMat); band.rotation.x = Math.PI / 2; band.position.y = by; g.add(band);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.65, 16), rMat); roof.position.y = 10.7; g.add(roof);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bMat); finial.position.y = 11.6; g.add(finial);
  return { group: g };
}
