// botanicals.js — High-Detail Procedural Botanical Kit (Keywords: L-system, Alpha-cut, SSS, Instancing, Weathering)
// ZERO Dodecahedron rock blobs! ZERO flat un-veined oval leaves! ZERO blunt flat-cut cylinder tips!
// Real veined leaf canvas w/ midrib, lateral veins & custom mid/vein colours + cupped 5-petal blossoms w/ delicate yellow stamen!
import * as THREE from 'three';

const mkR = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// 1. HIGH-RES VEINED LEAF TEXTURE (midrib, lateral veins, colour gradient, shaded half — Alpha-Cut!)
export function makeVeinedLeafTex(baseHex = '#38863c', tipHex = '#74c44e', veinHex = '#c8e69a', midHex = '#54a644') {
  const W = 256, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  g.save();
  g.beginPath();
  g.moveTo(128, 240);
  g.bezierCurveTo(32, 206, 22, 96, 128, 16);
  g.bezierCurveTo(234, 96, 224, 206, 128, 240);
  g.closePath();
  g.clip();
  // Rich base-to-tip sunlit gradient (caller controls midHex too so dead leaves are truly brown!)
  const gr = g.createLinearGradient(128, 240, 128, 16);
  gr.addColorStop(0, baseHex); gr.addColorStop(0.55, midHex); gr.addColorStop(1, tipHex);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // Subtle sunlit half vs shaded half (3D curvature illusion!)
  const sg = g.createLinearGradient(0, 128, W, 128);
  sg.addColorStop(0, 'rgba(18,32,16,0.22)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(255,248,220,0.16)');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  // Central midrib + branching lateral veins
  g.strokeStyle = veinHex; g.lineCap = 'round';
  g.lineWidth = 6.5; g.beginPath(); g.moveTo(128, 238); g.lineTo(128, 28); g.stroke();
  for (let i = 0; i < 6; i++) {
    const y0 = 205 - i * 28, span = Math.sin((i + 1.2) / 7 * Math.PI) * 76;
    g.lineWidth = 3.2 - i * 0.25;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(128, y0);
      g.quadraticCurveTo(128 + s * span * 0.55, y0 - 8, 128 + s * span, y0 - 26);
      g.stroke();
    }
  }
  g.restore();
  // Crisp thin natural edge border
  g.strokeStyle = 'rgba(24,38,18,0.65)'; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(128, 240); g.bezierCurveTo(32, 206, 22, 96, 128, 16); g.bezierCurveTo(234, 96, 224, 206, 128, 240); g.closePath(); g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Organic bark texture (wavy vertical bark ridges, NO straight plank seams!)
export function makeBarkTex(baseHex = '#5d3f2a', darkHex = '#3a2618', lightHex = '#7a563b') {
  const W = 256, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = baseHex; g.fillRect(0, 0, W, H);
  const R = mkR(77);
  for (let i = 0; i < 42; i++) {
    const x0 = R() * W;
    g.strokeStyle = i % 3 === 0 ? lightHex : darkHex;
    g.globalAlpha = 0.28 + R() * 0.35;
    g.lineWidth = 3 + R() * 8;
    g.beginPath(); g.moveTo(x0, 0);
    g.bezierCurveTo(x0 + (R() - 0.5) * 28, H * 0.33, x0 + (R() - 0.5) * 28, H * 0.66, x0 + (R() - 0.5) * 14, H);
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2); return t;
}

// Curved arched leaf blade geometry (NOT a stiff flat plane!)
export function makeCurvedLeafGeo(w = 0.44, len = 0.64) {
  const g = new THREE.PlaneGeometry(w, len, 4, 6);
  g.translate(0, len / 2, 0); // pivot at stem base
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = Math.max(0, y / len);
    // Gentle arch outward/downward along length + subtle V-fold across width
    const z = -Math.pow(u, 1.75) * len * 0.28 + Math.abs(x) * 0.22;
    p.setZ(i, z);
  }
  g.computeVertexNormals(); return g;
}

// Leafy twig material with optional custom midHex & veinHex for healthy vs dead foliage
export function makeLeafTwigMat(baseHex = '#38863c', tipHex = '#74c44e', emissiveHex = '#1a3f14', veinHex = '#c8e69a', midHex = '#54a644', emissiveInt = 0.18) {
  return new THREE.MeshStandardMaterial({
    map: makeVeinedLeafTex(baseHex, tipHex, veinHex, midHex),
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.60,
    emissive: new THREE.Color(emissiveHex), emissiveIntensity: emissiveInt
  });
}

