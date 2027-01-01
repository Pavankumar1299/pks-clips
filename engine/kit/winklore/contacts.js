// contacts.js — Mathematical Pre-Render Contact & Clearance Checker (WinkLore contacts.ts port)
export const plane = (y0 = 0) => (p) => p[1] - y0;
export const lathe = (base, top, radiusAt) => (p) => {
  const h = p[1] - base[1], rho = Math.hypot(p[0] - base[0], p[2] - base[2]);
  if (h >= 0 && h <= top) { const side = rho - radiusAt(h), cap = Math.max(-h, h - top); return side > 0 ? side : Math.max(side, cap); }
  const y = h < 0 ? 0 : top, edge = radiusAt(y), off = Math.max(0, rho - edge);
  return Math.hypot(off, h < 0 ? h : h - top);
};
export const capsuleAir = (a, b) =>
  a.y1 < b.y0 || b.y1 < a.y0 ? Infinity : Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r;

export function checkContacts(spec) {
  const lines = [], verdicts = [], N = spec.frames;
  for (const t of spec.touches ?? []) {
    const r = t.radius ?? 0, gapMax = t.maxGap ?? 0.01, biteMax = t.maxBite ?? 0.003;
    let worstGap = -Infinity, gapF = 0, worstBite = 0, biteF = 0;
    for (let F = 0; F < N; F++) {
      const d = t.surface(t.point(F)) - r;
      if (d > worstGap) { worstGap = d; gapF = F; }
      if (-d > worstBite) { worstBite = -d; biteF = F; }
    }
    const pass = worstGap <= gapMax && worstBite <= biteMax; verdicts.push(pass);
    lines.push(`TOUCH ${t.name}: gap ${(worstGap * 100).toFixed(2)} cm (<= ${(gapMax * 100).toFixed(1)} cm) at f${gapF} | bite ${(worstBite * 1000).toFixed(1)} mm (<= ${(biteMax * 1000).toFixed(1)} mm) -> ${pass ? 'PASS' : 'FAIL'}`);
  }
  for (const p of spec.feet ?? []) {
    const g = p.ground ?? 0, tol = p.tol ?? 0.005, slideMax = p.maxSlide ?? 0.002;
    let sink = 0, lift = 0, slide = 0, prev = null;
    for (let F = 0; F < N; F++) {
      const q = p.foot(F), dy = q[1] - g;
      if (-dy > sink) sink = -dy;
      if (dy > lift) lift = dy;
      if (prev) slide = Math.max(slide, Math.hypot(q[0] - prev[0], q[2] - prev[2]));
      prev = q;
    }
    const pass = sink <= tol && lift <= tol && slide <= slideMax; verdicts.push(pass);
    lines.push(`PLANTED ${p.name}: lift ${(lift * 1000).toFixed(1)} mm | sink ${(sink * 1000).toFixed(1)} mm | slide ${(slide * 1000).toFixed(1)} mm/f -> ${pass ? 'PASS' : 'FAIL'}`);
  }
  for (const c of spec.clear ?? []) {
    let worst = Infinity, wf = 0;
    for (let F = 0; F < N; F++) { const d = c.air(F); if (d < worst) { worst = d; wf = F; } }
    const min = c.minAir ?? 0.03, pass = worst >= min; verdicts.push(pass);
    lines.push(`CLEAR ${c.name}: min air ${(worst * 100).toFixed(1)} cm (>= ${(min * 100).toFixed(1)} cm) at f${wf} -> ${pass ? 'PASS' : 'FAIL'}`);
  }
  return { lines, pass: verdicts.length > 0 && verdicts.every(Boolean) };
}
