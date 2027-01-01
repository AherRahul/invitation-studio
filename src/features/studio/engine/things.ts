import { at, clear, dot, heart, leaf, line, petal, star, TAU, type Ctx, type Draw } from './brushes';
import { shade } from './finish';
import { rng } from './motion';

/** Fourth set of decorations: patterns, paper goods, toys and food. */
export const THINGS = [
  'tiles', 'geometry', 'stained-glass', 'envelope-flap', 'wax-seal', 'plane', 'digger', 'hazard', 'soccer-ball', 'pixels', 'ice-cream', 'candles', 'vinyl', 'burst',
] as const;
export type ThingKind = (typeof THINGS)[number];

const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string, r: number | number[] = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
/** Little pictures made of squares. Letters choose the colour, a dot is empty. */
const SPRITES = {
  monster: ['.dd......dd.', '..dd....dd..', '..aaaaaaaa..', '.aaawwwwaaa.', 'aaawwkkwwaaa', 'aaawwkkwwaaa', 'aaaawwwwaaaa', 'abaaaaaaaaba', 'aakwkwwkwkaa', 'aakkkkkkkkaa', '.aaaaaaaaaa.', '..bbb..bbb..'],
  heart: ['.bb.bb.', 'bwbbbbb', 'bbbbbbb', '.bbbbb.', '..bbb..', '...b...'],
  coin: ['..dddd..', '.dwdddd.', 'dwddkddd', 'ddddkddd', 'ddddkddd', 'ddddkddd', '.dddddd.', '..dddd..'],
  key: ['.ddd....', 'd...d...', 'd...dddd', 'd...d.dd', '.ddd....'],
  star: ['...d...', '...d...', 'ddddddd', '.ddddd.', '..ddd..', '.dd.dd.', 'd.....d'],
  gem: ['.bbbb.', 'bwwbbb', 'bwbbbb', '.bbbb.', '..bb..'],
};