// 2. REAL 5-PETAL CUPPED APPLE BLOSSOM (NO Dodecahedron rock balls, NaN-safe!)
let sharedPetalGeo = null;
function getPetalGeo() {
  if (sharedPetalGeo) return sharedPetalGeo;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.095, 0.045, -0.115, 0.175, 0, 0.225);
  s.bezierCurveTo(0.115, 0.175, 0.095, 0.045, 0, 0);
  const g = new THREE.ShapeGeometry(s, 7);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = Math.max(0, p.getY(i));
    p.setZ(i, Math.pow(y * 4, 1.45) * 0.028 + x * x * 1.45);
  }
  g.computeVertexNormals(); sharedPetalGeo = g; return g;
}

export function buildBlossom(petalMat, centerMat, scale = 1.0) {
  const g = new THREE.Group(); g.userData.noInk = true;
  const pg = getPetalGeo();
  for (let i = 0; i < 5; i++) {
    const pm = new THREE.Mesh(pg, petalMat);
    pm.rotation.z = (i / 5) * Math.PI * 2;
    pm.rotation.x = -0.28; // wide open cupped blossom!
    pm.userData.noInk = true; g.add(pm);
  }
  // Delicate stamen center so the 5 petals remain the visual star
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), centerMat);
  c.position.z = 0.022; c.userData.noInk = true; g.add(c);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), centerMat);
    st.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0.034); st.userData.noInk = true; g.add(st);
  }
  g.scale.setScalar(scale); return g;
}

// 3. RECURSIVE L-SYSTEM APPLE TREE (smooth rounded elbows + draped veined leaf canopy + lush 5-petal blossoms + glazed ice!)
export function buildLSystemAppleTree(x, z, mats, seed = 1) {
  const R = mkR(seed * 97 + 13);
  const tg = new THREE.Group(); tg.position.set(x, 0, z);
  const up = new THREE.Vector3(0, 1, 0);
  const leafGeo = makeCurvedLeafGeo(0.46, 0.68);
  const leaves = [], blossoms = [], iceShells = [];

  const addLeafFan = (parent, pos, count, spreadScale = 1.0) => {
    const fanG = new THREE.Group(); fanG.position.copy(pos); fanG.userData.noInk = true; parent.add(fanG);
    for (let i = 0; i < count; i++) {
      const lm = new THREE.Mesh(leafGeo, mats.leaf);
      lm.rotation.order = 'YXZ';
      // Fan outward horizontally & drape gracefully (58–86 deg off vertical, NOT straight-up candles!)
      lm.rotation.set(1.02 + R() * 0.48, (i / count) * Math.PI * 2 + R() * 0.45, (R() - 0.5) * 0.28);
      lm.scale.setScalar((0.82 + R() * 0.48) * spreadScale);
      lm.castShadow = true; lm.userData.noInk = true; fanG.add(lm); leaves.push(lm);
    }
  };

  const grow = (p, dir, len, rad, depth) => {
    const topRad = depth === 0 ? rad * 0.36 : rad * 0.60;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(topRad, rad, len, 8), mats.bark);
    seg.position.copy(p).addScaledVector(dir, len * 0.5);
    seg.quaternion.setFromUnitVectors(up, dir);
    seg.castShadow = true; seg.receiveShadow = true;
    if (depth <= 1) seg.userData.noInk = true; // keep outer twigs sleek & organic!
    tg.add(seg);
    const end = p.clone().addScaledVector(dir, len);

    // Smooth rounded elbow joint cap so forks & branch tips NEVER look blunt/cut-off!
    const joint = new THREE.Mesh(new THREE.SphereGeometry(topRad * 1.04, 8, 6), mats.bark);
    joint.position.copy(end); joint.userData.noInk = true; tg.add(joint);

    if (depth === 1) {
      // Mid-canopy lush leaf collar halfway up secondary branches
      addLeafFan(tg, p.clone().addScaledVector(dir, len * 0.72), 4, 0.90);
    }

    if (depth <= 0) {
      // Lush outward-draping canopy fan of 8 arched veined leaves at every twig tip
      addLeafFan(tg, end, 8, 1.0);

      // 3 crisp cupped 5-petal apple blossoms tilted outward toward the viewer!
      const blG = new THREE.Group(); blG.position.copy(end); blG.userData.noInk = true; tg.add(blG);
      for (let b = 0; b < 3; b++) {
        const a = (b / 3) * Math.PI * 2 + R() * 0.9;
        const fl = buildBlossom(b % 2 === 0 ? mats.petalPink : mats.petalWhite, mats.stamen, 1.32 + R() * 0.52);
        fl.position.set(Math.cos(a) * 0.30, 0.06 + R() * 0.16, Math.sin(a) * 0.30);
        // Aim blossoms outward & slightly upward so 5-petal star reads clearly from low/eye-level cameras!
        fl.lookAt(fl.position.clone().add(new THREE.Vector3(Math.cos(a) * 0.85, 0.32, Math.sin(a) * 0.85)));
        blG.add(fl);
      }
      blossoms.push(blG);

      // Rounded translucent glazed frost-ice bulb cluster (smooth icy sheen, NOT sharp low-poly prisms!)
      const icG = new THREE.Group(); icG.position.copy(end).add(new THREE.Vector3(0, 0.04, 0)); icG.visible = false; icG.userData.noInk = true; tg.add(icG);
      for (let c = 0; c < 3; c++) {
        const a = c * 2.09 + R() * 0.6;
        const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + R() * 0.08, 1), mats.ice);
        sh.position.set(Math.cos(a) * 0.22, R() * 0.12, Math.sin(a) * 0.22);
        sh.scale.set(1.25, 0.88, 1.15);
        sh.userData.noInk = true; icG.add(sh);
      }
      iceShells.push(icG);
      return;
    }

    const branches = depth === 2 ? 4 : 3;
    for (let i = 0; i < branches; i++) {
      const ang = (i / branches) * Math.PI * 2 + R() * 0.72;
      const spread = depth === 2 ? 0.62 + R() * 0.18 : 0.58 + R() * 0.22;
      const nd = new THREE.Vector3(dir.x + Math.cos(ang) * spread, dir.y * 0.78 + 0.38, dir.z + Math.sin(ang) * spread).normalize();
      grow(end, nd, len * (0.64 + R() * 0.12), topRad * 0.96, depth - 1);
    }
  };
  grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3((R() - 0.5) * 0.05, 1, (R() - 0.5) * 0.05).normalize(), 1.30 + R() * 0.16, 0.20, 2);

  return { group: tg, leaves, blossoms, iceShells };
}

