// world_ink.js — Smoothed-normal inverted-hull ink outlines (WinkLore/cartoon-shorts-kit ink.ts)
// Zero split corners on hard-edged boxes; constant clamped pixel width near & far!
import * as THREE from 'three';

export const WORLD_INK = { color: new THREE.Color('#2e1a10') };

const VERT = `attribute vec3 nInk; uniform float uG, uMin, uMax; uniform vec2 uRes;
#include <common>
#include <fog_pars_vertex>
void main(){
  vec4 mvPosition = vec4(position, 1.0); vec3 n = nInk;
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition; n = mat3(instanceMatrix) * n;
  #endif
  mvPosition = modelViewMatrix * mvPosition; n = normalMatrix * n;
  gl_Position = projectionMatrix * mvPosition;
  vec2 d = n.xy; float l = length(d); d = l > 1e-5 ? d / l : vec2(0.0);
  float k = uRes.y / 1920.0;
  float px = clamp(uG * projectionMatrix[1][1] * uRes.y * 0.5 / max(gl_Position.w, 1e-3), uMin * k, uMax * k);
  gl_Position.xy += d * px * 2.0 / uRes * gl_Position.w;
  #include <fog_vertex>
}`;

const FRAG = `uniform vec3 uColor;
#include <common>
#include <fog_pars_fragment>
void main(){
  gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const done = new WeakSet();
export function inkNormals(g) {
  if (done.has(g) || !g.attributes.position) return;
  done.add(g);
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, nn = g.attributes.normal, N = p.count;
  const out = new Float32Array(N * 3), map = new Map();
  for (let i = 0; i < N; i++) {
    const k = `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`;
    let a = map.get(k); if (!a) { a = []; map.set(k, a); } a.push(i);
  }
  for (const ids of map.values()) {
    let x = 0, y = 0, z = 0;
    for (const i of ids) { x += nn.getX(i); y += nn.getY(i); z += nn.getZ(i); }
    const l = Math.hypot(x, y, z) || 1;
    for (const i of ids) { out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l; }
  }
  g.setAttribute('nInk', new THREE.BufferAttribute(out, 3));
}

const res = new THREE.Vector2();
export function inkOutline(root, o = {}) {
  const width = o.width ?? 0.013, min = o.min ?? 1.4, max = o.max ?? 4.8;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uColor: { value: WORLD_INK.color }, uG: { value: width }, uMin: { value: min }, uMax: { value: max }, uRes: { value: res } }
  });
  const list = [], out = [];
  const walk = (ob) => {
    if (ob.userData.noInk || ob.userData.isInk) return;
    if (ob.isMesh && !ob.isSprite) list.push(ob);
    ob.children.forEach(walk);
  };
  walk(root);
  for (const me of list) {
    const mt = Array.isArray(me.material) ? me.material[0] : me.material;
    if (!mt || mt.transparent || mt.isShaderMaterial || mt.isMeshBasicMaterial || mt.side !== THREE.FrontSide || !me.visible) continue;
    inkNormals(me.geometry);
    const c = me.isInstancedMesh
      ? (() => { const q = new THREE.InstancedMesh(me.geometry, mat, me.count); q.instanceMatrix = me.instanceMatrix; q.onBeforeRender = (r) => { q.count = me.count; r.getDrawingBufferSize(res); }; return q; })()
      : new THREE.Mesh(me.geometry, mat);
    if (!me.isInstancedMesh) c.onBeforeRender = (r) => { r.getDrawingBufferSize(res); };
    c.userData.isInk = true; c.castShadow = false; c.receiveShadow = false; c.renderOrder = me.renderOrder;
    me.add(c); out.push(c);
  }
  return out;
}