export const thingDraws: Record<ThingKind, Draw> = {
  tiles(c, w, h, a, b, d) {
    // One ring of hand-painted tiles round the box, middle left open.
    const nx = Math.max(4, Math.round(w / Math.max(70, Math.min(w, h) / 8))), k = w / nx, ny = Math.max(4, Math.round(h / k)), kh = h / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      if (i && j && i < nx - 1 && j < ny - 1) continue;
      c.save(); c.translate(i * k + k / 2, j * kh + kh / 2); c.scale(k / 100, kh / 100); c.beginPath(); c.rect(-50, -50, 100, 100); c.clip(); c.fillStyle = d; c.fillRect(-50, -50, 100, 100);
      const odd = (i + j) % 2, corner = (i === 0 || i === nx - 1) && (j === 0 || j === ny - 1);
      if (odd && !corner) { for (let q = 0; q < 4; q++) at(c, 0, 0, (q / 4) * TAU, () => { dot(c, 50, 50, 34, a); dot(c, 50, 50, 25, d); dot(c, 50, 50, 15, b); }); for (let q = 0; q < 4; q++) at(c, 0, 0, (q / 4) * TAU, () => { petal(c, 42, 13); c.fillStyle = a; c.fill(); petal(c, 25, 5); c.fillStyle = d; c.fill(); }); dot(c, 0, 0, 8, b); }
      else { c.strokeStyle = a; c.lineWidth = 5; for (let q = 0; q < 4; q++) at(c, 0, 0, (q / 4) * TAU, () => { c.beginPath(); c.arc(50, 50, 40, Math.PI, Math.PI * 1.5); c.stroke(); dot(c, 50, 50, 13, a); }); for (let q = 0; q < 8; q++) at(c, 0, 0, (q / 8) * TAU, () => { petal(c, q % 2 ? 25 : 33, 8); c.fillStyle = q % 2 ? a : b; c.fill(); }); dot(c, 0, 0, 8, d); dot(c, 0, 0, 4.5, a); }
      c.strokeStyle = shade(d, -0.16); c.lineWidth = 2.4; c.strokeRect(-50, -50, 100, 100); c.restore();
    }
  },
  geometry(c, w, h, a, b, d) {
    // A grid of quarter circles, halves and rounds: plain shapes that seem to fit together by luck.
    const nx = Math.max(2, Math.round(w / 270)), k = w / nx, ny = Math.max(1, Math.round(h / k)), kh = h / ny, cols = [a, b, d, shade(a, 0.55), shade(b, 0.6)];
    const plan = [0, 2, 1, 4, 3, 1, 0, 2, 5, 0, 3, 1, 2, 4, 0, 5];
    for (let i = 0; i < nx * ny; i++) {
      const x = i % nx, y = Math.floor(i / nx), form = plan[(i * 5 + y * 3) % plan.length], q = (x * 3 + y * 5 + ((x * y) % 3)) % 4, back = cols[3 + ((x + y) % 2)], fore = cols[(x + y * 2) % 3], third = cols[(x + y * 2 + 1) % 3];
      c.save(); c.translate(x * k + k / 2, y * kh + kh / 2); c.scale(k / 100, kh / 100); c.beginPath(); c.rect(-50.3, -50.3, 100.6, 100.6); c.fillStyle = back; c.fill(); c.clip(); c.rotate((q * Math.PI) / 2);
      if (form === 0) dot(c, -50, -50, 100, fore);
      else if (form === 1) { dot(c, -50, 0, 50, fore); dot(c, 50, 0, 50, third); }
      else if (form === 2) { dot(c, 0, 0, 40, fore); dot(c, 0, 0, 17, back); }
      else if (form === 3) { dot(c, -50, -50, 100, fore); dot(c, -50, -50, 62, back); dot(c, -50, -50, 28, third); }
      else if (form === 4) { c.fillStyle = fore; c.beginPath(); c.moveTo(-50, 50); c.lineTo(50, 50); c.lineTo(50, -50); c.closePath(); c.fill(); dot(c, -18, -18, 17, third); }
      else { c.fillStyle = fore; for (let m = -2; m <= 2; m++) c.fillRect(-50, m * 20 - 5, 100, 10); }
      c.restore();
    }
  },
  'stained-glass'(c, w, h, a, b, d) {
    // A church window: a band of coloured panes follows the arch, the middle stays clear.
    const k = w * 0.105, R = w / 2, lead = '#2b2730', lw = Math.max(3, w * 0.0085), tones = [a, shade(b, 0.12), d, shade(a, 0.28), b, shade(d, 0.3)];
    const pane = (path: () => void, col: string) => { c.beginPath(); path(); c.closePath(); c.fillStyle = col; c.fill(); line(c, lead, lw); c.stroke(); };
    c.lineJoin = 'miter'; const arcs = 13;
    for (let i = 0; i < arcs; i++) { const q0 = Math.PI + (i / arcs) * Math.PI, q1 = Math.PI + ((i + 1) / arcs) * Math.PI; pane(() => { c.arc(R, R, R - lw, q0, q1); c.arc(R, R, R - k, q1, q0, true); }, tones[(i * 2) % 6]); at(c, R + Math.cos((q0 + q1) / 2) * (R - k * 0.52), R + Math.sin((q0 + q1) / 2) * (R - k * 0.52), 0, () => { dot(c, 0, 0, k * 0.2, i % 2 ? '#fff3cf' : shade(tones[(i * 2) % 6], 0.55)); line(c, lead, lw * 0.6); c.stroke(); }); }
    const rows = Math.max(3, Math.round((h - R - k) / (k * 1.7))), rh = (h - R - k) / rows;
    for (const s of [0, 1]) for (let i = 0; i < rows; i++) { const x = s ? w - k : lw, y = R + i * rh, bw = k - lw; pane(() => c.rect(x, y, bw, rh), tones[(i * 2 + s * 3 + 1) % 6]); pane(() => { c.moveTo(x + bw / 2, y + rh * 0.14); c.lineTo(x + bw * 0.86, y + rh / 2); c.lineTo(x + bw / 2, y + rh * 0.86); c.lineTo(x + bw * 0.14, y + rh / 2); }, shade(tones[(i * 2 + s * 3 + 3) % 6], 0.2)); }
    const cols = 7; for (let i = 0; i < cols; i++) pane(() => c.rect(lw + (i * (w - lw * 2)) / cols, h - k, (w - lw * 2) / cols, k - lw), tones[(i * 5 + 2) % 6]);
    // A small rose window sits under the point of the arch.
    const r = w * 0.115; c.translate(R, k + r * 1.25); for (let i = 0; i < 8; i++) at(c, 0, 0, (i / 8) * TAU, () => pane(() => { c.moveTo(0, 0); c.bezierCurveTo(r * 0.5, -r * 0.35, r * 0.42, -r * 0.95, 0, -r); c.bezierCurveTo(-r * 0.42, -r * 0.95, -r * 0.5, -r * 0.35, 0, 0); }, tones[i % 2 ? 0 : 4])); dot(c, 0, 0, r * 0.24, d); line(c, lead, lw * 0.8); c.stroke();
  },
  'envelope-flap'(c, w, h, a, b, d) {
    // The top flap of an envelope, lined, with a soft shadow under its fold.
    const tip = h * 0.93, path = (m: number) => { c.beginPath(); c.moveTo(-w * 0.02 + m * 1.4, -m * 0); c.lineTo(w * 0.455, tip - m * 1.2 - h * 0.035); c.quadraticCurveTo(w / 2, tip - m, w * 0.545, tip - m * 1.2 - h * 0.035); c.lineTo(w * 1.02 - m * 1.4, 0); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(20,10,20,0.32)'; c.shadowBlur = h * 0.05; c.shadowOffsetY = h * 0.018; path(0); c.fillStyle = a; c.fill(); c.restore();
    c.save(); path(0); c.clip(); const g = c.createLinearGradient(0, 0, 0, tip); g.addColorStop(0, shade(a, -0.14)); g.addColorStop(1, shade(a, 0.08)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // Lining: small sprigs in rows, faint enough to read as paper.
    c.globalAlpha *= 0.4; const k = w / 13; for (let y = 0, j = 0; y < h; y += k * 0.9, j++) for (let x = j % 2 ? k / 2 : 0; x < w + k; x += k) at(c, x, y, 0, () => { for (const q of [-0.7, 0, 0.7]) at(c, 0, 0, q, () => { petal(c, k * 0.3, k * 0.075); c.fillStyle = b; c.fill(); }); dot(c, 0, k * 0.07, k * 0.03, d); }); c.restore();
    path(w * 0.02); line(c, b, Math.max(2, w * 0.0028)); c.stroke();
  },
  'wax-seal'(c, w, h, a, b, d) {
    const s = Math.min(w, h), r = rng(9); c.translate(w / 2, h / 2);
    // Two sprigs tucked under the wax.
    for (const m of [-1, 1]) for (let i = 0; i < 6; i++) for (const k of [-1, 1]) at(c, m * s * (0.26 + i * 0.045), s * (0.05 + i * 0.012), m * (Math.PI / 2 + k * 0.7), () => leaf(c, s * (0.15 - i * 0.012), i % 2 ? d : shade(d, 0.2), shade(d, -0.3)));
    const R = s * 0.33, pts = Array.from({ length: 15 }, (_, i) => { const q = (i / 15) * TAU, k = R * (0.95 + r() * 0.15); return [Math.cos(q) * k, Math.sin(q) * k]; });
    const blob = () => { c.beginPath(); pts.forEach((p, i) => { const n = pts[(i + 1) % 15], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2; if (!i) { const l = pts[14]; c.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], mx, my); }); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(20,10,20,0.4)'; c.shadowBlur = s * 0.03; c.shadowOffsetY = s * 0.014; blob(); c.fillStyle = a; c.fill(); c.restore();
    const g = c.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.05, 0, 0, R * 1.1); g.addColorStop(0, shade(a, 0.4)); g.addColorStop(0.45, a); g.addColorStop(1, shade(a, -0.35)); blob(); c.fillStyle = g; c.fill();
    dot(c, 0, s * 0.006, R * 0.74, shade(a, -0.3)); dot(c, 0, 0, R * 0.72, shade(a, -0.06)); line(c, shade(a, 0.3), R * 0.025); c.beginPath(); c.arc(0, 0, R * 0.62, 0, TAU); c.stroke();
    at(c, 0, R * 0.12, 0, () => { heart(c, R * 0.62, shade(a, -0.42)); c.translate(-R * 0.018, -R * 0.03); heart(c, R * 0.6, b); });
  },
  plane(c, w, h, a, b, d, t) {
    // A paper-thin plane, the looping line it left, and a heart where it set out.
    const at2 = (u: number): [number, number] => { const loop = Math.max(0, 1 - Math.abs(u - 0.46) / 0.2), q = (u - 0.26) / 0.4; return u > 0.26 && u < 0.66 ? [w * (0.1 + u * 0.72) + Math.sin(q * TAU) * h * 0.26 * Math.min(1, loop * 3), h * (0.66 - 0.18 * u) - (1 - Math.cos(q * TAU)) * h * 0.24] : [w * (0.1 + u * 0.72), h * (0.66 - 0.18 * u + 0.09 * Math.sin(u * 9))]; };
    for (let i = 1; i < 74; i++) { const [x, y] = at2(i / 76); if (i % 2) dot(c, x, y, h * 0.013, b); }
    at(c, w * 0.09, h * 0.68, 0, () => heart(c, h * 0.17, d));
    const [x, y] = at2(1); at(c, x + h * 0.08, y + Math.sin(t * 2) * h * 0.012, -0.16, () => { const s = h * 0.42;
      c.fillStyle = shade(a, -0.22); c.beginPath(); c.moveTo(-s * 0.1, 0); c.lineTo(-s * 0.42, -s * 0.52); c.lineTo(-s * 0.26, -s * 0.52); c.lineTo(s * 0.22, 0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-s * 0.72, -s * 0.34); c.lineTo(-s * 0.56, -s * 0.34); c.lineTo(-s * 0.38, -s * 0.06); c.quadraticCurveTo(s * 0.2, -s * 0.12, s * 0.5, -s * 0.06); c.quadraticCurveTo(s * 0.68, 0, s * 0.5, s * 0.07); c.quadraticCurveTo(0, s * 0.13, -s * 0.56, s * 0.06); c.closePath(); c.fillStyle = a; c.fill();
      c.fillStyle = shade(a, -0.32); c.beginPath(); c.moveTo(s * 0.12, s * 0.02); c.lineTo(-s * 0.34, s * 0.5); c.lineTo(-s * 0.18, s * 0.5); c.lineTo(s * 0.32, s * 0.02); c.closePath(); c.fill(); for (let i = 0; i < 6; i++) dot(c, s * (0.32 - i * 0.12), -s * 0.035, s * 0.018, shade(a, 0.75)); });
  },
  digger(c, w, h, a, b, d, t) {
    const s = Math.min(w / 1.45, h), dig = Math.sin(t * 1.2) * 0.05; c.translate(w / 2 - s * 0.72, h - s); c.scale(s, s);
    // Heap of earth, then the arm, then the machine in front.
    c.beginPath(); c.moveTo(-0.02, 1); c.quadraticCurveTo(0.08, 0.82, 0.2, 0.84); c.quadraticCurveTo(0.34, 0.8, 0.44, 1); c.closePath(); c.fillStyle = shade(b, -0.1); c.fill(); for (const [x, y] of [[0.12, 0.93], [0.24, 0.9], [0.31, 0.95]]) dot(c, x, y, 0.016, shade(b, 0.3));
    at(c, 0.86, 0.62, dig, () => { line(c, shade(a, -0.12), 0.085); c.beginPath(); c.moveTo(0, 0); c.lineTo(-0.2, -0.42); c.lineTo(-0.46, -0.3); c.stroke(); line(c, a, 0.05); c.stroke(); line(c, d, 0.018); c.beginPath(); c.moveTo(0.02, -0.1); c.lineTo(-0.15, -0.3); c.stroke(); for (const [x, y] of [[0, 0], [-0.2, -0.42], [-0.46, -0.3]]) { dot(c, x, y, 0.034, d); dot(c, x, y, 0.014, shade(a, 0.5)); }
      at(c, -0.46, -0.3, dig * 2, () => { line(c, shade(a, -0.12), 0.055); c.beginPath(); c.moveTo(0, 0); c.lineTo(-0.07, 0.2); c.stroke(); c.translate(-0.07, 0.2); c.beginPath(); c.moveTo(-0.1, -0.03); c.lineTo(0.1, -0.03); c.quadraticCurveTo(0.12, 0.17, -0.02, 0.18); c.quadraticCurveTo(-0.13, 0.17, -0.17, 0.09); c.closePath(); c.fillStyle = d; c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-0.17 + i * 0.035, 0.09 + i * 0.03); c.lineTo(-0.215 + i * 0.03, 0.125 + i * 0.03); c.lineTo(-0.14 + i * 0.035, 0.12 + i * 0.028); c.closePath(); c.fill(); } }); });
    box(c, 0.66, 0.66, 0.74, 0.1, d, 0.03); box(c, 0.74, 0.45, 0.66, 0.23, a, [0.05, 0.09, 0.03, 0.03]); box(c, 0.74, 0.6, 0.66, 0.035, shade(a, -0.2)); box(c, 0.86, 0.2, 0.3, 0.3, a, [0.06, 0.04, 0, 0]); box(c, 0.9, 0.245, 0.215, 0.2, '#d9f0f7', 0.025); c.save(); c.globalAlpha *= 0.7; c.beginPath(); c.moveTo(0.93, 0.42); c.lineTo(1.04, 0.26); c.lineTo(1.08, 0.26); c.lineTo(0.97, 0.42); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.restore();
    for (let i = 0; i < 4; i++) box(c, 1.22 + i * 0.038, 0.5, 0.018, 0.07, d, 0.006); box(c, 1.25, 0.36, 0.035, 0.1, d, 0.01); dot(c, 1.0, 0.185, 0.026, b);
    box(c, 0.6, 0.78, 0.86, 0.21, d, 0.105); box(c, 0.635, 0.812, 0.79, 0.146, shade(d, 0.28), 0.073); for (let i = 0; i < 5; i++) { dot(c, 0.71 + i * 0.16, 0.885, 0.055, d); dot(c, 0.71 + i * 0.16, 0.885, 0.026, a); }
  },
  hazard(c, w, h, a, b) {
    // Slanted warning tape for edges and bands.
    c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; const k = h * 0.75;
    for (let x = -h - k; x < w + k; x += k * 2) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + k, 0); c.lineTo(x + k, h); c.closePath(); c.fill(); }
  },
  'soccer-ball'(c, w, h, a, b, _d, t) {
    const r = Math.min(w, h) * 0.48; c.translate(w / 2, h / 2); c.rotate(-0.2 + Math.sin(t) * 0.05);
    dot(c, 0, 0, r, a); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    // Seen square on to one black patch: a seam leaves each of its corners and meets the point of the next patch.
    c.lineJoin = 'round'; c.fillStyle = b; line(c, b, r * 0.035);
    c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(Math.sin((i / 5) * TAU) * r * 0.33, -Math.cos((i / 5) * TAU) * r * 0.33); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++) at(c, 0, 0, (i / 5) * TAU, () => {
      c.beginPath(); c.moveTo(0, -r * 0.33); c.lineTo(0, -r * 0.65); c.stroke();
      c.beginPath(); c.moveTo(0, -r * 0.65); c.lineTo(r * 0.27, -r * 0.79); c.lineTo(r * 0.2, -r * 1.05); c.lineTo(-r * 0.2, -r * 1.05); c.lineTo(-r * 0.27, -r * 0.79); c.closePath(); c.fill(); c.stroke();
      const q = TAU / 5; c.beginPath(); c.moveTo(r * 0.27, -r * 0.79); c.lineTo(Math.sin(q) * r * 0.79 - Math.cos(q) * r * 0.27, -Math.cos(q) * r * 0.79 - Math.sin(q) * r * 0.27); c.stroke();
    });
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
    line(c, b, r * 0.03); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  },
  pixels(c, w, h, a, b, d, t) {
    const s = Math.min(w / 1.9, h), key: Record<string, string> = { a, b, d, w: '#ffffff', k: '#1b1626' };
    const put = (name: keyof typeof SPRITES, x: number, y: number, px: number, i: number) => { const rows = SPRITES[name], u = Math.max(1, px * s), hop = Math.floor((t * 2 + i) % 2) * u; rows.forEach((row, j) => [...row].forEach((ch, k) => { if (ch === '.') return; c.fillStyle = key[ch]; c.fillRect(x * w - (row.length * u) / 2 + k * u, y * h - (rows.length * u) / 2 + j * u - hop, u + 0.6, u + 0.6); })); };
    put('monster', 0.5, 0.5, 0.056, 0); put('heart', 0.14, 0.3, 0.026, 1); put('heart', 0.27, 0.2, 0.018, 0); put('coin', 0.84, 0.26, 0.024, 1); put('star', 0.12, 0.76, 0.026, 0); put('key', 0.86, 0.72, 0.027, 0); put('gem', 0.72, 0.14, 0.02, 1);
    const r = rng(41); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, u = s * 0.012; if (Math.abs(x / w - 0.5) < 0.2 && Math.abs(y / h - 0.5) < 0.36) continue; c.fillStyle = [a, b, d][i % 3]; c.fillRect(x, y, u, u); }
  },
  'ice-cream'(c, w, h, a, b, d, t) {
    const s = Math.min(w / 0.62, h), x = w / 2, y = h / 2 + s * 0.49;
    c.save(); c.beginPath(); c.moveTo(x - s * 0.2, y - s * 0.52); c.lineTo(x + s * 0.2, y - s * 0.52); c.lineTo(x + s * 0.02, y - s * 0.01); c.quadraticCurveTo(x, y + s * 0.01, x - s * 0.02, y - s * 0.01); c.closePath(); c.fillStyle = '#e3a55c'; c.fill(); c.clip(); line(c, '#c4823a', s * 0.008); for (let i = -9; i < 10; i++) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x + i * s * 0.062 - m * s * 0.3, y); c.lineTo(x + i * s * 0.062 + m * s * 0.05, y - s * 0.58); c.stroke(); } c.fillStyle = 'rgba(90,40,10,0.2)'; c.fillRect(0, y - s * 0.52, w, s * 0.05); c.restore();
    const scoop = (yy: number, r: number, col: string, seed: number) => { const q = rng(seed), base = yy + r * 0.62; c.beginPath(); c.arc(x, yy, r, Math.PI * 0.96, Math.PI * 2.04); c.lineTo(x + r * 1.1, base); const n = 7; for (let i = 0; i < n; i++) { const x1 = x + r * 1.1 - ((i + 1) / n) * r * 2.2, drop = r * (0.12 + q() * 0.34); c.quadraticCurveTo(x1 + (r * 2.2) / n / 2, base + drop, x1, base); } c.closePath(); const g = c.createRadialGradient(x - r * 0.4, yy - r * 0.45, r * 0.1, x, yy, r * 1.25); g.addColorStop(0, shade(col, 0.42)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.12)); c.fillStyle = g; c.fill(); };
    scoop(y - s * 0.585, s * 0.2, a, 4); scoop(y - s * 0.765, s * 0.175, b, 7);
    for (let i = 0; i < 15; i++) { const q = i * 2.4, r = s * 0.148 * Math.sqrt((i + 0.5) / 15); at(c, x + Math.cos(q) * r, y - s * 0.8 + Math.sin(q) * r * 0.72, q, () => box(c, -s * 0.014, -s * 0.004, s * 0.028, s * 0.008, [d, '#ffffff', shade(a, -0.1)][i % 3], s * 0.004)); }
    line(c, shade(d, -0.45), s * 0.007); c.beginPath(); c.moveTo(x + s * 0.02, y - s * 0.945); c.quadraticCurveTo(x + s * 0.05, y - s * (1.0 + Math.sin(t) * 0.002), x + s * 0.1, y - s * 0.985); c.stroke(); dot(c, x + s * 0.015, y - s * 0.93, s * 0.04, d); dot(c, x, y - s * 0.945, s * 0.01, '#ffffffcc');
  },
  candles(c, w, h, a, b, d, t) {
    // A crowd of birthday candles along the bottom edge, all lit.
    const n = Math.max(4, Math.round(w / 118)), r = rng(35), k = Math.min(w / n, h * 0.2);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = u * w, side = Math.abs(u - 0.5) * 2, ht = h * (0.36 + 0.3 * side ** 1.3 + r() * 0.12), cw = k * 0.36, top = h - ht, col = [a, b, d][i % 3], pale = shade(col, 0.55), flick = Math.sin(t * 9 + i * 2.1) * 0.06 + Math.sin(t * 14 + i) * 0.03;
      const g = c.createRadialGradient(x, top - k * 0.55, 0, x, top - k * 0.55, k * 1.25); g.addColorStop(0, '#ffc85c99'); g.addColorStop(1, clear('#ffc85c')); c.fillStyle = g; c.fillRect(x - k * 1.25, top - k * 1.8, k * 2.5, k * 2.5);
      c.save(); c.beginPath(); c.roundRect(x - cw / 2, top, cw, ht + 20, [cw * 0.28, cw * 0.28, 0, 0]); c.fillStyle = col; c.fill(); c.clip();
      if (i % 3 === 0) for (let y = top - cw; y < h + cw; y += cw * 0.95) { c.beginPath(); c.moveTo(x - cw, y + cw * 0.9); c.lineTo(x + cw, y - cw * 0.3); c.lineTo(x + cw, y + cw * 0.1); c.lineTo(x - cw, y + cw * 1.3); c.closePath(); c.fillStyle = pale; c.fill(); }
      else if (i % 3 === 1) for (let y = top + cw * 0.6, j = 0; y < h; y += cw * 0.62, j++) dot(c, x + (j % 2 ? 0.2 : -0.2) * cw, y, cw * 0.12, pale);
      else { c.fillStyle = pale; for (const m of [-0.28, 0.12]) c.fillRect(x + m * cw, top, cw * 0.16, ht); }
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + cw * 0.28, top, cw, ht); c.restore();
      line(c, '#4a3730', Math.max(2, k * 0.03)); c.beginPath(); c.moveTo(x, top); c.lineTo(x, top - k * 0.16); c.stroke();
      at(c, x, top - k * 0.1, flick, () => { petal(c, k * 0.78, k * 0.3); c.fillStyle = '#ff9d2e'; c.fill(); petal(c, k * 0.52, k * 0.19); c.fillStyle = '#ffd75e'; c.fill(); petal(c, k * 0.28, k * 0.1); c.fillStyle = '#fff8dc'; c.fill(); });
    }
  },
  vinyl(c, w, h, a, b, d, t) {
    const r = Math.min(w, h) / 2; c.translate(w / 2, h / 2);
    dot(c, 0, 0, r, d); for (let i = 0; i < 26; i++) { line(c, i % 6 === 5 ? shade(d, -0.45) : shade(d, 0.13), r * (i % 6 === 5 ? 0.012 : 0.004)); c.beginPath(); c.arc(0, 0, r * (0.43 + i * 0.0212), 0, TAU); c.stroke(); }
    // Light catches the grooves in two opposite wedges.
    c.save(); c.beginPath(); c.arc(0, 0, r * 0.985, 0, TAU); c.arc(0, 0, r * 0.4, 0, TAU, true); c.clip(); for (const q of [-0.75, -0.75 + Math.PI]) for (const [spread, alpha] of [[0.34, 0.1], [0.2, 0.12], [0.08, 0.16]]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, q - spread, q + spread); c.closePath(); c.fillStyle = `rgba(255,255,255,${alpha})`; c.fill(); } c.restore();
    c.rotate(t * 1.4); dot(c, 0, 0, r * 0.37, a); c.save(); c.beginPath(); c.arc(0, 0, r * 0.37, 0, TAU); c.clip(); c.fillStyle = b; c.fillRect(-r, 0, r * 2, r); c.restore(); line(c, shade(a, 0.5), r * 0.008); c.beginPath(); c.arc(0, 0, r * 0.32, 0, TAU); c.stroke(); for (let i = 0; i < 3; i++) box(c, -r * 0.15, r * (0.12 + i * 0.05), r * 0.3 - (i === 2 ? r * 0.1 : 0), r * 0.018, shade(b, 0.6), r * 0.009); at(c, 0, -r * 0.19, 0, () => star(c, r * 0.07, 5, 0.42, shade(a, 0.7))); dot(c, 0, 0, r * 0.03, shade(d, 0.75));
  },
  burst(c, w, h, a, b, d) {
    // Comic-book bang: a jagged cloud with a printed-dot shadow.
    const n = 17, r = rng(26), spikes = Array.from({ length: n * 2 }, (_, i) => { const q = (i / (n * 2)) * TAU - Math.PI / 2, k = i % 2 ? 0.74 + r() * 0.05 : 0.9 + r() * 0.1; return [Math.cos(q) * k, Math.sin(q) * k]; });
    const path = (k: number, dx = 0, dy = 0) => { c.beginPath(); for (const [x, y] of spikes) c.lineTo(w / 2 + dx + (x * k * w) / 2, h / 2 + dy + (y * k * h) / 2); c.closePath(); }, u = Math.min(w, h);
    c.lineJoin = 'miter'; path(0.97, u * 0.025, u * 0.03); c.fillStyle = d; c.fill(); path(0.97); c.fillStyle = b; c.fill(); line(c, d, u * 0.013); c.stroke();
    path(0.84); c.fillStyle = a; c.fill(); c.save(); c.clip(); const g = u * 0.034; c.fillStyle = shade(b, 0.25); for (let y = h, j = 0; y > h * 0.52; y -= g * 0.86, j++) for (let x = j % 2 ? g / 2 : 0; x < w; x += g) { c.beginPath(); c.arc(x, y, g * 0.44 * ((y / h - 0.52) / 0.48) ** 0.8, 0, TAU); c.fill(); } c.restore(); path(0.84); line(c, d, u * 0.008); c.stroke();
  },
};