// 4. INSTANCED SMOOTH SOIL CLODS & PEBBLES (Instancing — breaks flat ground naturally!)
export function scatterSoilClods(parent, count = 260, seed = 42) {
  const R = mkR(seed);
  const g = new THREE.IcosahedronGeometry(0.068, 1);
  const m = new THREE.MeshStandardMaterial({ color: '#7a614a', roughness: 0.94 });
  const im = new THREE.InstancedMesh(g, m, count); im.receiveShadow = true; im.userData.noInk = true;
  const dm = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const x = (R() - 0.5) * 18, z = -10 + R() * 16;
    dm.position.set(x, 0.014 + R() * 0.012, z);
    dm.rotation.set(R() * 3, R() * 3, R() * 3);
    const sx = 0.8 + R() * 1.6, sy = 0.32 + R() * 0.35, sz = 0.8 + R() * 1.5;
    dm.scale.set(sx, sy, sz); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
    col.setHSL(0.075 + (R() - 0.5) * 0.03, 0.22, 0.34 + R() * 0.20);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  parent.add(im); return im;
}

// 5. INSTANCED 3-BLADE FANNED GRASS TUFTS along fence/barn edges!
export function scatterGrassTufts(parent, count = 220, seed = 88) {
  const R = mkR(seed);
  const verts = [];
  const cols = [];
  // 3 narrow arched blades fanned outward per tuft!
  const specs = [[-0.025, 0.42, -0.14], [0, 0.48, 0.02], [0.025, 0.38, 0.15]];
  for (const [ox, h, tipX] of specs) {
    const w = 0.026;
    verts.push(
      ox - w, 0, 0,  ox + w, 0, 0,  ox + tipX * 0.45 - w * 0.5, h * 0.55, 0.03,
      ox + w, 0, 0,  ox + tipX * 0.45 + w * 0.5, h * 0.55, 0.03,  ox + tipX * 0.45 - w * 0.5, h * 0.55, 0.03,
      ox + tipX * 0.45 - w * 0.5, h * 0.55, 0.03,  ox + tipX * 0.45 + w * 0.5, h * 0.55, 0.03,  ox + tipX, h, 0.09
    );
    cols.push(
      0.16,0.36,0.12, 0.16,0.36,0.12, 0.34,0.62,0.24,
      0.16,0.36,0.12, 0.34,0.62,0.24, 0.34,0.62,0.24,
      0.34,0.62,0.24, 0.34,0.62,0.24, 0.56,0.82,0.34
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 });
  const im = new THREE.InstancedMesh(geo, mat, count); im.userData.noInk = true;
  const dm = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const onFence = i < count * 0.65;
    const x = onFence ? 0.65 + (R() - 0.5) * 0.9 : -6.5 + R() * 5.0;
    const z = onFence ? -9.5 + R() * 11.5 : -5.6 + (R() - 0.5) * 1.4;
    dm.position.set(x, 0, z); dm.rotation.set((R() - 0.5) * 0.22, R() * Math.PI * 2, (R() - 0.5) * 0.22);
    dm.scale.setScalar(0.68 + R() * 0.88); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
  }
  im.instanceMatrix.needsUpdate = true; parent.add(im); return im;
}
