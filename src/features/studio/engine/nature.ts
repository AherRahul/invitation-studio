import { at, clear, daisy, dot, leaf, line, petal, star, TAU, type Ctx, type Draw } from './brushes';
import { shade } from './finish';
import { rng } from './motion';

/** Third set of decorations: plants, places and animals. Same rules as the others: a w x h box, three colours, t for small movement. */
export const NATURE = [
  'meadow', 'mountains', 'moons', 'magnolia', 'pampas', 'swans', 'shells', 'whale', 'lion', 'unicorn', 'honeycomb', 'bees', 'strawberries', 'cutouts',
] as const;
export type NatureKind = (typeof NATURE)[number];

const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); };
/** Two closed, smiling eyes with lashes. */
const lashes = (c: Ctx, x: number, y: number, r: number, col: string, w: number) => {
  line(c, col, w); c.beginPath(); c.arc(x, y, r, 0.15, Math.PI - 0.15); c.stroke();
  for (const q of [0.5, 1.15, 1.95, 2.6]) { c.beginPath(); c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.lineTo(x + Math.cos(q) * r * 1.45, y + Math.sin(q) * r * 1.45); c.stroke(); }
};
/** Wide cupped petal for magnolias, darker where it joins the flower. */
const cup = (c: Ctx, len: number, wid: number, base: string, tip: string) => {
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid * 0.55, -len * 0.12, wid * 1.05, -len * 0.7, wid * 0.12, -len); c.quadraticCurveTo(0, -len * 1.03, -wid * 0.14, -len * 0.98); c.bezierCurveTo(-wid * 1.05, -len * 0.7, -wid * 0.55, -len * 0.12, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, base); g.addColorStop(0.5, tip); g.addColorStop(1, shade(tip, 0.45)); c.fillStyle = g; c.fill();
  c.save(); c.globalAlpha *= 0.35; line(c, base, Math.max(0.8, len * 0.01)); c.stroke(); for (const k of [-0.22, 0, 0.22]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wid * k * 1.6, -len * 0.4, wid * k, -len * 0.72); c.stroke(); } c.restore();
};
const hexagon = (c: Ctx, r: number) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos((i / 6) * TAU) * r, Math.sin((i / 6) * TAU) * r); c.closePath(); };

