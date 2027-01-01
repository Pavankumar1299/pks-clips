// light_fit.js — Texel-snapped directional sun shadow fitter (WinkLore/cartoon-shorts-kit light.ts)
import * as THREE from 'three';

export function mountFitLight(scene, gl, o = {}) {
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const sunDir = new THREE.Vector3(...(o.sun ?? [-0.55, 0.62, 0.55])).normalize();
  const N = o.map ?? 2048;
  const sun = new THREE.DirectionalLight(new THREE.Color(o.warm ?? '#ffe0b2'), o.strength ?? 2.8);
  sun.castShadow = true; sun.shadow.mapSize.set(N, N);
  sun.shadow.radius = o.soft ?? 1.6; sun.shadow.blurSamples = 8;
  sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const sky = new THREE.HemisphereLight(new THREE.Color(o.skyCol ?? '#8fb8ff'), new THREE.Color(o.groundCol ?? '#6a5b50'), o.fill ?? 0.52);
  scene.add(sky);

  const ez = sunDir.clone(), ex = new THREE.Vector3(0, 1, 0).cross(ez).normalize(), ey = ez.clone().cross(ex).normalize();
  const tmp = new THREE.Vector3();
  const fit = (cam, far = 24, ceiling = 8) => {
    cam.updateMatrixWorld();
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let i = 0; i <= 4; i++) {
      const d = Math.max(cam.near, 0.2) + (far - 0.2) * (i / 4) ** 1.4;
      tmp.set(sx * t * cam.aspect * d, sy * t * d, -d).applyMatrix4(cam.matrixWorld);
      for (const yy of [THREE.MathUtils.clamp(tmp.y, -0.5, ceiling), 0]) {
        const q = new THREE.Vector3(tmp.x, yy, tmp.z), lx = q.dot(ex), ly = q.dot(ey);
        x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); y0 = Math.min(y0, ly); y1 = Math.max(y1, ly);
      }
    }
    const hx = Math.ceil(((x1 - x0) / 2 + 1.2) * 2) / 2, hy = Math.ceil(((y1 - y0) / 2 + 1.2) * 2) / 2;
    const tx = (2 * hx) / N, ty = (2 * hy) / N;
    const cx = Math.round((x0 + x1) / 2 / tx) * tx, cy = Math.round((y0 + y1) / 2 / ty) * ty;
    const focus = new THREE.Vector3().addScaledVector(ex, cx).addScaledVector(ey, cy);
    sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(sunDir, 60);
    const c = sun.shadow.camera;
    c.left = -hx; c.right = hx; c.top = hy; c.bottom = -hy; c.near = 10; c.far = 120; c.updateProjectionMatrix();
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
  };
  return { sun, sky, sunDir, fit };
}
