// ik_bean.js — Upgraded WinkLore 3D-torso / 2-bone-IK / 3D-hat character system
// Includes: farmer denim overalls + plaid, rival olive coat + scarf, neighbor sweater,
// tight dual-foot contact shadow blobs, full expression set (smug/happy/laugh/shock/strain/sad/deadpan),
// AND exact worldHandR/worldHandL + attachProp() for 0-px skill-standard prop holding!
import * as THREE from 'three';

export const INK = '#321D26';
export const HAND_INK = '#2E1415';

export const DIM = {
  spineLen: 1.28, chin: 1.08, rmax: 0.365, rtop: 0.31, sb: 0.3, st: 1.06,
  headR: 0.5, headH: 0.93, thigh: 0.65, shin: 0.65,
  upperArm: 0.66, forearm: 0.46, stroke: 0.031, hand: 0.082, foot: 0.22,
  inkHead: 0.055, inkTorso: 0.045, shoulderS: 0.97, shoulderX: 0.235, hipS: 0.07, hipX: 0.13,
};

const rgb = (h) => { const c = parseInt(h.slice(1), 16); return new THREE.Vector3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); };

const VERT = `varying vec3 vN, vV, vW; varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = `uniform vec3 uColor, uShade, uLight; uniform sampler2D uMap; uniform float uUseMap, uBright, uRim, uSheen, uPaint;
varying vec3 vN, vV, vW; varying vec2 vUv;
void main(){
  vec3 base = uUseMap > 0.5 ? texture2D(uMap, vUv).rgb : uColor;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 L = normalize(uLight); vec3 V = normalize(vV);
  float pulse = uPaint * (0.18 * sin(vUv.x * 18.85 + vUv.y * 7.0) * sin(vUv.y * 11.0 + 1.3) + 0.08 * sin(vUv.x * 31.42 + 2.0));
  float nl = dot(N, L) + pulse;
  float s = max(smoothstep(0.35, -0.7, nl), uPaint * 0.76 * smoothstep(-0.02, -0.22, nl));
  vec3 c = base * mix(vec3(1.0), uShade, s);
  c += uBright * smoothstep(0.15, 1.0, nl);
  c += uRim * pow(1.0 - max(dot(N, V), 0.0), 3.0) * max(nl, 0.0);
  float h = dot(N, normalize(L + V));
  if (uPaint > 0.0) c += uSheen * smoothstep(0.84, 0.93, h + pulse * 0.25) * (base * 0.55 + 0.2);
  else c += uSheen * pow(max(h, 0.0), 26.0);
  gl_FragColor = vec4(c, 1.0);
}`;

export const paintMat = ({ color = '#ffffff', map = null, shade = [0.76, 0.68, 0.76], bright = 0.04, rim = 0.14, sheen = 0.30, paint = 1, light = [-0.55, 0.62, 0.55], side = THREE.FrontSide }) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side,
    uniforms: {
      uColor: { value: rgb(color) }, uMap: { value: map }, uUseMap: { value: map ? 1 : 0 },
      uShade: { value: new THREE.Vector3(...shade) }, uLight: { value: new THREE.Vector3(...light) },
      uBright: { value: bright }, uRim: { value: rim }, uSheen: { value: sheen }, uPaint: { value: paint }
    }
  });

const inkMat = (color = INK, side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color, side });

export function ik2(root, target, l1, l2, pole) {
  const d = target.clone().sub(root);
  let L = d.length();
  const dir = L > 1e-5 ? d.clone().divideScalar(L) : new THREE.Vector3(0, -1, 0);
  L = Math.min(Math.max(L, Math.abs(l1 - l2) + 0.02), (l1 + l2) * 0.985);
  const tip = root.clone().addScaledVector(dir, L);
  const cosA = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L);
  const m = l1 * cosA, h = l1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-8) perp.set(dir.y, -dir.x, 0.3);
  perp.normalize();
  return { joint: root.clone().addScaledVector(dir, m).addScaledVector(perp, h), tip };
}

function beanProfile(q) {
  const M = DIM;
  if (q < 0.3) { const a = (-Math.PI / 2) * (1 - q / 0.3); return { s: M.sb * (1 + Math.sin(a)), r: M.rmax * Math.pow(Math.cos(a), 0.72) }; }
  if (q < 0.75) { const t = (q - 0.3) / 0.45, e = (1 - Math.cos(Math.PI * t)) / 2; return { s: M.sb + (M.st - M.sb) * t, r: M.rmax + (M.rtop - M.rmax) * e }; }
  const a = ((q - 0.75) / 0.25) * (Math.PI / 2);
  return { s: M.st + (M.spineLen - M.st) * Math.sin(a), r: M.rtop * Math.cos(a) };
}
const QS = [];
for (let i = 0; i <= 8; i++) QS.push((0.3 * i) / 8);
for (let i = 1; i <= 14; i++) QS.push(0.3 + (0.45 * i) / 14);
for (let i = 1; i <= 6; i++) QS.push(0.75 + (0.25 * i) / 6);

function beanGeo(jt, extra, width = 1, toCam = null) {
  const SEG_A = 32, lat = new THREE.Vector3(), rad = new THREE.Vector3();
  const pos = [], nor = [], uv = [], idx = [];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3(), p = new THREE.Vector3();
  QS.forEach((q) => {
    const pf = (t) => { const o = beanProfile(t); return { s: o.s, r: o.r * width }; };
    const a0 = pf(Math.max(0, q - 1e-3)), a1 = pf(Math.min(1, q + 1e-3)), a = pf(q);
    let ds = a1.s - a0.s, dr = a1.r - a0.r; const l = Math.hypot(ds, dr) || 1; ds /= l; dr /= l;
    const nr = ds, nt = -dr;
    const { p: c, tan } = jt.spine(a.s / DIM.spineLen);
    e1.copy(jt.front).addScaledVector(tan, -jt.front.dot(tan)).normalize();
    e2.crossVectors(tan, e1);
    if (toCam) lat.crossVectors(tan, toCam).normalize();
    const bottom = q < 0.3 ? Math.pow(1 - q / 0.3, 1.5) : 0;
    for (let j = 0; j <= SEG_A; j++) {
      const ang = (j / SEG_A - 0.5) * Math.PI * 2, co = Math.cos(ang), si = Math.sin(ang);
      n.set(0, 0, 0).addScaledVector(e1, co * nr).addScaledVector(e2, si * nr).addScaledVector(tan, nt);
      const side = toCam ? rad.set(0, 0, 0).addScaledVector(e1, co).addScaledVector(e2, si).dot(lat) : 0;
      const thick = toCam ? (1 + 0.48 * side) * (1 - bottom) + 1.62 * bottom : 1;
      p.copy(c).addScaledVector(e1, co * a.r).addScaledVector(e2, si * a.r).addScaledVector(n, extra * thick);
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(j / SEG_A, a.s / DIM.spineLen);
    }
  });
  const W = SEG_A + 1;
  for (let i = 0; i < QS.length - 1; i++) for (let j = 0; j < SEG_A; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); return g;
}

// Cylinder-wrapped outfit textures (cached per style key!)
const texCache = new Map();
function makeClothesTex(style) {
  const k = JSON.stringify(style); if (texCache.has(k)) return texCache.get(k);
  const W = 512, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  if (style.kind === 'overalls') {
    // Red/cream plaid flannel shirt + wrapped blue denim overalls + brass buttons!
    g.fillStyle = style.shirtCol ?? '#d84b34'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,244,225,0.28)';
    for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 14, H);
    for (let y = 0; y < H; y += 48) g.fillRect(0, y, W, 14);
    // Blue denim lower overalls wrapping 360°!
    g.fillStyle = '#2b589c'; g.fillRect(0, H * 0.44, W, H * 0.56);
    g.fillStyle = INK; g.fillRect(0, H * 0.44, W, 6);
    // Front bib & shoulder straps centered around u = 0.5!
    g.fillStyle = '#2b589c'; g.fillRect(W * 0.5 - 64, H * 0.24, 128, H * 0.24);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(W * 0.5 - 64, H * 0.24, 128, H * 0.24);
    for (const dx of [-52, 52]) {
      g.fillStyle = '#2b589c'; g.fillRect(W * 0.5 + dx - 14, 0, 28, H * 0.28);
      g.fillStyle = '#f2c544'; g.beginPath(); g.arc(W * 0.5 + dx, H * 0.28, 12, 0, 7); g.fill(); g.stroke();
    }
    // Pocket stitch
    g.strokeStyle = '#f2c544'; g.lineWidth = 3; g.setLineDash([7, 6]); g.strokeRect(W * 0.5 - 30, H * 0.30, 60, 42); g.setLineDash([]);
  } else if (style.kind === 'coat') {
    g.fillStyle = style.coatCol; g.fillRect(0, 0, W, H);
    g.fillStyle = style.sashCol; g.fillRect(0, H * 0.62, W, H * 0.14);
    g.fillStyle = INK; g.fillRect(0, H * 0.62, W, 5); g.fillRect(0, H * 0.76, W, 5);
    g.fillStyle = '#fdf6ee';
    g.beginPath(); g.moveTo(W * 0.5 - 32, 0); g.lineTo(W * 0.5 + 32, 0); g.lineTo(W * 0.5 + 22, H * 0.62); g.lineTo(W * 0.5 - 22, H * 0.62); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    for (const row of [0.16, 0.30, 0.44]) for (const dx of [-52, 52]) {
      g.fillStyle = '#f2c544'; g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.arc(W * 0.5 + dx, H * row, 12, 0, 7); g.fill(); g.stroke();
    }
  } else if (style.kind === 'hoodie') {
    g.fillStyle = style.col ?? '#2c746a'; g.fillRect(0, 0, W, H);
    // Kangaroo pocket + drawstrings + subtle collar shadow!
    g.fillStyle = style.pocketCol ?? 'rgba(0,0,0,0.16)';
    g.beginPath(); g.roundRect(W * 0.5 - 82, H * 0.56, 164, 118, 20); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.strokeStyle = style.cordCol ?? '#f8f2e4'; g.lineWidth = 8;
    for (const dx of [-24, 24]) { g.beginPath(); g.moveTo(W * 0.5 + dx, 0); g.lineTo(W * 0.5 + dx, 145); g.stroke(); }
  } else if (style.kind === 'suit') {
    g.fillStyle = style.suitCol ?? '#2b3446'; g.fillRect(0, 0, W, H);
    // White shirt V + crisp tie + lapels!
    g.fillStyle = '#faf6ee';
    g.beginPath(); g.moveTo(W * 0.5 - 48, 0); g.lineTo(W * 0.5 + 48, 0); g.lineTo(W * 0.5, H * 0.42); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = style.tieCol ?? '#c83428';
    g.beginPath(); g.moveTo(W * 0.5 - 12, 16); g.lineTo(W * 0.5 + 12, 16); g.lineTo(W * 0.5 + 22, H * 0.46); g.lineTo(W * 0.5, H * 0.54); g.lineTo(W * 0.5 - 22, H * 0.46); g.closePath(); g.fill(); g.stroke();
  } else if (style.kind === 'apron') {
    g.fillStyle = style.shirtCol ?? '#d85838'; g.fillRect(0, 0, W, H);
    g.fillStyle = style.apronCol ?? '#faf4e6';
    g.fillRect(W * 0.5 - 88, H * 0.22, 176, H * 0.78);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(W * 0.5 - 88, H * 0.22, 176, H * 0.78);
    g.fillStyle = style.apronCol ?? '#faf4e6'; g.fillRect(0, H * 0.52, W, 24);
    g.strokeRect(0, H * 0.52, W, 24);
  } else if (style.kind === 'vest') {
    g.fillStyle = style.shirtCol ?? '#f2e8d4'; g.fillRect(0, 0, W, H);
    g.fillStyle = style.vestCol ?? '#5e3c2c';
    g.beginPath(); g.moveTo(0, H * 0.14); g.lineTo(W * 0.5 - 32, 0); g.lineTo(W * 0.5, H * 0.28); g.lineTo(W * 0.5 + 32, 0); g.lineTo(W, H * 0.14); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    for (const row of [0.40, 0.54, 0.68]) { g.fillStyle = '#e8ba42'; g.beginPath(); g.arc(W * 0.5, H * row, 10, 0, 7); g.fill(); g.stroke(); }
  } else if (style.kind === 'tunic') {
    g.fillStyle = style.col ?? '#526842'; g.fillRect(0, 0, W, H);
    g.fillStyle = style.beltCol ?? '#6e4526'; g.fillRect(0, H * 0.58, W, 42);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, H * 0.58, W, 42);
    g.fillStyle = '#e8ba42'; g.fillRect(W * 0.5 - 22, H * 0.58 - 6, 44, 54); g.strokeRect(W * 0.5 - 22, H * 0.58 - 6, 44, 54);
  } else if (style.kind === 'scarf_sweater') {
    g.fillStyle = style.col ?? '#8c4e38'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 6;
    for (let x = 0; x < W; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    // Draped knit scarf around top collar!
    g.fillStyle = style.scarfCol ?? '#e8b638'; g.fillRect(0, 0, W, 72);
    g.fillRect(W * 0.5 + 16, 48, 48, 175);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(W * 0.5 + 16, 48, 48, 175);
  } else {
    const n = 10, sh = H / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 === 0 ? style.stripeA : style.stripeB; g.fillRect(0, i * sh, W, sh + 1); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  texCache.set(k, t); return t;
}

// 3D lathed painted hats (straw, bowler, tricorn) w/ separate ink shell!
function latheProfile(profile, seg, mod) {
  const pos = [], uv = [], idx = [], n = profile.length, W = seg + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) {
    const phi = (j / seg) * Math.PI * 2 - Math.PI; let [r, y] = profile[i];
    if (mod) [r, y] = mod(r, y, phi);
    pos.push(r * Math.sin(phi), y, r * Math.cos(phi)); uv.push(j / seg, 1 - i / (n - 1));
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const inflate = (p, T) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
  let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  return [Math.max(0, q[0] - ty * T), q[1] + tx * T];
});
const STRAW = [[0, 0.4], [0.14, 0.395], [0.27, 0.365], [0.36, 0.3], [0.415, 0.2], [0.43, 0.08], [0.44, 0.045], [0.52, 0.03], [0.66, 0.022], [0.78, 0.034], [0.83, 0.03], [0.8, 0.005], [0.66, -0.008], [0.44, 0.0], [0, 0.0]];
const BOWLER = [[0, 0.44], [0.18, 0.43], [0.32, 0.38], [0.41, 0.28], [0.44, 0.14], [0.44, 0.04], [0.60, 0.02], [0.68, 0.05], [0.70, 0.03], [0.64, -0.01], [0.44, -0.01], [0, -0.01]];
const BEANIE = [[0, 0.42], [0.22, 0.40], [0.38, 0.32], [0.47, 0.18], [0.50, 0.04], [0.48, -0.02], [0, -0.02]];

const TOPHAT = [[0, 0.72], [0.32, 0.72], [0.38, 0.70], [0.40, 0.08], [0.44, 0.04], [0.64, 0.02], [0.68, 0.05], [0.64, -0.01], [0.44, -0.01], [0, -0.01]];
const CHEF   = [[0, 0.68], [0.30, 0.68], [0.54, 0.52], [0.52, 0.30], [0.42, 0.20], [0.42, 0.02], [0, 0.02]];

export function make3DHat(o, light) {
  const g = new THREE.Group(), inner = inkMat(INK, THREE.BackSide), ink = inkMat(INK);
  if (o.t === 'tophat') {
    g.add(new THREE.Mesh(latheProfile(TOPHAT, 44), paintMat({ color: o.color ?? '#1e1b26', shade: [0.65, 0.62, 0.78], sheen: 0.55, light, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(latheProfile(inflate(TOPHAT, 0.038), 44), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.42, 0.11, 36, 1, true), paintMat({ color: o.band ?? '#c83428', light, side: THREE.DoubleSide }));
    band.position.y = 0.12; g.add(band); g.position.y = 0.22; g.rotation.x = -0.06;
  } else if (o.t === 'chef') {
    g.add(new THREE.Mesh(latheProfile(CHEF, 40), paintMat({ color: '#fbf8f2', shade: [0.85, 0.85, 0.92], sheen: 0.18, light, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(latheProfile(inflate(CHEF, 0.038), 40), inner));
    g.position.y = 0.20; g.rotation.x = -0.08;
  } else if (o.t === 'cap') {
    const cr = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.43), paintMat({ color: o.color ?? '#2864a8', light }));
    cr.position.y = 0.21; g.add(cr);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.46, 0.05, 24, 1, false, -0.9, 1.8), paintMat({ color: o.band ?? o.color ?? '#2864a8', light }));
    vis.position.set(0, 0.24, 0.18); g.add(vis);
    const bk = new THREE.Mesh(new THREE.SphereGeometry(0.49, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.43), inner); bk.position.y = 0.21; g.add(bk);
    g.rotation.x = -0.14;
  } else if (o.t === 'bun') {
    const hc = new THREE.Mesh(new THREE.SphereGeometry(0.45, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), paintMat({ color: o.color ?? '#422c20', light }));
    hc.position.y = 0.20; hc.rotation.x = -0.18; g.add(hc);
    const bn = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), paintMat({ color: o.color ?? '#422c20', light }));
    bn.position.set(0, 0.56, -0.24); g.add(bn);
    const clip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 16), paintMat({ color: o.band ?? '#e8ba42', light }));
    clip.position.set(0, 0.48, -0.20); clip.rotation.x = Math.PI * 0.35; g.add(clip);
  } else if (o.t === 'pompadour') {
    const hc = new THREE.Mesh(new THREE.SphereGeometry(0.45, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), paintMat({ color: o.color ?? '#2c221c', light }));
    hc.position.y = 0.20; hc.rotation.x = -0.18; g.add(hc);
    const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 8, 14), paintMat({ color: o.color ?? '#2c221c', light }));
    wave.rotation.z = Math.PI / 2; wave.position.set(0, 0.49, 0.22); g.add(wave);
  } else if (o.t === 'straw') {
    g.add(new THREE.Mesh(latheProfile(STRAW, 48), paintMat({ color: o.color, shade: [0.8, 0.62, 0.5], sheen: 0.42, light, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(latheProfile(inflate(STRAW, 0.04), 48), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.428, 0.445, 0.11, 40, 1, true), paintMat({ color: o.band, light, side: THREE.DoubleSide }));
    band.position.y = 0.13; g.add(band);
    for (const [yy, rr] of [[0.185, 0.426], [0.075, 0.448]]) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.012, 6, 48).rotateX(Math.PI / 2), ink); t.position.y = yy; g.add(t);
    }
    g.position.y = 0.22; g.rotation.x = -0.10;
  } else if (o.t === 'bowler') {
    g.add(new THREE.Mesh(latheProfile(BOWLER, 48), paintMat({ color: o.color, shade: [0.68, 0.64, 0.78], sheen: 0.46, light, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(latheProfile(inflate(BOWLER, 0.04), 48), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.442, 0.448, 0.09, 40, 1, true), paintMat({ color: o.band ?? '#c83426', light, side: THREE.DoubleSide }));
    band.position.y = 0.09; g.add(band);
    g.position.y = 0.21; g.rotation.x = -0.08;
  } else {
    g.add(new THREE.Mesh(latheProfile(BEANIE, 40), paintMat({ color: o.color, shade: [0.72, 0.64, 0.76], sheen: 0.28, light, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(latheProfile(inflate(BEANIE, 0.04), 40), inner));
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), paintMat({ color: o.band ?? '#f6eedc', light }));
    pom.position.y = 0.44; g.add(pom);
    g.position.y = 0.19; g.rotation.x = -0.12;
  }
  return g;
}

function makeFaceTex(face) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'); c.clearRect(0, 0, S, S);
  c.translate(S / 2, S / 2); c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = 'round';
  const lx = (face.look || 0) * 16, kind = face.eyes || 'moon';
  if (kind === 'shock' || kind === 'O') {
    for (const ex of [-28, 28]) {
      c.fillStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(ex + lx, -6, 20, 0, 7); c.fill(); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(ex + lx, -6, 7, 0, 7); c.fill();
    }
    if (kind === 'shock') { c.lineWidth = 9; c.beginPath(); c.moveTo(-46 + lx, -36); c.lineTo(-14 + lx, -32); c.moveTo(14 + lx, -32); c.lineTo(46 + lx, -36); c.stroke(); }
  } else if (kind === 'laugh' || kind === 'happy') {
    c.lineWidth = 9;
    for (const ex of [-28, 28]) { c.beginPath(); c.moveTo(ex - 16 + lx, 2); c.quadraticCurveTo(ex + lx, -22, ex + 16 + lx, 2); c.stroke(); }
  } else if (kind === 'smug') {
    for (const ex of [-28, 28]) { c.beginPath(); c.ellipse(ex + lx, -4, 15, 9, 0, 0, Math.PI, false); c.fill(); }
    c.lineWidth = 9; c.beginPath(); c.moveTo(-46 + lx, -24); c.lineTo(-14 + lx, -20); c.moveTo(14 + lx, -32); c.lineTo(46 + lx, -24); c.stroke();
  } else if (kind === 'strain') {
    c.lineWidth = 9;
    c.beginPath(); c.moveTo(-42 + lx, -18); c.lineTo(-18 + lx, -6); c.lineTo(-42 + lx, 6); c.stroke();
    c.beginPath(); c.moveTo(42 + lx, -18); c.lineTo(18 + lx, -6); c.lineTo(42 + lx, 6); c.stroke();
  } else if (kind === 'angry') {
    for (const ex of [-28, 28]) { c.fillStyle = INK; c.beginPath(); c.arc(ex + lx, 0, 11, 0, 7); c.fill(); }
    c.lineWidth = 11;
    c.beginPath(); c.moveTo(-48 + lx, -32); c.lineTo(-12 + lx, -14); c.moveTo(48 + lx, -32); c.lineTo(12 + lx, -14); c.stroke();
  } else if (kind === 'wink') {
    c.fillStyle = INK; c.beginPath(); c.ellipse(-28 + lx, -2, 13, 11, 0, 0, Math.PI, false); c.fill();
    c.lineWidth = 9; c.beginPath(); c.moveTo(14 + lx, -2); c.quadraticCurveTo(28 + lx, -18, 42 + lx, -2); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(-44 + lx, -26); c.lineTo(-14 + lx, -22); c.stroke();
  } else if (kind === 'blink') {
    c.lineWidth = 9; for (const ex of [-28, 28]) { c.beginPath(); c.moveTo(ex - 16 + lx, 0); c.quadraticCurveTo(ex + lx, 10, ex + 16 + lx, 0); c.stroke(); }
  } else if (kind === 'ring') {
    for (const ex of [-28, 28]) {
      c.fillStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(ex + lx, -4, 18, 0, 7); c.fill(); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(ex + lx, -4, 4.5, 0, 7); c.fill();
    }
    c.lineWidth = 9; c.beginPath(); c.moveTo(-46 + lx, -32); c.lineTo(-14 + lx, -18); c.moveTo(46 + lx, -32); c.lineTo(14 + lx, -18); c.stroke();
  } else if (kind === 'effort') {
    c.lineWidth = 9;
    for (const ex of [-28, 28]) { c.beginPath(); c.moveTo(ex - 15 + lx, 4); c.quadraticCurveTo(ex + lx, -18, ex + 15 + lx, 4); c.stroke(); }
  } else if (kind === 'deadpan') {
    c.lineWidth = 9; for (const ex of [-28, 28]) { c.beginPath(); c.moveTo(ex - 14 + lx, -4); c.lineTo(ex + 14 + lx, -4); c.stroke(); }
  } else {
    for (const ex of [-28, 28]) { c.beginPath(); c.ellipse(ex + lx, -2, 14, 12, 0, 0, Math.PI, false); c.fill(); }
  }
  c.lineWidth = 8;
  const mouth = face.mouth || 'smile';
  if (mouth === 'smile') { c.beginPath(); c.arc(lx, 24, 22, 0.25, Math.PI - 0.25); c.stroke(); }
  else if (mouth === 'grit') {
    c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 6;
    c.beginPath(); c.roundRect(lx - 26, 20, 52, 24, 7); c.fill(); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(lx - 24, 32); c.lineTo(lx + 24, 32);
    for (const tx of [-12, 0, 12]) { c.moveTo(lx + tx, 20); c.lineTo(lx + tx, 44); }
    c.stroke();
  }
  else if (mouth === 'laugh' || mouth === 'open' || mouth === 'o' || mouth === 'yell') { c.fillStyle = '#5C2027'; c.beginPath(); c.ellipse(lx, 34, mouth === 'yell' || mouth === 'laugh' || mouth === 'open' ? 26 : 18, mouth === 'laugh' || mouth === 'open' || mouth === 'yell' ? 23 : 17, 0, 0, 7); c.fill(); c.stroke(); }
  else if (mouth === 'sad') { c.beginPath(); c.arc(lx, 48, 22, Math.PI + 0.35, -0.35); c.stroke(); }
  else if (mouth === 'line') { c.beginPath(); c.moveTo(-18 + lx, 30); c.lineTo(18 + lx, 30); c.stroke(); }
  else { c.beginPath(); c.moveTo(-18 + lx, 30); c.quadraticCurveTo(0 + lx, 36, 20 + lx, 22); c.stroke(); }
  if (face.glasses) {
    c.strokeStyle = INK; c.lineWidth = 7; c.fillStyle = 'rgba(220,240,255,0.28)';
    for (const ex of [-28, 28]) { c.beginPath(); c.arc(ex + lx, -4, 24, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-4 + lx, -4); c.lineTo(4 + lx, -4); c.stroke();
  }
  if (face.mustache) {
    c.fillStyle = face.mustacheColor ?? '#54321e'; c.strokeStyle = INK; c.lineWidth = 4;
    c.beginPath(); c.moveTo(lx, 6); c.bezierCurveTo(-18 + lx, -2, -44 + lx, 10, -42 + lx, 22);
    c.bezierCurveTo(-24 + lx, 22, -8 + lx, 14, lx, 16);
    c.bezierCurveTo(8 + lx, 14, 24 + lx, 22, 42 + lx, 22);
    c.bezierCurveTo(44 + lx, 10, 18 + lx, -2, lx, 6); c.closePath(); c.fill(); c.stroke();
  }
  if (face.sweat) {
    c.fillStyle = '#5ac8ff'; c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.moveTo(74, -28); c.quadraticCurveTo(92, 0, 74, 16); c.quadraticCurveTo(56, 0, 74, -28); c.fill(); c.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

let blobTex = null;
const getBlobTex = () => {
  if (blobTex) return blobTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 58);
  gr.addColorStop(0, 'rgba(28,18,32,0.72)'); gr.addColorStop(1, 'rgba(28,18,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  blobTex = new THREE.CanvasTexture(cv); return blobTex;
};

export function buildIKBean(style, pose, camPos, lightDir, scaleD = 0.56) {
  const root = new THREE.Group(); root.scale.setScalar(scaleD);
  root.userData.noInk = true;

  const toCam = new THREE.Vector3(...camPos).sub(new THREE.Vector3(...pose.hips).multiplyScalar(scaleD)).normalize();
  const P0 = new THREE.Vector3(...pose.hips);
  const [ax, az] = pose.lean ?? [0, 0];
  const dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
  const P2 = P0.clone().addScaledVector(dir, DIM.spineLen);
  const P1 = P0.clone().addScaledVector(dir, DIM.spineLen * 0.5).add(new THREE.Vector3(...(pose.bend ?? [0, 0]), 0));
  const spine = (t) => {
    const u = 1 - t;
    return {
      p: P0.clone().multiplyScalar(u * u).addScaledVector(P1, 2 * u * t).addScaledVector(P2, t * t),
      tan: P1.clone().sub(P0).multiplyScalar(2 * u).addScaledVector(P2.clone().sub(P1), 2 * t).normalize()
    };
  };
  const turn = pose.turn ?? 0;
  const front = new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn));
  const right = new THREE.Vector3(-Math.cos(turn), 0, Math.sin(turn));
  const chin = spine(DIM.chin / DIM.spineLen).p;
  const head = chin.clone().add(new THREE.Vector3(0, 0.455, 0));
  const shoulderP = spine(DIM.shoulderS / DIM.spineLen).p, hipP = spine(DIM.hipS / DIM.spineLen).p;
  const shoulderR = shoulderP.clone().addScaledVector(right, DIM.shoulderX);
  const shoulderL = shoulderP.clone().addScaledVector(right, -DIM.shoulderX);
  const hipR = hipP.clone().addScaledVector(right, DIM.hipX);
  const hipL = hipP.clone().addScaledVector(right, -DIM.hipX);

  // Anti-X-Leg ("polio") guard: prevent footR/footL from crossing past hip center along character's OWN right axis!
  const fixFootLane = (fp, hipP, signRight) => {
    if (pose.allowCross) return fp;
    const v = new THREE.Vector3(...fp);
    const lat = v.clone().sub(hipP).dot(right);
    if (lat * signRight < 0.04) {
      v.addScaledVector(right, signRight * 0.14 - lat);
    }
    return [v.x, v.y, v.z];
  };
  const fR0 = pose.floorY !== undefined ? [pose.footR.p[0], Math.max(pose.footR.p[1], pose.floorY), pose.footR.p[2]] : pose.footR.p;
  const fL0 = pose.floorY !== undefined ? [pose.footL.p[0], Math.max(pose.footL.p[1], pose.floorY), pose.footL.p[2]] : pose.footL.p;
  const fR = { ...pose.footR, p: fixFootLane(fR0, hipP, +1) };
  const fL = { ...pose.footL, p: fixFootLane(fL0, hipP, -1) };
  const down = new THREE.Vector3(0, -0.4, 0);
  const aR = ik2(shoulderR, new THREE.Vector3(...pose.handR), DIM.upperArm, DIM.forearm, front.clone().multiplyScalar(-0.45).addScaledVector(right, 0.85).add(down));
  const aL = ik2(shoulderL, new THREE.Vector3(...pose.handL), DIM.upperArm, DIM.forearm, front.clone().multiplyScalar(-0.45).addScaledVector(right, -0.85).add(down));
  const lR = ik2(hipR, new THREE.Vector3(...fR.p), DIM.thigh, DIM.shin, front.clone().addScaledVector(right, 0.25));
  const lL = ik2(hipL, new THREE.Vector3(...fL.p), DIM.thigh, DIM.shin, front.clone().addScaledVector(right, -0.25));

  const jt = { spine, front, right, chin, head, shoulderR, shoulderL, elbowR: aR.joint, elbowL: aL.joint, handR: aR.tip, handL: aL.tip, hipR, hipL, kneeR: lR.joint, kneeL: lL.joint, ankleR: lR.tip, ankleL: lL.tip };

  // 1. 3D swept bean torso
  const clothTex = makeClothesTex(style);
  root.add(new THREE.Mesh(beanGeo(jt, 0, style.width ?? 1, null), paintMat({ map: clothTex, shade: [0.76, 0.72, 0.84], rim: 0.14, sheen: 0.22, paint: 1, light: lightDir })));
  root.add(new THREE.Mesh(beanGeo(jt, DIM.inkTorso, style.width ?? 1, toCam), inkMat(INK, THREE.BackSide)));

  // 2. Hand-drawn slightly imperfect Rick-style pillow/bean head (seeded organic wobble — NOT a perfect circle or oval!)
  const headG = new THREE.Group(); headG.position.copy(head);
  if (pose.headScale && pose.headScale !== 1) headG.scale.setScalar(pose.headScale);
  const hs = style.headShape ?? 'bean';
  const [hw, hh, hd] = hs === 'square' ? [1.20, 0.85, 0.72] : hs === 'big' ? [1.24, 0.94, 0.78] : [1.14, 0.86, 0.72];
  const hSeed = style.headSeed ?? ((style.kind || 'bean').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) * 0.17 + (style.width ?? 1) * 2.3);
  const hGeo = new THREE.SphereGeometry(DIM.headR, 32, 24);
  {
    const pa = hGeo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      const ang = Math.atan2(y, x);
      const ny = y / DIM.headR;
      // Subtle organic pencil wobble (low-order smooth harmonics -> zero spiky pinches!)
      const wob = 1.0
        + 0.036 * Math.sin(ang * 2 + hSeed)
        + 0.026 * Math.cos(ang * 3 - hSeed * 1.3)
        + 0.016 * Math.sin(ang * 4 + hSeed * 0.8);
      // Slight jaw/chin flatten & gentle cheek asymmetry matching hand-drawn Rick heads
      const chinFlat = ny < -0.35 ? 1.0 - 0.08 * ((-ny - 0.35) / 0.65) : 1.0;
      const cheekBias = 1.0 + 0.03 * Math.sin(hSeed) * Math.max(0, 1.0 - Math.abs(ny));
      x *= wob * cheekBias;
      y *= wob * chinFlat;
      pa.setXYZ(i, x, y, z);
    }
    hGeo.computeVertexNormals();
  }
  hGeo.scale(hw, hh, hd);
  headG.add(new THREE.Mesh(hGeo, paintMat({ color: pose.faceColor ?? '#FDF8F5', shade: pose.faceColor ? [0.76, 0.68, 0.80] : [0.85, 0.83, 0.92], bright: 0.02, rim: 0.05, sheen: 0, paint: 1, light: lightDir })));
  headG.add(new THREE.Mesh(hGeo.clone().scale(1.09, 1.11, 1.10), inkMat(INK, THREE.BackSide)));
  const toCamXZ = new THREE.Vector2(toCam.x, toCam.z).normalize();
  const frontXZ = new THREE.Vector2(front.x, front.z).normalize();
  const isBackView = pose.backView === true || (!pose.keepFace && frontXZ.dot(toCamXZ) < -0.35);
  if (!isBackView) {
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.78), new THREE.MeshBasicMaterial({ map: makeFaceTex(pose.face), transparent: true, depthWrite: false }));
    facePlane.position.set(0, 0, DIM.headR * hd + 0.02);
    const fHolder = new THREE.Group(); fHolder.lookAt(new THREE.Vector3(...camPos).divideScalar(scaleD).sub(head));
    fHolder.add(facePlane); headG.add(fHolder);
  }
  if (style.hat && style.hat.t !== 'none') {
    const hat = make3DHat(style.hat, lightDir);
    hat.scale.set(hw * 0.97, hh * 1.06, hd * 1.08);
    hat.position.y -= 0.03;
    hat.rotation.y = (!isBackView && Math.abs(turn) > Math.PI * 0.6) ? 0 : turn * 0.45;
    headG.add(hat);
  }
  root.add(headG);

  // 3. Curved ink stick limbs + dark ball hands + hooked feet!
  const ink = inkMat(INK), handM = new THREE.MeshBasicMaterial({ color: HAND_INK });
  const drawLimb = (p0, p1, p2) => root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, p1, p2), 14, DIM.stroke, 7, false), ink));
  drawLimb(shoulderR, aR.joint, aR.tip); drawLimb(shoulderL, aL.joint, aL.tip);
  drawLimb(hipR, lR.joint, lR.tip); drawLimb(hipL, lL.joint, lL.tip);
  for (const hPos of [aR.tip, aL.tip]) { const b = new THREE.Mesh(new THREE.SphereGeometry(DIM.hand, 12, 10), handM); b.position.copy(hPos); root.add(b); }
  for (const [ank, ft] of [[lR.tip, pose.footR], [lL.tip, pose.footL]]) {
    const toe = ank.clone().add(new THREE.Vector3(Math.sin(ft.heading) * DIM.foot, 0, Math.cos(ft.heading) * DIM.foot));
    drawLimb(ank, ank.clone().lerp(toe, 0.5), toe);
  }

  // 4. Tight dual-foot contact shadow blobs + subtle body blob (NO wide washed purple halo!)
  const bMat = new THREE.MeshBasicMaterial({ map: getBlobTex(), transparent: true, opacity: 0.65, depthWrite: false });
  for (const [ank, ft] of [[lR.tip, pose.footR], [lL.tip, pose.footL]]) {
    const fb = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), bMat);
    fb.rotation.x = -Math.PI / 2;
    fb.position.set(ank.x + Math.sin(ft.heading) * 0.08, 0.014, ank.z + Math.cos(ft.heading) * 0.08);
    root.add(fb);
  }

  const worldHandR = aR.tip.clone().multiplyScalar(scaleD);
  const worldHandL = aL.tip.clone().multiplyScalar(scaleD);
  const worldFootR = lR.tip.clone().multiplyScalar(scaleD);
  const worldFootL = lL.tip.clone().multiplyScalar(scaleD);

  // Skill-standard 0-px prop holding helper attached straight to EXACT IK hand coordinate!
  const attachProp = (mesh, side = 'R', localOffset = [0, 0, 0]) => {
    const hp = side === 'R' ? worldHandR : worldHandL;
    mesh.position.set(hp.x + localOffset[0], hp.y + localOffset[1], hp.z + localOffset[2]);
    return hp;
  };

  if (pose.roll) {
    // Rotate around the character's OWN feet center (world hips X/Z, foot Y) — NEVER world origin (0,0,0)!
    const pivot = new THREE.Group();
    pivot.position.set(pose.hips[0] * scaleD, Math.min(fR.p[1], fL.p[1]) * scaleD, pose.hips[2] * scaleD);
    root.position.sub(pivot.position);
    pivot.add(root);
    pivot.rotation.z = pose.roll;
    return { root: pivot, joints: jt, worldHandR, worldHandL, worldFootR, worldFootL, attachProp, isBackView };
  }
  return { root, joints: jt, worldHandR, worldHandL, worldFootR, worldFootL, attachProp, isBackView };
}

// Rick-style snap-and-hold easing: fast 3–6 f snap (default 0.14 s ≈ 4 f @ 30 fps) into a rock-solid hold!
export function snapHold(t, t0, snapSec = 0.14, from = 0, to = 1) {
  if (t <= t0) return from;
  if (t >= t0 + snapSec) return to;
  const k = (t - t0) / Math.max(1e-4, snapSec);
  const e = 1 - Math.pow(1 - k, 3);
  return from + (to - from) * e;
}

// Zero-Moonwalk checker: flags any moving actor whose facing direction opposes travel direction (dot < 0.05)
// OR who walks away from the camera (-Z) while showing a front face!
export function checkNoMoonwalk(name, p0, p1, turn = 0, camPos = [0, 2, 10], allowBack = false) {
  const vx = p1[0] - p0[0], vz = p1[2] - p0[2];
  const vLen = Math.hypot(vx, vz);
  if (vLen < 0.08) return { ok: true, name, reason: 'stationary' };
  const vnx = vx / vLen, vnz = vz / vLen;
  const fnx = Math.sin(turn), fnz = Math.cos(turn);
  const velDot = vnx * fnx + vnz * fnz;
  const cx = camPos[0] - p0[0], cz = camPos[2] - p0[2];
  const cLen = Math.hypot(cx, cz) || 1;
  const facingCam = fnx * (cx / cLen) + fnz * (cz / cLen);
  const movingAway = vnx * (cx / cLen) + vnz * (cz / cLen) < -0.35;
  if (velDot < 0.05) {
    return { ok: false, name, velDot: +velDot.toFixed(2), reason: `MOONWALK: ${name} faces (${fnx.toFixed(2)},${fnz.toFixed(2)}) while traveling (${vnx.toFixed(2)},${vnz.toFixed(2)})` };
  }
  if (movingAway && facingCam > 0.35 && !allowBack) {
    return { ok: false, name, velDot: +velDot.toFixed(2), reason: `BACKWARD-TO-CAM: ${name} moves away from lens while facing camera — set turn=Math.PI, move camera, or cut!` };
  }
  return { ok: true, name, velDot: +velDot.toFixed(2), backView: facingCam < -0.35 };
}

// Match a seated/standing rider card to a moving coaster, boat, or cart slope!
export function attachVehiclePitch(obj, pitch = 0, roll = 0) {
  obj.rotation.x = pitch;
  obj.rotation.z = roll;
  return obj;
}

// Canonical turn-aware 3-direction walk generator (ZERO X-crossed "polio" legs!)
// mode: 'front' (straight toward camera), 'side' (left/right profile), 'back' (away into -Z, auto backView!)
export function walkPose3D(mode = 'front', t = 0, turn = 0, opts = {}) {
  const freq = opts.freq ?? 10.5, phase = opts.phase ?? 0;
  const w = Math.sin(t * freq + phase), w2 = Math.cos(t * freq + phase);
  const fx = Math.sin(turn), fz = Math.cos(turn);
  const rx = -Math.cos(turn), rz = Math.sin(turn);
  const latFoot = mode === 'side' ? 0.14 : 0.21;
  const stride  = mode === 'side' ? (opts.stride ?? 0.22) : (opts.stride ?? 0.18);
  const lift    = mode === 'side' ? 0.08 : 0.11;
  const swing   = mode === 'side' ? 0.24 : 0.16;
  const armOut  = 0.42;
  return {
    turn,
    hipY: 0.94 + Math.abs(w2) * 0.03,
    fRx: rx * latFoot + fx * ( w * stride),
    fRy: Math.max(0,  w * lift),
    fRz: rz * latFoot + fz * ( w * stride),
    fLx: -rx * latFoot + fx * (-w * stride),
    fLy: Math.max(0, -w * lift),
    fLz: -rz * latFoot + fz * (-w * stride),
    hRx: rx * armOut + fx * (-w * swing + 0.12),
    hRy: 1.18 + Math.max(0, -w * 0.10),
    hRz: rz * armOut + fz * (-w * swing + 0.12),
    hLx: -rx * armOut + fx * ( w * swing + 0.12),
    hLy: 1.18 + Math.max(0,  w * 0.10),
    hLz: -rz * armOut + fz * ( w * swing + 0.12),
    lean: mode === 'side' ? [0.06, 0] : [0.04, w * 0.02],
    backView: mode === 'back' ? true : undefined,
  };
}

// Literal action-verb pose: GULPING (ik_bean head=2.495, mouth=2.34! Can lifted RIGHT TO LIPS, head tipped back!)
export function gulpPose(t = 0, turn = 0, hand = 'R') {
  const rx = -Math.cos(turn), rz = Math.sin(turn);
  const fx = Math.sin(turn), fz = Math.cos(turn);
  const bob = Math.abs(Math.sin(t * 9.0)) * 0.06;
  const sgn = hand === 'R' ? 1 : -1;
  return {
    turn, hipY: 0.95, lean: [-0.14 - bob * 0.35, 0],
    [hand === 'R' ? 'hRx' : 'hLx']: sgn * rx * 0.08 + fx * 0.28,
    [hand === 'R' ? 'hRy' : 'hLy']: 2.34 + bob,
    [hand === 'R' ? 'hRz' : 'hLz']: sgn * rz * 0.08 + fz * 0.28,
    face: { eyes: 'effort', mouth: 'o' },
  };
}

// Literal action-verb pose: SNAPPING PHOTO (ik_bean eyes=2.50! Phone/camera raised RIGHT TO EYE HEIGHT!)
export function photoPose(turn = 0, hand = 'R') {
  const rx = -Math.cos(turn), rz = Math.sin(turn);
  const fx = Math.sin(turn), fz = Math.cos(turn);
  const sgn = hand === 'R' ? 1 : -1;
  return {
    turn, hipY: 0.95, lean: [0.04, 0],
    [hand === 'R' ? 'hRx' : 'hLx']: sgn * rx * 0.14 + fx * 0.40,
    [hand === 'R' ? 'hRy' : 'hLy']: 2.48,
    [hand === 'R' ? 'hRz' : 'hLz']: sgn * rz * 0.14 + fz * 0.40,
    face: { eyes: 'wink', mouth: 'smile' },
  };
}

// Solid-obstacle XZ collision checker (cars, walls, counters, machines — ZERO clipping through cars!)
export function assertClearOfBoxes(name, posXZ, charRadius = 0.35, boxes = []) {
  const [px, pz] = posXZ;
  for (const b of boxes) {
    const pad = charRadius + (b.pad ?? 0.30);
    if (px > b.minX - pad && px < b.maxX + pad && pz > b.minZ - pad && pz < b.maxZ + pad) {
      return { ok: false, name, hit: b.name, reason: `PENETRATING ${b.name}: (${px.toFixed(2)}, ${pz.toFixed(2)}) inside [${b.minX}..${b.maxX}]x[${b.minZ}..${b.maxZ}]` };
    }
  }
  return { ok: true, name };
}
