// ropes_cloth.js — Shader-twisted catenary ropes (pinned ends!) + stitched billowing cloth (WinkLore port)
import * as THREE from 'three';

export const ropeTime = { value: 0 };

export function ropeMat(color = '#c9a46a', o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.85 });
  const U = { uPitch: { value: o.pitch ?? 0.05 }, uCon: { value: o.contrast ?? 0.38 }, uSway: { value: o.sway ?? 0.04 }, uTC: ropeTime };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec2 vUvC; attribute float aS; uniform float uSway, uTC;\n' +
      sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vUvC = uv;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += vec3(sin(uTC * 1.4 + position.y * 0.4), 0.25 * sin(uTC * 1.0 + position.z), cos(uTC * 1.1 + position.x * 0.3)) * uSway * aS;');
    sh.fragmentShader = 'varying vec2 vUvC; uniform float uPitch, uCon;\n' +
      sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float h = fract(vUvC.x / uPitch + vUvC.y * 3.0);
          float cord = smoothstep(0.0, 0.18, h) * smoothstep(1.0, 0.72, h);
          diffuseColor.rgb *= mix(1.0 - uCon, 1.0, cord); }`);
  };
  m.customProgramCacheKey = () => 'rope2';
  return m;
}

export function makeCatenaryRope(a, b, sag = 0.22, r = 0.022, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    pts.push(A.clone().lerp(B, t).add(new THREE.Vector3(0, -4 * sag * t * (1 - t), 0)));
  }
  const curve = new THREE.CatmullRomCurve3(pts), L = curve.getLength();
  const g = new THREE.TubeGeometry(curve, 28, r, 7, false);
  const uv = g.attributes.uv, aS = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++) { aS[i] = Math.sin(Math.PI * uv.getX(i)); uv.setX(i, uv.getX(i) * L); }
  g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.userData.noInk = true;
  return { mesh: m, curve };
}

export function makeFlagCloth(w = 1.1, h = 0.65, color = '#d63e2e', stripe = '#f7e6c4') {
  const geo = new THREE.PlaneGeometry(w, h, 18, 10);
  geo.translate(w / 2, 0, 0); // pinned right edge at x = 0 (attached to mast/pole!)
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 512, 256);
  g.fillStyle = stripe; g.fillRect(0, 96, 512, 64);
  g.strokeStyle = 'rgba(40,20,10,0.45)'; g.lineWidth = 6; g.strokeRect(4, 4, 504, 248);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.noInk = true;
  const base = geo.attributes.position.array.slice();
  const update = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1], u = bx / w;
      p.setZ(i, Math.sin(t * 5.2 - u * 4.5 + by * 1.4) * 0.11 * u);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh: m, update };
}