export const natureDraws: Record<NatureKind, Draw> = {
  meadow(c, w, h, a, b, d, t) {
    // Wildflowers growing out of the bottom edge: taller at the sides, so the middle leaves room for words.
    const r = rng(19), deep = shade(d, -0.25), pale = shade(d, 0.35), n = Math.max(14, Math.round(w / 24)), s = h * 0.075;
    const sway = (i: number) => Math.sin(t * 1.1 + i * 0.7) * 0.02;
    for (let i = 0; i < n * 3; i++) { const x = r() * w, len = h * (0.16 + r() * 0.34); at(c, x, h + 4, (r() - 0.5) * 0.55 + sway(i), () => { petal(c, len, 3 + len * 0.022); c.fillStyle = [d, deep, pale][i % 3]; c.fill(); }); }
    const stems = Array.from({ length: n }, (_, i) => { const u = (i + 0.2 + r() * 0.6) / n; return { u, i, len: h * (0.36 + 0.42 * (Math.abs(u - 0.5) * 2) ** 1.4 + r() * 0.2), bend: (r() - 0.5) * 0.3 }; }).sort((p, q) => q.len - p.len);
    for (const { u, i, len, bend } of stems) at(c, u * w, h + 4, bend * 0.5 + sway(i), () => {
      line(c, i % 2 ? d : deep, Math.max(1.6, h * 0.0045)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * bend * 0.4, -len * 0.5, 0, -len); c.stroke();
      if (i % 5 !== 2) for (const [q, k] of [[0.35, 1], [0.52, -1], [0.66, 1]]) at(c, len * bend * 0.4 * 2 * q * (1 - q), -len * q, k * 0.75, () => leaf(c, s * 0.95, i % 2 ? d : pale, deep));
      c.translate(0, -len);
      if (i % 5 === 0) { for (const [x, y, k] of [[-0.42, -0.15, 0.62], [0.42, -0.15, 0.62], [0, -0.42, 0.68], [0, 0.06, 0.66]]) dot(c, x * s, y * s, k * s, k > 0.65 ? a : shade(a, -0.14)); dot(c, 0, -s * 0.12, s * 0.24, shade(a, -0.65)); for (let k = 0; k < 9; k++) dot(c, Math.cos(k * 0.7) * s * 0.36, -s * 0.12 + Math.sin(k * 0.7) * s * 0.36, s * 0.045, shade(a, -0.65)); }
      else if (i % 5 === 1) { dot(c, 0, 0, s * 1.02, `${shade(b, 0.35)}66`); daisy(c, s * 1.05, '#ffffff', b, 11); }
      else if (i % 5 === 2) for (let k = 0; k < 15; k++) for (const m of [-1, 1]) oval(c, m * s * 0.17 * (1 - k / 19), k * s * 0.17 - s * 0.5, s * 0.13, s * 0.1, (k + m) % 3 ? b : shade(b, 0.35), m * 0.6);
      else if (i % 5 === 3) for (let k = -3; k <= 3; k++) at(c, 0, s * 0.9, k * 0.27, () => { line(c, d, Math.max(1, h * 0.002)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 1.3); c.stroke(); for (let q = 0; q < 6; q++) dot(c, Math.cos(q * 1.05) * s * 0.13, -s * 1.3 + Math.sin(q * 1.05) * s * 0.11, s * 0.075, shade(a, 0.62)); });
      else { for (let k = 0; k < 10; k++) at(c, 0, 0, (k / 10) * TAU, () => { petal(c, s * 0.95, s * 0.24); c.fillStyle = k % 2 ? b : shade(b, 0.22); c.fill(); }); dot(c, 0, 0, s * 0.2, shade(b, -0.4)); }
    });
  },
  mountains(c, w, h, a, b, d) {
    // Snowy peaks, then hills, then a near ridge of firs.
    c.beginPath(); c.rect(0, 0, w, h); c.clip();
    const peaks: [number, number, number][] = [[0.09, 0.3, 0.2], [0.9, 0.24, 0.24], [0.29, 0.16, 0.24], [0.7, 0.12, 0.27], [0.5, 0.02, 0.3]];
    for (const [px, py, half] of peaks) {
      const x = px * w, y = py * h, foot = h * 0.72, k = half * w;
      const side = (s: number, col: string) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * k * 0.2, y + (foot - y) * 0.26); c.lineTo(x + s * k * 0.3, y + (foot - y) * 0.31); c.lineTo(x + s * k * 0.62, y + (foot - y) * 0.68); c.lineTo(x + s * k, foot); c.lineTo(x, foot); c.lineTo(x - s * k * 0.06, y + (foot - y) * 0.55); c.lineTo(x + s * k * 0.05, y + (foot - y) * 0.3); c.closePath(); c.fillStyle = col; c.fill(); };
      side(-1, a); side(1, shade(a, -0.16));
      const cap = (foot - y) * 0.24; c.beginPath(); c.moveTo(x, y); c.lineTo(x + k * 0.185, y + cap); c.lineTo(x + k * 0.1, y + cap * 0.82); c.lineTo(x + k * 0.05, y + cap * 1.3); c.lineTo(x - k * 0.03, y + cap * 0.86); c.lineTo(x - k * 0.1, y + cap * 1.2); c.lineTo(x - k * 0.185, y + cap); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
    }
    const hill = (y0: number, A: number, L: number, off: number, col: string) => { c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 60; i++) c.lineTo((i / 60) * w, h * (y0 + Math.sin((i / 60) * L + off) * A + Math.sin((i / 60) * L * 2.7 + off * 2) * A * 0.3)); c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill(); };
    hill(0.58, 0.045, 5, 0.6, shade(b, 0.3)); hill(0.7, 0.05, 4.2, 2.4, b);
    const r = rng(3), fir = (x: number, y: number, k: number, col: string) => { c.fillStyle = col; for (let i = 0; i < 4; i++) { const yy = y - k * (0.12 + i * 0.22), hw = k * (0.25 - i * 0.052); c.beginPath(); c.moveTo(x - hw, yy); c.lineTo(x, yy - k * 0.34); c.lineTo(x + hw, yy); c.closePath(); c.fill(); } c.fillRect(x - k * 0.025, y - k * 0.14, k * 0.05, k * 0.2); };
    const n = Math.max(12, Math.round(w / 38));
    for (let i = 0; i < n; i++) { const u = (i + r() * 0.8) / n; fir(u * w, h * (0.84 + Math.sin(u * 4.6 + 1) * 0.03), h * (0.13 + r() * 0.08), shade(d, 0.18)); }
    hill(0.87, 0.03, 4.6, 1, d);
    for (const [u, k] of [[0.05, 0.34], [0.13, 0.25], [0.21, 0.17], [0.97, 0.36], [0.89, 0.27], [0.81, 0.18]]) fir(u * w, h * 0.96, h * k, d);
  },
  moons(c, w, h, a, b, d, t) {
    // The phases on an arc, new to full and back, over fine rays.
    const cx = w / 2, R = Math.min(w * 0.47, h * 1.02), cy = h * 0.2 + R, m = Math.min(w, h * 1.7) * 0.052;
    line(c, b, Math.max(1.2, w * 0.0022)); for (const k of [1, 0.965]) { c.beginPath(); c.arc(cx, cy, R * k, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); }
    for (let i = -3; i <= 3; i++) {
      const q = -Math.PI / 2 + i * 0.41, x = cx + Math.cos(q) * R, y = cy + Math.sin(q) * R, r = i ? m * (1 - Math.abs(i) * 0.07) : m * 1.75, lit = [0, 0.62, 0, -0.62][Math.abs(i)];
      at(c, x, y, 0, () => {
        if (!i) { const g = c.createRadialGradient(0, 0, r, 0, 0, r * 2.2); g.addColorStop(0, `${a.slice(0, 7)}66`); g.addColorStop(1, clear(a)); c.fillStyle = g; c.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4); for (let k = 0; k < 40; k++) at(c, 0, 0, (k / 40) * TAU, () => { line(c, b, Math.max(1, r * 0.022)); c.beginPath(); c.moveTo(0, -r * 1.16); c.lineTo(0, -r * (k % 2 ? 1.3 : 1.48)); c.stroke(); }); }
        // Hides the line behind the disc, then draws the lit part as one half circle and one half ellipse.
        dot(c, 0, 0, r, shade(b, -0.55)); c.save(); c.scale(i > 0 ? -1 : 1, 1); c.beginPath(); if (i) { c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.ellipse(0, 0, Math.abs(lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, lit < 0); } else c.arc(0, 0, r, 0, TAU); c.closePath(); c.fillStyle = a; c.fill(); c.restore();
        line(c, b, Math.max(1.2, r * 0.04)); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
        if (!i) { c.save(); c.globalAlpha *= 0.22; for (const [px, py, k] of [[-0.3, -0.25, 0.2], [0.28, 0.1, 0.26], [-0.18, 0.42, 0.14], [0.2, -0.5, 0.1]]) dot(c, px * r, py * r, k * r, b); c.restore(); }
      });
    }
    // Small stars hang below the arc on threads.
    for (const [u, len, k] of [[-0.62, 0.3, 0.5], [-0.4, 0.17, 0.32], [0.4, 0.2, 0.32], [0.62, 0.33, 0.5]]) { const x = cx + u * R, y = cy - Math.sqrt(1 - u * u) * R * 0.965; at(c, x, y, Math.sin(t * 1.2 + u * 5) * 0.03, () => { line(c, b, Math.max(1, w * 0.0014)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, h * len); c.stroke(); star(c, m * k, 4, 0.26, d); c.translate(0, h * len); star(c, m * k * 1.3, 8, 0.4, d); }); }
  },
  magnolia(c, w, h, a, b, d, t) {
    // A branch reaching out of the top-left corner; flip it for the others.
    const s = Math.min(w, h), bark = shade(d, -0.45);
    const twig = (pts: number[], wid: number) => { line(c, bark, s * wid); c.beginPath(); c.moveTo(pts[0] * s, pts[1] * s); c.bezierCurveTo(pts[2] * s, pts[3] * s, pts[4] * s, pts[5] * s, pts[6] * s, pts[7] * s); c.stroke(); };
    twig([-0.02, 0.02, 0.2, 0.16, 0.3, 0.12, 0.92, 0.16], 0.017); twig([0.1, 0.09, 0.18, 0.3, 0.12, 0.5, 0.17, 0.88], 0.014); twig([0.36, 0.135, 0.48, 0.26, 0.5, 0.32, 0.6, 0.4], 0.01); twig([0.145, 0.36, 0.24, 0.44, 0.27, 0.52, 0.34, 0.62], 0.009);
    for (const [x, y, q, k] of [[0.62, 0.14, 0.7, 0.14], [0.8, 0.155, 2.3, 0.13], [0.92, 0.16, 1.5, 0.12], [0.13, 0.62, 2.3, 0.14], [0.155, 0.76, 3.9, 0.13], [0.17, 0.88, 3, 0.12], [0.48, 0.27, 2.6, 0.12], [0.24, 0.45, 0.9, 0.12], [0.52, 0.135, 2.5, 0.12], [0.12, 0.46, 4.2, 0.12], [0.6, 0.4, 2.1, 0.11], [0.34, 0.62, 2.8, 0.11]]) at(c, x * s, y * s, q + Math.sin(t + x * 9) * 0.02, () => leaf(c, k * s, x > 0.5 ? d : shade(d, 0.18), shade(d, -0.3)));
    const flower = (x: number, y: number, k: number, q: number) => at(c, x * s, y * s, q, () => {
      const r = k * s; for (const [rot, len, wid, tone] of [[-1.75, 1, 0.5, 0], [1.75, 1, 0.5, 0], [-1.1, 1.08, 0.52, 0.12], [1.1, 1.08, 0.52, 0.12], [2.7, 0.8, 0.46, 0], [-2.7, 0.8, 0.46, 0], [0, 1.12, 0.52, 0.2], [-0.5, 0.95, 0.44, 0.34], [0.5, 0.95, 0.44, 0.34]]) at(c, 0, 0, rot, () => cup(c, r * len, r * wid, b, shade(a, tone)));
      for (let i = 0; i < 16; i++) at(c, 0, 0, (i / 16) * TAU, () => { line(c, shade(b, -0.25), r * 0.02); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 0.2); c.stroke(); dot(c, 0, -r * 0.21, r * 0.024, shade(b, -0.25)); }); dot(c, 0, 0, r * 0.1, d);
    });
    const bud = (x: number, y: number, k: number, q: number) => at(c, x * s, y * s, q, () => { const r = k * s; for (const m of [-1, 1]) at(c, 0, 0, m * 0.24, () => cup(c, r, r * 0.3, b, a)); cup(c, r * 1.12, r * 0.34, b, shade(a, 0.2)); at(c, 0, r * 0.05, 0, () => leaf(c, r * 0.36, bark, bark)); });
    bud(0.93, 0.155, 0.13, 1.2); bud(0.17, 0.89, 0.13, 3); bud(0.61, 0.41, 0.1, 2.2);
    flower(0.19, 0.17, 0.19, -0.75); flower(0.5, 0.13, 0.135, 0.5); flower(0.135, 0.52, 0.14, -1.5); flower(0.36, 0.36, 0.115, 2.3); flower(0.75, 0.15, 0.085, 0.9);
  },
  pampas(c, w, h, a, b, d, t) {
    // Feathery plumes standing in the bottom of the box, with bunny tails lower down.
    const r = rng(12);
    const plume = (x: number, len: number, lean: number, col: string, i: number) => at(c, x * w, h + 6, lean + Math.sin(t * 0.8 + i) * 0.014, () => {
      line(c, d, Math.max(2, len * 0.006)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * lean * 0.12, -len * 0.5, 0, -len * 0.96); c.stroke();
      const tone = [shade(col, -0.16), col, shade(col, 0.32), shade(col, 0.14)];
      for (let k = 0; k < 230; k++) { const u = k / 230, y = -len * (0.5 + 0.5 * u), m = k % 2 ? 1 : -1, reach = len * 0.15 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.8 * (0.55 + r() * 0.5); c.strokeStyle = tone[k % 4]; c.lineWidth = Math.max(1.2, len * 0.0044); c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(m * reach * 0.55, y - reach * 1.05, m * reach, y - reach * (0.45 + r() * 0.5)); c.stroke(); }
    });
    for (const [x, len, lean, k] of [[0.2, 0.72, -0.24, 1], [0.86, 0.84, 0.2, 1], [0.36, 0.86, -0.12, 0], [0.7, 0.98, 0.09, 0], [0.52, 0.78, 0, 1]]) plume(x, len * h, lean, k ? b : a, x * 9);
    for (const [x, len, lean] of [[0.1, 0.42, -0.2], [0.28, 0.5, -0.1], [0.46, 0.44, 0.06], [0.62, 0.5, 0.04], [0.8, 0.46, 0.15], [0.94, 0.4, 0.22]]) at(c, x * w, h + 6, lean + Math.sin(t + x * 8) * 0.02, () => {
      const L = len * h, k = h * 0.036; line(c, d, Math.max(1.6, h * 0.003)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.stroke(); oval(c, 0, -L - k, k, k * 1.6, shade(a, 0.4)); for (let i = 0; i < 26; i++) at(c, 0, -L - k, (i / 26) * TAU, () => { line(c, i % 2 ? shade(a, 0.55) : shade(b, 0.3), Math.max(1, k * 0.05)); c.beginPath(); c.moveTo(0, -k * 0.5); c.lineTo(0, -k * 1.28); c.stroke(); });
    });
  },
  swans(c, w, h, a, b, d, t) {
    // Two swans whose necks draw a heart, over their ripples.
    const s = Math.min(w / 2, h * 0.98), y0 = h * 0.5 - s * 0.5 + Math.sin(t * 1.1) * s * 0.006, low = shade(a, -0.1);
    line(c, d, s * 0.012); for (const [y, k] of [[0.9, 1.02], [0.945, 0.78], [0.985, 0.46]]) { c.beginPath(); c.moveTo(w / 2 - s * k, y0 + s * y); for (let i = 1; i <= 24; i++) c.lineTo(w / 2 - s * k + (i / 24) * s * k * 2, y0 + s * y + Math.sin(i * 1.05 + t * 2) * s * 0.007); c.stroke(); }
    for (const m of [1, -1]) { c.save(); c.translate(w / 2, y0); c.scale(m * s, s); c.translate(-1, 0);
      line(c, a, 0.1); c.beginPath(); c.moveTo(0.83, 0.74); c.bezierCurveTo(0.68, 0.6, 0.46, 0.46, 0.52, 0.25); c.bezierCurveTo(0.57, 0.06, 0.82, 0.05, 0.885, 0.2); c.stroke();
      c.beginPath(); c.moveTo(0.95, 0.72); c.bezierCurveTo(0.99, 0.86, 0.84, 0.93, 0.6, 0.92); c.bezierCurveTo(0.3, 0.92, 0.1, 0.8, 0.03, 0.55); c.bezierCurveTo(0.14, 0.62, 0.22, 0.62, 0.32, 0.58); c.bezierCurveTo(0.5, 0.5, 0.86, 0.5, 0.95, 0.72); c.fillStyle = a; c.fill();
      for (const [x, y, rot, len, col] of [[0.74, 0.75, -1.18, 0.62, low], [0.72, 0.78, -1.36, 0.56, a], [0.7, 0.81, -1.52, 0.48, low], [0.68, 0.835, -1.68, 0.38, a]] as const) at(c, x, y, rot, () => { petal(c, len, len * 0.24); c.fillStyle = col; c.fill(); });
      oval(c, 0.893, 0.215, 0.062, 0.05, a, 0.75);
      c.beginPath(); c.moveTo(0.912, 0.2); c.quadraticCurveTo(0.97, 0.26, 0.985, 0.335); c.quadraticCurveTo(0.92, 0.32, 0.88, 0.262); c.closePath(); c.fillStyle = b; c.fill();
      c.beginPath(); c.moveTo(0.915, 0.19); c.lineTo(0.94, 0.235); c.lineTo(0.885, 0.268); c.lineTo(0.872, 0.235); c.closePath(); c.fillStyle = '#2b2430'; c.fill(); dot(c, 0.882, 0.196, 0.0095, '#2b2430'); c.restore(); }
  },
  shells(c, w, h, a, b, d, t) {
    // Coral, a scallop, a starfish and pearls gathered in the top-left corner; flip it for the others.
    const s = Math.min(w, h);
    const coral = (len: number, depth: number, wid: number, col: string) => { line(c, col, wid); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.08, -len * 0.5, 0, -len); c.stroke(); if (!depth) return; for (const [u, q, k] of [[0.45, -0.7, 0.62], [0.62, 0.75, 0.58], [1, -0.32, 0.66], [1, 0.42, 0.6]]) at(c, 0, -len * u, q, () => coral(len * k, depth - 1, wid * 0.76, col)); };
    for (const [x, y, q, len, col] of [[0.05, 0.05, 1.92, 0.3, d], [0.05, 0.05, 2.36, 0.24, shade(d, 0.35)], [0.05, 0.05, 2.82, 0.3, d]] as const) at(c, x * s, y * s, q + Math.sin(t * 0.7 + q) * 0.012, () => coral(len * s, 3, s * 0.017, col));
    const scallop = (x: number, y: number, r: number, q: number, col: string) => at(c, x * s, y * s, q, () => {
      const R = r * s, n = 9, ribs = Array.from({ length: n + 1 }, (_, i) => -1.25 + (i / n) * 2.5), tip = (g: number): [number, number] => [Math.sin(g) * R, -Math.cos(g) * R * 1.02];
      c.fillStyle = shade(col, -0.2); c.beginPath(); c.moveTo(-R * 0.3, R * 0.12); c.lineTo(R * 0.3, R * 0.12); c.lineTo(R * 0.16, -R * 0.18); c.lineTo(-R * 0.16, -R * 0.18); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(0, R * 0.06); ribs.forEach((g, i) => { const [px, py] = tip(g); if (!i) return c.lineTo(px, py); const mid = (g + ribs[i - 1]) / 2; c.quadraticCurveTo(Math.sin(mid) * R * 1.16, -Math.cos(mid) * R * 1.18, px, py); }); c.closePath();
      const f = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.1); f.addColorStop(0, shade(col, -0.12)); f.addColorStop(0.6, col); f.addColorStop(1, shade(col, 0.45)); c.fillStyle = f; c.fill();
      line(c, shade(col, -0.28), R * 0.022); for (const g of ribs.slice(1, -1)) { const [px, py] = tip(g); c.beginPath(); c.moveTo(0, 0); c.lineTo(px, py); c.stroke(); }
    });
    const starfish = (x: number, y: number, r: number, q: number) => at(c, x * s, y * s, q, () => { const R = r * s; for (let i = 0; i < 5; i++) at(c, 0, 0, (i / 5) * TAU, () => { c.beginPath(); c.moveTo(-R * 0.3, 0); c.quadraticCurveTo(-R * 0.2, -R * 0.62, -R * 0.07, -R * 0.95); c.quadraticCurveTo(0, -R * 1.06, R * 0.07, -R * 0.95); c.quadraticCurveTo(R * 0.2, -R * 0.62, R * 0.3, 0); c.closePath(); c.fillStyle = b; c.fill(); }); for (let i = 0; i < 5; i++) at(c, 0, 0, (i / 5) * TAU, () => { for (let k = 0; k < 5; k++) dot(c, 0, -R * (0.16 + k * 0.17), R * (0.05 - k * 0.006), shade(b, 0.5)); }); });
    scallop(0.2, 0.2, 0.19, -0.75, a); starfish(0.47, 0.13, 0.115, 0.3); scallop(0.13, 0.46, 0.105, -1.4, shade(b, 0.4)); starfish(0.35, 0.4, 0.07, 0.9); scallop(0.7, 0.09, 0.07, 0.3, a);
    for (const [x, y, k] of [[0.36, 0.26, 0.026], [0.42, 0.29, 0.018], [0.26, 0.4, 0.022], [0.6, 0.2, 0.018], [0.22, 0.58, 0.02], [0.1, 0.62, 0.026], [0.57, 0.07, 0.022]]) { dot(c, x * s, y * s, k * s, shade(a, 0.7)); dot(c, (x - k * 0.3) * s, (y - k * 0.35) * s, k * s * 0.3, '#ffffff'); }
  },
  whale(c, w, h, a, b, d, t) {
    const s = Math.min(w / 1.3, h), bob = Math.sin(t * 1.4) * 0.012; c.translate(w / 2 - s * 0.62, h / 2 - s * 0.5 + bob * s); c.scale(s, s);
    // Spout first, so it rises from behind the head.
    line(c, b, 0.03); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0.36, 0.3); c.bezierCurveTo(0.36, 0.12, 0.36 + k * 0.05, 0.05, 0.36 + k * 0.15, 0.09 + Math.sin(t * 3 + k) * 0.01); c.stroke(); } for (const [x, y] of [[0.19, 0.17], [0.53, 0.17], [0.36, 0.05]]) at(c, x, y, 0, () => { c.scale(1, -1); petal(c, 0.07, 0.03); c.fillStyle = b; c.fill(); });
    at(c, 1.05, 0.45, Math.sin(t * 1.8) * 0.08, () => { for (const k of [-1, 1]) at(c, 0.02, -0.12, k * 0.95 + 0.12, () => { petal(c, 0.3, 0.13); c.fillStyle = shade(a, -0.12); c.fill(); }); });
    const body = new Path2D(); body.moveTo(0.04, 0.6); body.bezierCurveTo(0.04, 0.34, 0.24, 0.25, 0.44, 0.26); body.bezierCurveTo(0.7, 0.27, 0.8, 0.52, 0.93, 0.5); body.bezierCurveTo(1.0, 0.49, 1.03, 0.4, 1.04, 0.31); body.lineTo(1.14, 0.33); body.bezierCurveTo(1.16, 0.66, 0.96, 0.95, 0.5, 0.95); body.bezierCurveTo(0.18, 0.95, 0.04, 0.82, 0.04, 0.6); body.closePath();
    c.fillStyle = a; c.fill(body); c.save(); c.clip(body); oval(c, 0.38, 1.02, 0.55, 0.29, shade(b, 0.62)); line(c, shade(b, 0.2), 0.009); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0.02 + i * 0.1, 1); c.quadraticCurveTo(0.06 + i * 0.1, 0.88, 0.02 + i * 0.115, 0.8); c.stroke(); } c.restore();
    at(c, 0.52, 0.7, 2.35 + Math.sin(t * 1.8) * 0.06, () => { petal(c, 0.26, 0.12); c.fillStyle = shade(a, -0.16); c.fill(); });
    dot(c, 0.2, 0.55, 0.032, d); dot(c, 0.19, 0.54, 0.011, '#ffffff'); c.save(); c.globalAlpha *= 0.5; oval(c, 0.22, 0.64, 0.04, 0.026, '#ff8fa0'); c.restore(); line(c, d, 0.013); c.beginPath(); c.arc(0.12, 0.645, 0.045, 0.2, 1.7); c.stroke();
    for (const [x, y, r] of [[0.55, 0.36, 0.022], [0.63, 0.4, 0.016], [0.58, 0.44, 0.013]]) dot(c, x, y, r, shade(a, 0.35));
  },
  lion(c, w, h, a, b, d, t) {
    const s = Math.min(w, h); c.translate(w / 2, h / 2);
    for (const [n, R, len, col, off] of [[18, 0.27, 0.21, shade(b, -0.18), 0.5], [18, 0.24, 0.2, b, 0]] as const) for (let i = 0; i < n; i++) at(c, 0, 0, ((i + off) / n) * TAU + Math.sin(t * 1.3 + i) * 0.012, () => { c.translate(0, -R * s); c.beginPath(); c.ellipse(0, -len * s * 0.32, s * 0.066, len * s * 0.62, 0, 0, TAU); c.fillStyle = col; c.fill(); });
    for (const k of [-1, 1]) { dot(c, k * s * 0.225, -s * 0.215, s * 0.083, a); dot(c, k * s * 0.225, -s * 0.215, s * 0.047, shade(b, 0.25)); }
    oval(c, 0, 0, s * 0.285, s * 0.27, a);
    for (const k of [-1, 1]) oval(c, k * s * 0.062, s * 0.115, s * 0.088, s * 0.072, shade(a, 0.62));
    for (const k of [-1, 1]) { dot(c, k * s * 0.115, -s * 0.035, s * 0.027, d); dot(c, k * s * 0.115 + s * 0.008, -s * 0.045, s * 0.009, '#ffffff'); c.save(); c.globalAlpha *= 0.45; dot(c, k * s * 0.19, s * 0.055, s * 0.036, '#ff7d7d'); c.restore(); line(c, d, s * 0.011); c.beginPath(); c.arc(k * s * 0.115, -s * 0.1, s * 0.034, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); for (const y of [0.1, 0.13]) dot(c, k * s * (y === 0.1 ? 0.075 : 0.1), s * y, s * 0.006, d); }
    c.beginPath(); c.moveTo(-s * 0.05, s * 0.036); c.quadraticCurveTo(0, s * 0.018, s * 0.05, s * 0.036); c.quadraticCurveTo(s * 0.03, s * 0.085, 0, s * 0.09); c.quadraticCurveTo(-s * 0.03, s * 0.085, -s * 0.05, s * 0.036); c.fillStyle = d; c.fill();
    line(c, d, s * 0.011); c.beginPath(); c.moveTo(0, s * 0.09); c.lineTo(0, s * 0.118); c.moveTo(-s * 0.075, s * 0.135); c.quadraticCurveTo(-s * 0.035, s * 0.17, 0, s * 0.118); c.quadraticCurveTo(s * 0.035, s * 0.17, s * 0.075, s * 0.135); c.stroke();
  },
  unicorn(c, w, h, a, b, d, t) {
    const s = Math.min(w, h); c.translate(w / 2, h * 0.56);
    const lock = (x: number, y: number, q: number, len: number, col: string, i: number) => at(c, x * s, y * s, q + Math.sin(t * 1.2 + i) * 0.02, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * s * 0.5, -len * s * 0.2, len * s * 0.5, -len * s * 0.8, 0, -len * s); c.bezierCurveTo(len * s * 0.12, -len * s * 0.62, -len * s * 0.22, -len * s * 0.3, 0, 0); c.fillStyle = col; c.fill(); });
    // Mane behind the head on both sides.
    for (const k of [-1, 1]) { c.save(); c.scale(k, 1); [[0.2, -0.16, 1.9, 0.34, a], [0.24, -0.02, 2.25, 0.36, d], [0.22, 0.1, 2.6, 0.34, a], [0.17, 0.2, 2.95, 0.28, d]].forEach(([x, y, q, l, col], i) => lock(x as number, y as number, q as number, l as number, col as string, i)); c.restore(); }
    for (const k of [-1, 1]) at(c, k * s * 0.19, -s * 0.2, k * 0.42, () => { petal(c, s * 0.2, s * 0.085); c.fillStyle = '#ffffff'; c.fill(); petal(c, s * 0.14, s * 0.045); c.fillStyle = shade(a, 0.35); c.fill(); });
    at(c, 0, -s * 0.2, Math.sin(t) * 0.01, () => { c.save(); c.beginPath(); c.moveTo(-s * 0.052, 0); c.lineTo(0, -s * 0.33); c.lineTo(s * 0.052, 0); c.closePath(); c.fillStyle = b; c.fill(); c.clip(); line(c, shade(b, 0.5), s * 0.014); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-s * 0.07, -s * i * 0.058); c.lineTo(s * 0.07, -s * (i * 0.058 + 0.045)); c.stroke(); } c.restore(); });
    c.beginPath(); c.moveTo(0, -s * 0.24); c.bezierCurveTo(s * 0.24, -s * 0.24, s * 0.29, -s * 0.06, s * 0.23, s * 0.08); c.bezierCurveTo(s * 0.21, s * 0.2, s * 0.2, s * 0.34, 0, s * 0.34); c.bezierCurveTo(-s * 0.2, s * 0.34, -s * 0.21, s * 0.2, -s * 0.23, s * 0.08); c.bezierCurveTo(-s * 0.29, -s * 0.06, -s * 0.24, -s * 0.24, 0, -s * 0.24); c.fillStyle = '#ffffff'; c.fill();
    oval(c, 0, s * 0.25, s * 0.145, s * 0.09, shade(a, 0.8)); for (const k of [-1, 1]) { oval(c, k * s * 0.055, s * 0.225, s * 0.009, s * 0.012, shade(a, -0.25)); lashes(c, k * s * 0.125, s * 0.03, s * 0.042, '#43314f', s * 0.011); c.save(); c.globalAlpha *= 0.5; dot(c, k * s * 0.17, s * 0.125, s * 0.034, shade(a, 0.1)); c.restore(); }
    line(c, shade(a, -0.35), s * 0.01); c.beginPath(); c.arc(0, s * 0.262, s * 0.036, 0.35, Math.PI - 0.35); c.stroke();
    // A few flowers where the horn begins.
    for (const [x, y, k, col] of [[-0.135, -0.205, 0.062, d], [0.135, -0.205, 0.062, d], [-0.07, -0.185, 0.068, a], [0.07, -0.185, 0.068, a], [0, -0.17, 0.056, b]] as const) at(c, x * s, y * s, x * 9, () => { for (let i = 0; i < 5; i++) dot(c, Math.cos((i / 5) * TAU) * k * s * 0.52, Math.sin((i / 5) * TAU) * k * s * 0.52, k * s * 0.46, col); dot(c, 0, 0, k * s * 0.32, shade(col, 0.6)); });
  },
  honeycomb(c, w, h, a, b, d) {
    // Cells packed into the top-left corner, thinning out as they go; honey in some of them.
    const s = Math.min(w, h), r = s * 0.092, dx = r * 1.5, dy = r * Math.sqrt(3), q = rng(15);
    for (let i = -1; i < 11; i++) for (let j = -1; j < 9; j++) {
      const x = i * dx, y = j * dy + (Math.abs(i) % 2 ? dy / 2 : 0), far = (x + y) / s, k = q();
      if (far > 0.88 || (far > 0.62 && k < (far - 0.62) * 2.4)) continue;
      at(c, x, y, 0, () => { hexagon(c, r * 0.9); if (k > 0.72 && far > 0.35) { line(c, b, r * 0.11); c.stroke(); return; } c.fillStyle = k > 0.42 ? a : b; c.fill(); hexagon(c, r * 0.66); c.fillStyle = k > 0.42 ? shade(a, 0.28) : shade(b, 0.18); c.fill(); if (k < 0.2) dot(c, 0, 0, r * 0.16, d); });
    }
  },
  bees(c, w, h, a, b, d, t) {
    const s = Math.min(w, h);
    for (const [x, y, k, q, m] of [[0.24, 0.3, 0.17, -0.25, 1], [0.78, 0.22, 0.13, 0.2, -1], [0.66, 0.72, 0.15, -0.12, 1]]) {
      const bx = x * w + Math.sin(t * 1.5 + x * 9) * s * 0.012, by = y * h + Math.cos(t * 1.9 + x * 5) * s * 0.014, r = k * s;
      // Dotted flight path trailing off behind.
      for (let i = 2; i < 17; i++) { const u = i / 16; dot(c, bx - m * r * (0.75 + u * 2.1), by + Math.sin(u * 6.2) * r * 0.62 + u * r * 0.2, r * 0.032, d); }
      at(c, bx, by, q * m, () => { c.scale(m, 1);
        const flap = Math.sin(t * 22 + x) * 0.1; for (const [rot, len] of [[-0.62, 0.86], [0.02, 0.74]]) at(c, -r * 0.02, -r * 0.3, rot + flap, () => { petal(c, r * len, r * 0.34); c.fillStyle = `${shade(b, 0.55)}dd`; c.fill(); line(c, d, r * 0.022); c.stroke(); });
        const belly = new Path2D(); belly.ellipse(-r * 0.05, 0, r * 0.6, r * 0.42, 0, 0, TAU); c.fillStyle = a; c.fill(belly); c.save(); c.clip(belly); c.fillStyle = d; for (const xx of [-0.44, -0.16, 0.12]) c.fillRect(xx * r, -r, r * 0.13, r * 2); c.restore();
        c.fillStyle = d; c.beginPath(); c.moveTo(-r * 0.62, -r * 0.07); c.lineTo(-r * 0.82, 0); c.lineTo(-r * 0.62, r * 0.07); c.closePath(); c.fill();
        dot(c, r * 0.4, -r * 0.09, r * 0.05, d); line(c, d, r * 0.03); c.beginPath(); c.arc(r * 0.42, r * 0.06, r * 0.08, 0.2, 1.9); c.stroke(); for (const u of [-0.12, 0.12]) { c.beginPath(); c.moveTo(r * 0.38, -r * 0.33); c.quadraticCurveTo(r * (0.44 + u), -r * 0.55, r * (0.54 + u), -r * 0.6); c.stroke(); dot(c, r * (0.54 + u), -r * 0.6, r * 0.045, d); }
      });
    }
  },
  strawberries(c, w, h, a, b, d, t) {
    // Berries, blossom and leaves hanging from the top edge, longest at the sides.
    const n = Math.max(5, Math.round(w / 118)), r = rng(29), k = h * 0.15, deep = shade(d, -0.25);
    const berry = (z: number) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(z * 1.15, -z * 0.15, z * 1.05, z * 1.05, 0, z * 1.9); c.bezierCurveTo(-z * 1.05, z * 1.05, -z * 1.15, -z * 0.15, 0, 0); const g = c.createLinearGradient(-z, 0, z, z); g.addColorStop(0, shade(a, 0.16)); g.addColorStop(1, shade(a, -0.1)); c.fillStyle = g; c.fill(); for (const [x, y] of [[-0.42, 0.42], [0, 0.36], [0.42, 0.42], [-0.24, 0.8], [0.24, 0.8], [0, 1.18], [-0.5, 0.85], [0.5, 0.85], [-0.2, 1.42], [0.22, 1.4]]) oval(c, x * z, y * z, z * 0.045, z * 0.08, shade(b, 0.4)); for (let i = 0; i < 7; i++) at(c, 0, z * 0.02, Math.PI / 2 + 0.25 + (i / 6) * 2.65, () => { petal(c, z * 0.62, z * 0.17); c.fillStyle = i % 2 ? d : deep; c.fill(); }); };
    const three = (z: number) => { for (const q of [-0.95, 0.95, 0]) at(c, 0, 0, q, () => { leaf(c, z, q ? d : shade(d, 0.14), deep); }); };
    for (let i = 0; i < n * 2; i++) at(c, ((i + 0.5) / (n * 2)) * w, -h * 0.02, Math.PI + (r() - 0.5) * 0.7, () => three(k * (1.25 + r() * 0.7)));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, side = Math.abs(u - 0.5) * 2, len = h * (0.16 + 0.42 * side ** 1.5 + r() * 0.1);
      at(c, u * w, 0, Math.sin(t * 1.1 + i) * 0.025, () => {
        line(c, deep, Math.max(2, h * 0.006)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 0.4 * (i % 2 ? 1 : -1), len * 0.5, 0, len); c.stroke();
        at(c, k * 0.18 * (i % 2 ? 1 : -1), len * 0.45, i % 2 ? 2.2 : -2.2, () => leaf(c, k * 0.95, d, deep));
        if (i % 3 === 1) at(c, 0, len, i, () => { for (let q = 0; q < 5; q++) dot(c, Math.cos((q / 5) * TAU) * k * 0.4, Math.sin((q / 5) * TAU) * k * 0.4, k * 0.32, q % 2 ? '#ffffff' : '#fff7f2'); dot(c, 0, 0, k * 0.24, b); for (let q = 0; q < 9; q++) dot(c, Math.cos(q * 0.7) * k * 0.3, Math.sin(q * 0.7) * k * 0.3, k * 0.035, shade(b, -0.25)); });
        else at(c, 0, len, 0, () => berry(k * (0.72 + r() * 0.2)));
      });
    }
  },
  cutouts(c, w, h, a, b, d, t) {
    // Shapes scissored out of painted paper, laid round the edge with the middle left open.
    const s = Math.min(w, h);
    const frond = (len: number, n: number, col: string) => { c.fillStyle = col; c.strokeStyle = col; c.lineWidth = len * 0.07; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len * 0.92); c.stroke(); for (let i = 0; i < n; i++) for (const m of [-1, 1]) { const u = (i + 0.4) / n, l = len * 0.36 * Math.sin((u * 0.8 + 0.18) * Math.PI) + len * 0.06; at(c, 0, -len * u * 0.92, m * (1.12 - u * 0.4), () => { c.beginPath(); c.ellipse(0, -l * 0.5, len * 0.052, l * 0.56, 0, 0, TAU); c.fill(); }); } c.beginPath(); c.ellipse(0, -len * 0.95, len * 0.06, len * 0.12, 0, 0, TAU); c.fill(); };
    const bud = (len: number, col: string) => { petal(c, len, len * 0.36); c.fillStyle = col; c.fill(); };
    const flower = (r: number, col: string, mid: string) => { for (let i = 0; i < 6; i++) at(c, 0, 0, (i / 6) * TAU, () => { c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.27, r * 0.5, 0, 0, TAU); c.fillStyle = col; c.fill(); }); dot(c, 0, 0, r * 0.26, mid); };
    const pebble = (r: number, col: string) => { c.beginPath(); c.moveTo(r, 0); c.bezierCurveTo(r * 1.1, r * 0.8, r * 0.1, r * 0.9, -r * 0.5, r * 0.75); c.bezierCurveTo(-r * 1.3, r * 0.5, -r * 0.9, -r * 0.5, -r * 0.3, -r * 0.8); c.bezierCurveTo(r * 0.3, -r * 1.05, r * 0.95, -r * 0.7, r, 0); c.fillStyle = col; c.fill(); };
    const pale = shade(b, 0.45), put = (x: number, y: number, q: number, i: number, fn: () => void) => at(c, x * w, y * h, q + Math.sin(t * 0.8 + i) * 0.015, fn);
    put(0.05, 0.05, 0, 1, () => pebble(s * 0.2, pale)); put(0.96, 0.4, 1, 2, () => pebble(s * 0.13, a)); put(0.93, 0.95, 2, 3, () => pebble(s * 0.23, pale)); put(0.03, 0.62, 2, 4, () => pebble(s * 0.12, d));
    put(0.02, 0.21, 0.78, 5, () => frond(s * 0.36, 6, a)); put(0.4, 0.13, 1.25, 6, () => frond(s * 0.27, 5, d)); put(0.98, 0.02, 3.75, 7, () => frond(s * 0.36, 6, b)); put(0.98, 0.78, -0.66, 8, () => frond(s * 0.32, 6, a)); put(0.62, 0.9, -1.35, 9, () => frond(s * 0.28, 5, b)); put(0.02, 0.98, 0.55, 10, () => frond(s * 0.38, 7, b));
    put(0.93, 0.27, 0, 11, () => flower(s * 0.085, a, pale)); put(0.08, 0.46, 0, 12, () => flower(s * 0.075, b, a)); put(0.4, 0.955, 0, 13, () => flower(s * 0.075, a, pale)); put(0.955, 0.6, 0, 14, () => flower(s * 0.065, d, pale)); put(0.27, 0.045, 0, 15, () => flower(s * 0.06, b, pale));
    for (const [x, y, q, k, col] of [[0.63, 0.03, 2.2, 0.1, a], [0.72, 0.075, 1.2, 0.08, d], [0.05, 0.75, 0.6, 0.1, a], [0.95, 0.49, 3.6, 0.08, d], [0.28, 0.93, -0.5, 0.09, d], [0.78, 0.965, 0.5, 0.08, d]] as const) put(x, y, q, x * 20, () => bud(k * s, col));
  },
};
