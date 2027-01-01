import { at, bloom, clear, daisy, dot, heart, leaf, line, petal, rose, sprig, star, TAU, type Ctx, type Draw } from './brushes';
import { shade } from './finish';
import { rng } from './motion';

/** Second set of decorations: party, wedding, baby and holiday art for the English card catalogue. */
export const ART = [
  'wreath', 'eucalyptus', 'palm', 'pine', 'snowflakes', 'fireworks', 'disco', 'gift', 'party-hat', 'toast', 'coupe', 'rainbow',
  'clouds', 'sun', 'dino', 'rocket', 'crown', 'bear', 'waves', 'lights', 'bow', 'scallop', 'ticket', 'grad-cap', 'house',
  'lemons', 'pumpkin', 'daisies', 'blobs', 'deco', 'butterflies', 'baubles', 'sprinkles', 'wash', 'vine', 'grill', 'roses', 'ghost',
] as const;
export type ArtKind = (typeof ART)[number];

const cloud = (c: Ctx, w: number, fill: string) => {
  c.fillStyle = fill; c.beginPath();
  for (const [x, y, r] of [[-0.3, 0, 0.17], [-0.1, -0.1, 0.23], [0.15, -0.05, 0.2], [0.34, 0.03, 0.14]]) { c.moveTo(x * w + r * w, y * w); c.arc(x * w, y * w, r * w, 0, TAU); }
  c.rect(-0.3 * w, 0, 0.64 * w, 0.17 * w); c.fill();
};
const flute = (c: Ctx, h: number, glass: string, drink: string, bubble: string, t: number) => {
  const w = h * 0.15;
  const bowl = new Path2D(); bowl.moveTo(-w, -h * 0.9); bowl.quadraticCurveTo(-w * 1.15, -h * 0.4, 0, -h * 0.32); bowl.quadraticCurveTo(w * 1.15, -h * 0.4, w, -h * 0.9); bowl.closePath();
  c.save(); c.clip(bowl); c.fillStyle = drink; c.fillRect(-w * 2, -h * 0.78, w * 4, h); for (let i = 0; i < 9; i++) dot(c, Math.sin(i * 2.4) * w * 0.6, -h * (0.36 + ((i * 0.047 + t * 0.06) % 0.4)), h * 0.01, bubble); c.restore();
  line(c, glass, h * 0.014); c.stroke(bowl); c.beginPath(); c.moveTo(0, -h * 0.32); c.lineTo(0, 0); c.moveTo(-w, 0); c.lineTo(w, 0); c.stroke();
};

export const artDraws: Record<ArtKind, Draw> = {
  wreath(c, w, h, a, b, d, t) {
    const R = Math.min(w, h) / 2, r = R * 0.8, rand = rng(11);
    c.translate(w / 2, h / 2);
    line(c, d, R * 0.008); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    for (let i = 0; i < 84; i++) { const q = (i / 84) * TAU, lush = 0.75 + 0.45 * Math.cos(q - 2.3) ** 2; at(c, Math.cos(q) * r, Math.sin(q) * r, q + [0.5, 2.5, 1.2, 2.0][i % 4] + Math.sin(t + i) * 0.03, () => leaf(c, R * (0.17 + rand() * 0.1) * lush, i % 7 === 2 ? shade(d, 0.35) : i % 3 ? d : shade(d, -0.18), shade(d, -0.3))); }
    // Flowers gather in two loose groups, so the ring has a rhythm instead of a repeat.
    for (const [q, k] of [[2.2, 0.17], [2.55, 0.125], [1.88, 0.12], [2.83, 0.085], [1.62, 0.08], [-0.85, 0.145], [-1.17, 0.1], [-0.56, 0.1], [-0.34, 0.065]]) at(c, Math.cos(q) * r, Math.sin(q) * r, q, () => rose(c, R * k, a, b));
    for (let i = 0; i < 18; i++) { const q = 1.4 + i * 0.095 + (i > 9 ? 2.6 : 0); dot(c, Math.cos(q) * r * (i % 2 ? 1.12 : 0.89), Math.sin(q) * r * (i % 2 ? 1.12 : 0.89), R * 0.013, a); }
  },
  eucalyptus(c, w, h, a, b, d, t) {
    // Greenery hanging from the top edge, longest at the sides.
    const n = Math.max(9, Math.round(w / 62)), r = rng(4);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), side = Math.abs(u - 0.5) * 2, len = h * (0.24 + 0.68 * side ** 1.7) * (0.82 + r() * 0.3);
      at(c, u * w, -6, Math.PI + (0.5 - u) * 0.3 + Math.sin(t * 0.9 + i) * 0.015, () => {
        line(c, d, 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke();
        for (let k = 1, m = Math.round(len / 34); k <= m; k++) for (const s of [-1, 1]) at(c, s * 15, (-len * k) / m, s * 0.5, () => { c.beginPath(); c.ellipse(0, 0, 11 + (1 - k / m) * 10, 16 + (1 - k / m) * 9, 0, 0, TAU); c.fillStyle = [a, d, b][(i + k + (s > 0 ? 1 : 0)) % 3]; c.fill(); });
      });
    }
  },
  palm(c, w, h, a, b, d, t) {
    const s = Math.min(w, h);
    const frond = (len: number, col: string) => { line(c, col, len * 0.018); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.1, -len * 0.5, 0, -len); c.stroke(); for (let i = 1; i < 15; i++) for (const k of [-1, 1]) at(c, len * 0.18 * (i / 15) * (1 - i / 15), (-len * i) / 15, k * (1.15 - i * 0.045), () => { petal(c, len * 0.36 * Math.sin((i / 15) * 2.6 + 0.35), len * 0.03); c.fillStyle = col; c.fill(); }); };
    for (let i = 0; i < 6; i++) at(c, 0, 0, Math.PI / 2 + (i / 5) * (Math.PI / 2) + Math.sin(t * 0.8 + i) * 0.012, () => frond(s * (i % 2 ? 0.78 : 0.96), [d, a, b][i % 3]));
  },
  pine(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), r = rng(8);
    const bough = (len: number, col: string) => { line(c, col, len * 0.012); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke(); line(c, col, len * 0.009); for (let i = 1; i < 34; i++) for (const k of [-1, 1]) { const y = (-len * i) / 34, l = len * 0.2 * (1.1 - i / 40); c.beginPath(); c.moveTo(0, y); c.lineTo(k * l * 0.75, y - l * 0.7); c.stroke(); } };
    for (let i = 0; i < 7; i++) at(c, 0, 0, Math.PI / 2 + (i / 6) * (Math.PI / 2) + Math.sin(t * 0.7 + i) * 0.01, () => bough(s * (0.66 + r() * 0.32), i % 2 ? d : b));
    for (const [x, y, k] of [[0.2, 0.2, 1], [0.27, 0.15, 0.85], [0.16, 0.28, 0.85], [0.47, 0.12, 0.7], [0.12, 0.5, 0.7], [0.42, 0.36, 0.75], [0.36, 0.42, 0.65]]) { dot(c, x * s, y * s, s * 0.034 * k, a); dot(c, x * s - s * 0.01 * k, y * s - s * 0.01 * k, s * 0.008 * k, '#ffffffaa'); }
  },
  snowflakes(c, w, h, a, b, d, t) {
    const r = rng(17), n = Math.min(60, Math.max(8, Math.round((w * h) / 26000)));
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, k = Math.min(w, h) * (0.012 + r() ** 2 * 0.055), col = [a, b, d][i % 3];
      at(c, x, y, r() * 2 + t * 0.15, () => { if (k < 14) return dot(c, 0, 0, k * 0.4, col); line(c, col, Math.max(1.4, k * 0.075)); for (let q = 0; q < 6; q++) at(c, 0, 0, (q / 6) * TAU, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -k); for (const f of [0.45, 0.72]) { c.moveTo(-k * 0.24, -k * (f + 0.2)); c.lineTo(0, -k * f); c.lineTo(k * 0.24, -k * (f + 0.2)); } c.stroke(); }); });
    }
  },
  fireworks(c, w, h, a, b, d, t) {
    const s = Math.min(w, h * 1.6);
    const burst = (x: number, y: number, R: number, col: string, tip: string, seed: number) => at(c, x * w, y * h, seed, () => {
      const g = 1 + Math.sin(t * 1.6 + seed) * 0.04, n = Math.round(18 + R * 40);
      for (let i = 0; i < n; i++) at(c, 0, 0, (i / n) * TAU, () => { const l = s * R * (i % 2 ? 1 : 0.68) * g; const q = c.createLinearGradient(0, -l * 0.15, 0, -l); q.addColorStop(0, clear(col)); q.addColorStop(1, col); c.strokeStyle = q; c.lineWidth = s * 0.0042; c.beginPath(); c.moveTo(0, -l * 0.18); c.lineTo(0, -l); c.stroke(); dot(c, 0, -l * 1.05, s * (i % 2 ? 0.0065 : 0.0045), i % 2 ? tip : col); });
    });
    burst(0.28, 0.42, 0.25, a, b, 1); burst(0.76, 0.3, 0.19, b, d, 2.3); burst(0.6, 0.74, 0.13, d, a, 3.1); burst(0.08, 0.82, 0.1, b, a, 4.4); burst(0.94, 0.72, 0.11, a, d, 5.2);
  },
  disco(c, w, h, a, b, d, t) {
    const r = Math.min(w / 2, h * 0.36), x = w / 2, y = h - r * 1.06;
    line(c, d, r * 0.03); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r); c.stroke();
    c.fillStyle = d; c.beginPath(); c.roundRect(x - r * 0.13, y - r * 1.12, r * 0.26, r * 0.16, r * 0.04); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = d; c.fillRect(x - r, y - r, r * 2, r * 2);
    const rows = 13, rand = rng(6);
    for (let i = 0; i < rows; i++) {
      const v = ((i + 0.5) / rows - 0.5) * Math.PI, yy = Math.sin(v) * r, rr = Math.cos(v) * r, n = Math.max(4, Math.round(Math.cos(v) * 13));
      for (let k = 0; k < n; k++) { const u0 = ((k + (t * 0.25) % 1) / n - 0.5) * Math.PI, u1 = u0 + (Math.PI / n) * 0.86, x0 = Math.sin(Math.max(-1.57, u0)) * rr, x1 = Math.sin(Math.min(1.57, u1)) * rr, lit = rand(); c.fillStyle = lit > 0.86 ? '#ffffff' : lit > 0.5 ? a : b; c.globalAlpha = lit > 0.86 ? 0.95 : 0.55 + lit * 0.45; c.fillRect(x + x0, y + yy - (r / rows) * 0.78, Math.max(0.5, x1 - x0), (r / rows) * 1.6); }
    }
    c.restore();
    for (const [dx, dy, k] of [[-0.55, -0.6, 0.3], [0.95, -0.25, 0.22], [-1.02, 0.35, 0.18]]) at(c, x + dx * r, y + dy * r, 0, () => star(c, r * k * (1 + Math.sin(t * 3 + dx * 9) * 0.12), 4, 0.12, '#ffffff'));
  },
  gift(c, w, h, a, b, d) {
    const s = Math.min(w, h), x = w / 2, y = h * 0.97;
    c.fillStyle = a; c.beginPath(); c.roundRect(x - s * 0.36, y - s * 0.52, s * 0.72, s * 0.52, s * 0.02); c.fill();
    c.fillStyle = d; c.beginPath(); c.roundRect(x - s * 0.41, y - s * 0.65, s * 0.82, s * 0.17, s * 0.025); c.fill();
    c.fillStyle = b; c.fillRect(x - s * 0.06, y - s * 0.65, s * 0.12, s * 0.65);
    for (const k of [-1, 1]) at(c, x, y - s * 0.65, k * 0.95, () => { petal(c, s * 0.34, s * 0.16); c.fillStyle = b; c.fill(); petal(c, s * 0.22, s * 0.07); c.fillStyle = d; c.fill(); });
    dot(c, x, y - s * 0.67, s * 0.055, b);
  },
  'party-hat'(c, w, h, a, b, d) {
    const s = Math.min(w / 0.8, h), x = w / 2, y = h * 0.95;
    c.save(); c.beginPath(); c.moveTo(x, y - s * 0.78); c.lineTo(x + s * 0.33, y - s * 0.05); c.quadraticCurveTo(x, y + s * 0.07, x - s * 0.33, y - s * 0.05); c.closePath(); c.fillStyle = a; c.fill(); c.clip();
    for (let i = 0; i < 6; i++) at(c, x, y - s * 0.72 + i * s * 0.17, -0.42, () => { c.fillStyle = i % 2 ? d : b; c.fillRect(-s, 0, s * 2, s * 0.055); });
    c.restore();
    for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; dot(c, x + u * s * 0.68, y - s * 0.035 + (0.25 - u * u) * s * 0.16, s * 0.048, i % 2 ? d : b); }
    for (let i = 0; i < 16; i++) at(c, x, y - s * 0.79, (i / 16) * TAU, () => { petal(c, s * 0.13, s * 0.025); c.fillStyle = i % 2 ? b : d; c.fill(); });
  },
  toast(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), k = Math.sin(t * 1.5) * 0.02;
    at(c, w * 0.31, h * 0.98, 0.2 + k, () => flute(c, s * 0.86, d, a, '#ffffffcc', t)); at(c, w * 0.69, h * 0.98, -0.2 - k, () => flute(c, s * 0.86, d, a, '#ffffffcc', t + 3));
    for (const [x, y, r] of [[0.5, 0.05, 0.06], [0.4, 0.0, 0.025], [0.61, 0.01, 0.03], [0.5, -0.05, 0.02]]) at(c, x * w, y * h + s * 0.06, 0, () => star(c, s * r, 4, 0.18, b));
  },
  coupe(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), x = w / 2, y = h * 0.97;
    c.save(); c.beginPath(); c.moveTo(x - s * 0.36, y - s * 0.8); c.bezierCurveTo(x - s * 0.34, y - s * 0.46, x + s * 0.34, y - s * 0.46, x + s * 0.36, y - s * 0.8); c.closePath(); c.clip(); c.fillStyle = a; c.fillRect(0, y - s * 0.73, w, s); for (let i = 0; i < 8; i++) dot(c, x + Math.sin(i * 2.1) * s * 0.18, y - s * (0.56 + ((i * 0.05 + t * 0.03) % 0.15)), s * 0.01, '#ffffff99'); c.restore();
    line(c, d, s * 0.014); c.beginPath(); c.moveTo(x - s * 0.36, y - s * 0.8); c.bezierCurveTo(x - s * 0.34, y - s * 0.42, x + s * 0.34, y - s * 0.42, x + s * 0.36, y - s * 0.8); c.closePath(); c.moveTo(x, y - s * 0.52); c.lineTo(x, y); c.moveTo(x - s * 0.17, y); c.lineTo(x + s * 0.17, y); c.stroke();
    at(c, x + s * 0.24, y - s * 0.82, 0, () => { dot(c, 0, 0, s * 0.115, b); dot(c, 0, 0, s * 0.092, '#fff8e6'); for (let i = 0; i < 8; i++) at(c, 0, 0, (i / 8) * TAU, () => { petal(c, s * 0.085, s * 0.026); c.fillStyle = b; c.fill(); }); });
  },
  rainbow(c, w, h, a, b, d) {
    const R = Math.min(w / 2, h * 0.9) * 0.88, x = w / 2, y = h * 0.92, k = R * 0.135;
    [a, b, d, a, b].forEach((col, i) => { c.save(); if (i > 2) c.globalAlpha *= 0.55; line(c, col, k * 0.8); c.lineCap = 'butt'; c.beginPath(); c.arc(x, y - R * 0.05, R - i * k, Math.PI, 0); c.stroke(); c.restore(); });
    for (const s of [-1, 1]) at(c, x + s * R * 0.74, y - R * 0.06, 0, () => cloud(c, R * 0.72, '#ffffff'));
  },
  clouds(c, w, h, a, b, d, t) {
    for (const [x, y, k, i] of [[0.16, 0.3, 0.3, 0], [0.84, 0.22, 0.34, 1], [0.5, 0.62, 0.24, 2], [0.04, 0.78, 0.26, 1], [0.95, 0.8, 0.28, 0]]) at(c, x * w + Math.sin(t * 0.5 + i) * w * 0.012, y * h, 0, () => cloud(c, k * w, [a, b, d][i]));
  },
  sun(c, w, h, a, b, d) {
    // Half sun on a horizon, 1970s style bands.
    const R = Math.min(w / 2, h);
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    [d, b, a, d, b].forEach((col, i) => dot(c, w / 2, h, R * (1 - i * 0.16), col)); c.restore();
  },
  dino(c, w, h, a, b, d, t) {
    const s = Math.min(w / 1.25, h), nod = Math.sin(t * 1.5) * 0.02;
    c.translate(w / 2 - s * 0.62, h - s * 0.98); c.scale(s, s); c.fillStyle = a;
    // Long-necked friend: body, neck and tail as one soft outline.
    c.beginPath(); c.moveTo(0.01, 0.6); c.bezierCurveTo(0.16, 0.66, 0.22, 0.5, 0.36, 0.44); c.bezierCurveTo(0.52, 0.36, 0.72, 0.42, 0.8, 0.3);
    c.bezierCurveTo(0.86, 0.2, 0.84 + nod, 0.02, 1.0 + nod, 0.02); c.bezierCurveTo(1.14 + nod, 0.02, 1.2 + nod, 0.1, 1.19 + nod, 0.16); c.bezierCurveTo(1.18 + nod, 0.22, 1.06, 0.2, 1.02, 0.24);
    c.bezierCurveTo(0.98, 0.36, 1.02, 0.52, 0.92, 0.66); c.bezierCurveTo(0.9, 0.76, 0.91, 0.86, 0.91, 0.96); c.lineTo(0.77, 0.96); c.lineTo(0.75, 0.8); c.bezierCurveTo(0.66, 0.84, 0.56, 0.84, 0.48, 0.8); c.lineTo(0.47, 0.96); c.lineTo(0.33, 0.96); c.lineTo(0.31, 0.72); c.bezierCurveTo(0.2, 0.76, 0.06, 0.72, 0.01, 0.6); c.fill();
    c.fillStyle = b; for (const [x, y, r] of [[0.4, 0.45, 0.045], [0.51, 0.405, 0.05], [0.62, 0.385, 0.05], [0.73, 0.35, 0.045], [0.815, 0.25, 0.036], [0.85, 0.14, 0.03]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.globalCompositeOperation = 'destination-over'; c.fill(); c.globalCompositeOperation = 'source-over'; }
    for (const [x, y, r] of [[0.46, 0.58, 0.035], [0.6, 0.54, 0.045], [0.74, 0.58, 0.032], [0.56, 0.68, 0.026], [0.68, 0.68, 0.03]]) dot(c, x, y, r, b);
    dot(c, 1.06 + nod, 0.095, 0.02, d); dot(c, 1.066 + nod, 0.089, 0.007, '#ffffff'); c.strokeStyle = d; c.lineWidth = 0.009; c.beginPath(); c.arc(1.12 + nod, 0.12, 0.035, 0.5, 2.2); c.stroke();
  },
  rocket(c, w, h, a, b, d, t) {
    const s = Math.min(w * 1.5, h); c.translate(w / 2, h * 0.5); c.rotate(0.35);
    at(c, 0, s * 0.27, 0, () => { c.scale(1, -1 - Math.sin(t * 11) * 0.09); petal(c, s * 0.22, s * 0.085); c.fillStyle = '#ffb11b'; c.fill(); petal(c, s * 0.13, s * 0.045); c.fillStyle = '#fff3c4'; c.fill(); });
    for (const k of [-1, 1]) { c.fillStyle = b; c.beginPath(); c.moveTo(k * s * 0.1, s * 0.05); c.quadraticCurveTo(k * s * 0.25, s * 0.13, k * s * 0.22, s * 0.31); c.lineTo(k * s * 0.09, s * 0.23); c.closePath(); c.fill(); }
    c.beginPath(); c.moveTo(0, -s * 0.42); c.bezierCurveTo(s * 0.19, -s * 0.24, s * 0.16, s * 0.1, s * 0.09, s * 0.27); c.lineTo(-s * 0.09, s * 0.27); c.bezierCurveTo(-s * 0.16, s * 0.1, -s * 0.19, -s * 0.24, 0, -s * 0.42); c.fillStyle = a; c.fill();
    c.save(); c.clip(); c.fillStyle = b; c.fillRect(-s, -s * 0.5, s * 2, s * 0.24); c.fillRect(-s, s * 0.19, s * 2, s * 0.03); c.restore();
    dot(c, 0, -s * 0.08, s * 0.075, b); dot(c, 0, -s * 0.08, s * 0.054, d); dot(c, -s * 0.018, -s * 0.098, s * 0.014, '#ffffffcc');
  },
  crown(c, w, h, a, b, d) {
    const s = Math.min(w, h * 1.5); c.translate(w / 2, h / 2 + s * 0.26);
    c.beginPath(); c.moveTo(-s * 0.4, 0); c.lineTo(-s * 0.46, -s * 0.36); c.lineTo(-s * 0.22, -s * 0.19); c.lineTo(0, -s * 0.5); c.lineTo(s * 0.22, -s * 0.19); c.lineTo(s * 0.46, -s * 0.36); c.lineTo(s * 0.4, 0); c.closePath(); c.fillStyle = a; c.fill();
    c.fillStyle = b; c.beginPath(); c.roundRect(-s * 0.41, -s * 0.1, s * 0.82, s * 0.12, s * 0.02); c.fill();
    for (const [x, y] of [[-0.46, -0.37], [0, -0.52], [0.46, -0.37]]) dot(c, x * s, y * s, s * 0.04, d); for (let i = -2; i <= 2; i++) dot(c, i * s * 0.155, -s * 0.04, s * 0.028, i % 2 ? a : d);
  },
  bear(c, w, h, a, b, d) {
    const s = Math.min(w, h); c.translate(w / 2, h * 0.52);
    for (const k of [-1, 1]) { dot(c, k * s * 0.29, -s * 0.29, s * 0.135, a); dot(c, k * s * 0.29, -s * 0.29, s * 0.075, b); }
    c.beginPath(); c.ellipse(0, 0, s * 0.41, s * 0.37, 0, 0, TAU); c.fillStyle = a; c.fill(); c.beginPath(); c.ellipse(0, s * 0.12, s * 0.19, s * 0.145, 0, 0, TAU); c.fillStyle = b; c.fill();
    for (const k of [-1, 1]) { dot(c, k * s * 0.16, -s * 0.04, s * 0.03, d); dot(c, k * s * 0.16 + s * 0.01, -s * 0.05, s * 0.009, '#ffffff'); c.save(); c.globalAlpha *= 0.4; dot(c, k * s * 0.27, s * 0.08, s * 0.05, '#ff9aa8'); c.restore(); }
    c.beginPath(); c.ellipse(0, s * 0.06, s * 0.055, s * 0.04, 0, 0, TAU); c.fillStyle = d; c.fill(); line(c, d, s * 0.013); c.beginPath(); c.moveTo(0, s * 0.09); c.lineTo(0, s * 0.14); c.moveTo(-s * 0.06, s * 0.135); c.quadraticCurveTo(-s * 0.03, s * 0.18, 0, s * 0.14); c.quadraticCurveTo(s * 0.03, s * 0.18, s * 0.06, s * 0.135); c.stroke();
  },
  waves(c, w, h, a, b, d, t) {
    c.beginPath(); c.rect(0, 0, w, h); c.clip();
    [a, b, d].forEach((col, i) => { const y0 = h * (0.14 + i * 0.27), A = h * 0.09, L = w / (2.2 + i * 0.6); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, y0 + Math.sin((x / L) * TAU + i * 1.7 + t * 0.7) * A); c.lineTo(w, h); c.closePath(); c.fill(); });
  },
  lights(c, w, h, a, b, d, t) {
    for (const [y0, sag, n, off] of [[0.04, 0.5, 9, 0], [0.0, 0.92, 7, 1.4]]) {
      const y = (u: number) => h * (y0 + sag * 4 * u * (1 - u) * 0.72);
      line(c, d, Math.max(1.6, h * 0.011)); c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, y(i / 40)); c.stroke();
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = u * w, yy = y(u) + h * 0.07, r = h * 0.05, on = 0.75 + 0.25 * Math.sin(t * 2.4 + i * 1.9 + off), g = c.createRadialGradient(x, yy, 0, x, yy, r * 4); g.addColorStop(0, a); g.addColorStop(1, clear(a)); c.save(); c.globalAlpha *= 0.42 * on; c.fillStyle = g; c.fillRect(x - r * 4, yy - r * 4, r * 8, r * 8); c.restore(); c.fillStyle = d; c.fillRect(x - r * 0.35, yy - r * 1.7, r * 0.7, r * 0.9); c.beginPath(); c.ellipse(x, yy, r * 0.85, r * 1.08, 0, 0, TAU); c.fillStyle = b; c.fill(); }
    }
  },
  bow(c, w, h, a, b) {
    const s = Math.min(w, h * 1.25); c.translate(w / 2, h * 0.36);
    for (const k of [-1, 1]) { c.save(); c.scale(k, 1);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.12, s * 0.14, s * 0.18, s * 0.32, s * 0.3, s * 0.46); c.lineTo(s * 0.24, s * 0.34); c.lineTo(s * 0.13, s * 0.45); c.bezierCurveTo(s * 0.1, s * 0.28, s * 0.02, s * 0.12, 0, 0); c.fillStyle = b; c.fill();
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.16, -s * 0.3, s * 0.5, -s * 0.32, s * 0.47, -s * 0.02); c.bezierCurveTo(s * 0.45, s * 0.22, s * 0.16, s * 0.16, 0, 0); c.fillStyle = a; c.fill();
      c.beginPath(); c.moveTo(s * 0.04, 0); c.bezierCurveTo(s * 0.16, -s * 0.14, s * 0.32, -s * 0.16, s * 0.33, -s * 0.03); c.bezierCurveTo(s * 0.31, s * 0.08, s * 0.16, s * 0.07, s * 0.04, 0); c.fillStyle = b; c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(0, 0, s * 0.062, s * 0.075, 0, 0, TAU); c.fillStyle = a; c.fill(); line(c, b, s * 0.008); c.stroke();
  },
  scallop(c, w, h, a, b, d) {
    const nx = Math.max(6, Math.round(w / 74)), ny = Math.max(6, Math.round(h / 74)), rx = w / nx / 2, ry = h / ny / 2;
    c.fillStyle = a; c.beginPath(); c.rect(rx, ry, w - rx * 2, h - ry * 2); c.fill();
    for (let i = 0; i < nx; i++) for (const y of [ry, h - ry]) dot(c, rx + i * rx * 2, y, rx * 1.02, a);
    for (let i = 0; i < ny; i++) for (const x of [rx, w - rx]) dot(c, x, ry + i * ry * 2, ry * 1.02, a);
    line(c, b, Math.max(2, w * 0.0035)); c.beginPath(); c.roundRect(rx * 1.7, rx * 1.7, w - rx * 3.4, h - rx * 3.4, rx * 0.5); c.stroke(); void d;
  },
  ticket(c, w, h, a, b, d) {
    const r = Math.min(w, h) * 0.07;
    c.beginPath(); c.moveTo(r, 0); c.lineTo(w - r, 0); c.arc(w, 0, r, Math.PI, Math.PI / 2, true); c.lineTo(w, h - r); c.arc(w, h, r, -Math.PI / 2, Math.PI, true); c.lineTo(r, h); c.arc(0, h, r, 0, -Math.PI / 2, true); c.lineTo(0, r); c.arc(0, 0, r, Math.PI / 2, 0, true); c.closePath(); c.fillStyle = a; c.fill();
    line(c, b, Math.min(w, h) * 0.006); c.beginPath(); c.roundRect(r * 0.7, r * 1.35, w - r * 1.4, h - r * 2.7, 4); c.stroke(); c.beginPath(); c.roundRect(r * 1.35, r * 0.7, w - r * 2.7, h - r * 1.4, 4); c.stroke(); void d;
  },
  'grad-cap'(c, w, h, a, b, d, t) {
    const s = Math.min(w, h * 1.35); c.translate(w / 2, h * 0.42);
    c.beginPath(); c.moveTo(-s * 0.25, 0); c.lineTo(-s * 0.25, s * 0.2); c.quadraticCurveTo(0, s * 0.34, s * 0.25, s * 0.2); c.lineTo(s * 0.25, 0); c.closePath(); c.fillStyle = b; c.fill();
    c.beginPath(); c.moveTo(0, -s * 0.24); c.lineTo(s * 0.5, -s * 0.02); c.lineTo(0, s * 0.2); c.lineTo(-s * 0.5, -s * 0.02); c.closePath(); c.fillStyle = a; c.fill();
    line(c, d, s * 0.014); c.beginPath(); c.moveTo(0, -s * 0.02); c.quadraticCurveTo(s * 0.22, s * 0.02, s * 0.36, s * 0.07); c.stroke(); dot(c, 0, -s * 0.02, s * 0.022, d);
    at(c, s * 0.36, s * 0.07, Math.sin(t * 2) * 0.08, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 0.16); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, s * 0.16); c.lineTo(i * s * 0.017, s * 0.32); c.stroke(); } dot(c, 0, s * 0.16, s * 0.024, d); });
  },
  house(c, w, h, a, b, d) {
    const s = Math.min(w, h), x = w / 2, y = h * 0.96;
    c.fillStyle = b; c.fillRect(x + s * 0.17, y - s * 0.86, s * 0.1, s * 0.3);
    c.fillStyle = a; c.fillRect(x - s * 0.34, y - s * 0.52, s * 0.68, s * 0.52); c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.5); c.lineTo(x, y - s * 0.9); c.lineTo(x + s * 0.45, y - s * 0.5); c.closePath(); c.fillStyle = b; c.fill();
    c.fillStyle = d; c.beginPath(); c.roundRect(x - s * 0.085, y - s * 0.32, s * 0.17, s * 0.32, [s * 0.085, s * 0.085, 0, 0]); c.fill(); dot(c, x + s * 0.045, y - s * 0.15, s * 0.013, a);
    for (const k of [-1, 1]) { const wx = x + k * s * 0.215 - s * 0.07; c.fillStyle = '#ffffff'; c.fillRect(wx, y - s * 0.38, s * 0.14, s * 0.15); line(c, d, s * 0.012); c.strokeRect(wx, y - s * 0.38, s * 0.14, s * 0.15); c.beginPath(); c.moveTo(wx + s * 0.07, y - s * 0.38); c.lineTo(wx + s * 0.07, y - s * 0.23); c.stroke(); }
    at(c, x, y - s * 0.65, 0, () => heart(c, s * 0.075, d));
  },
  lemons(c, w, h, a, b, d, t) {
    const s = Math.min(w, h);
    for (let i = 0; i < 7; i++) at(c, 0, 0, Math.PI / 2 + (i / 6) * (Math.PI / 2) + Math.sin(t + i) * 0.01, () => sprig(c, s * (0.62 + (i % 2) * 0.24), 6, s * 0.17, [d, d], b));
    const lemon = (x: number, y: number, k: number, q: number) => at(c, x * s, y * s, q, () => { const r = k * s; c.beginPath(); c.moveTo(-r * 1.32, 0); c.bezierCurveTo(-r * 0.9, -r * 0.2, -r * 0.8, -r * 0.86, 0, -r * 0.86); c.bezierCurveTo(r * 0.8, -r * 0.86, r * 0.9, -r * 0.2, r * 1.32, 0); c.bezierCurveTo(r * 0.9, r * 0.2, r * 0.8, r * 0.86, 0, r * 0.86); c.bezierCurveTo(-r * 0.8, r * 0.86, -r * 0.9, r * 0.2, -r * 1.32, 0); c.fillStyle = a; c.fill(); c.save(); c.globalAlpha *= 0.45; c.beginPath(); c.ellipse(-r * 0.28, -r * 0.4, r * 0.36, r * 0.13, -0.3, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.restore(); });
    lemon(0.24, 0.17, 0.13, 0.5); lemon(0.14, 0.42, 0.11, 1.5); lemon(0.55, 0.13, 0.1, 0.15);
    at(c, 0.38 * s, 0.35 * s, 0.3, () => { dot(c, 0, 0, s * 0.105, a); dot(c, 0, 0, s * 0.088, '#fffbe8'); for (let i = 0; i < 9; i++) at(c, 0, 0, (i / 9) * TAU, () => { petal(c, s * 0.082, s * 0.024); c.fillStyle = a; c.fill(); }); });
    for (const [x, y] of [[0.4, 0.08], [0.06, 0.6], [0.74, 0.06]]) at(c, x * s, y * s, 0, () => daisy(c, s * 0.045, '#ffffff', a, 5));
  },
  pumpkin(c, w, h, a, b, d) {
    const s = Math.min(w, h * 1.1); c.translate(w / 2, h * 0.58);
    line(c, d, s * 0.05); c.beginPath(); c.moveTo(0, -s * 0.24); c.quadraticCurveTo(0, -s * 0.38, s * 0.1, -s * 0.42); c.stroke();
    for (const [x, rx, col] of [[-0.29, 0.17, b], [0.29, 0.17, b], [-0.17, 0.19, a], [0.17, 0.19, a], [0, 0.17, b]] as const) { c.beginPath(); c.ellipse(x * s, 0, rx * s, s * 0.31, 0, 0, TAU); c.fillStyle = col; c.fill(); }
    at(c, s * 0.02, -s * 0.28, 1.2, () => leaf(c, s * 0.2, d, a));
  },
  daisies(c, w, h, a, b, d, t) {
    const r = rng(23), s = Math.min(Math.sqrt(w * h), 1100), n = Math.min(34, Math.max(6, Math.round((w * h) / 24000)));
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, k = s * (0.055 + r() * 0.055); at(c, x, y, r() * 3 + Math.sin(t * 0.6 + i) * 0.1, () => daisy(c, k, [a, b][i % 2], d, 6)); }
  },
  blobs(c, w, h, a, b, d) {
    const blob = (x: number, y: number, r: number, seed: number, col: string) => { const q = rng(seed), p = Array.from({ length: 8 }, (_, i) => { const k = r * (0.78 + q() * 0.42), g = (i / 8) * TAU; return [x + Math.cos(g) * k, y + Math.sin(g) * k]; }); c.beginPath(); p.forEach((v, i) => { const n = p[(i + 1) % 8], m = [(v[0] + n[0]) / 2, (v[1] + n[1]) / 2]; if (!i) { const l = p[7]; c.moveTo((l[0] + v[0]) / 2, (l[1] + v[1]) / 2); } c.quadraticCurveTo(v[0], v[1], m[0], m[1]); }); c.closePath(); c.fillStyle = col; c.fill(); };
    const s = Math.min(w, h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); blob(w * 0.04, h * 0.06, s * 0.4, 3, a); blob(w * 0.98, h * 0.2, s * 0.26, 5, b); blob(w * 0.96, h * 0.96, s * 0.44, 9, d); blob(w * 0.08, h * 0.93, s * 0.22, 12, b);
  },
  deco(c, w, h, a, b) {
    // Stepped frame with fans in the corners, after 1920s cinema fronts.
    const u = Math.min(w, h);
    for (const [m, col, lw] of [[0.012, a, 0.007], [0.034, b, 0.0025], [0.048, a, 0.0025]] as const) { const q = u * m, k = u * 0.15; line(c, col, u * lw); c.beginPath(); c.moveTo(q + k, q); c.lineTo(w - q - k, q); c.lineTo(w - q - k, q + k / 2); c.lineTo(w - q - k / 2, q + k / 2); c.lineTo(w - q - k / 2, q + k); c.lineTo(w - q, q + k); c.lineTo(w - q, h - q - k); c.lineTo(w - q - k / 2, h - q - k); c.lineTo(w - q - k / 2, h - q - k / 2); c.lineTo(w - q - k, h - q - k / 2); c.lineTo(w - q - k, h - q); c.lineTo(q + k, h - q); c.lineTo(q + k, h - q - k / 2); c.lineTo(q + k / 2, h - q - k / 2); c.lineTo(q + k / 2, h - q - k); c.lineTo(q, h - q - k); c.lineTo(q, q + k); c.lineTo(q + k / 2, q + k); c.lineTo(q + k / 2, q + k / 2); c.lineTo(q + k, q + k / 2); c.closePath(); c.stroke(); }
    for (const [y, k] of [[u * 0.05, 1], [h - u * 0.05, -1]]) at(c, w / 2, y, k > 0 ? Math.PI : 0, () => { for (let i = -5; i <= 5; i++) at(c, 0, 0, i * 0.26, () => { line(c, i % 2 ? b : a, u * 0.004); c.beginPath(); c.moveTo(0, -u * 0.03); c.lineTo(0, -u * (0.19 - Math.abs(i) * 0.011)); c.stroke(); dot(c, 0, -u * (0.2 - Math.abs(i) * 0.011), u * 0.006, a); }); for (const r of [0.03, 0.075, 0.12]) { line(c, a, u * 0.003); c.beginPath(); c.arc(0, 0, u * r, Math.PI + 0.2, -0.2); c.stroke(); } });
  },
  butterflies(c, w, h, a, b, d, t) {
    const s = Math.min(w, h);
    for (const [x, y, k, q, i] of [[0.2, 0.28, 0.13, -0.4, 0], [0.76, 0.2, 0.17, 0.35, 1], [0.52, 0.62, 0.1, 0.1, 2], [0.1, 0.74, 0.09, 0.5, 1], [0.9, 0.7, 0.115, -0.5, 0]]) at(c, x * w, y * h, q, () => {
      const r = k * s, flap = 0.86 + Math.sin(t * 5 + i * 2) * 0.14, p = [a, b, d][i], q2 = [b, d, a][i];
      for (const m of [-1, 1]) { c.save(); c.scale(m * flap, 1); at(c, 0, 0, 0.75, () => { petal(c, r * 1.1, r * 0.62); c.fillStyle = p; c.fill(); petal(c, r * 0.75, r * 0.32); c.fillStyle = q2; c.fill(); }); at(c, 0, r * 0.1, 2.15, () => { petal(c, r * 0.78, r * 0.44); c.fillStyle = q2; c.fill(); }); c.restore(); }
      c.beginPath(); c.ellipse(0, 0, r * 0.05, r * 0.36, 0, 0, TAU); c.fillStyle = '#3a3340'; c.fill(); line(c, '#3a3340', r * 0.03); c.beginPath(); c.moveTo(0, -r * 0.3); c.quadraticCurveTo(-r * 0.08, -r * 0.55, -r * 0.24, -r * 0.62); c.moveTo(0, -r * 0.3); c.quadraticCurveTo(r * 0.08, -r * 0.55, r * 0.24, -r * 0.62); c.stroke();
    });
  },
  baubles(c, w, h, a, b, d, t) {
    const s = Math.min(w / 5.2, h * 0.42);
    [[0.09, 0.62, 0.8, a], [0.27, 0.36, 0.62, b], [0.46, 0.7, 1, d], [0.66, 0.42, 0.7, a], [0.82, 0.66, 0.84, b], [0.95, 0.28, 0.55, d]].forEach(([x, y, k, col], i) => at(c, (x as number) * w, 0, Math.sin(t * 1.1 + i) * 0.02, () => {
      const r = s * 0.5 * (k as number), cy = (y as number) * h; line(c, '#c9a24b', Math.max(1.5, s * 0.012)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, cy - r); c.stroke(); c.fillStyle = '#c9a24b'; c.fillRect(-r * 0.18, cy - r * 1.14, r * 0.36, r * 0.2);
      dot(c, 0, cy, r, col as string); c.save(); c.beginPath(); c.arc(0, cy, r, 0, TAU); c.clip(); c.fillStyle = '#ffffff'; c.globalAlpha *= 0.85;
      if (i % 3 === 0) for (let j = -1; j <= 1; j++) c.fillRect(-r, cy + j * r * 0.42 - r * 0.05, r * 2, r * 0.1); else if (i % 3 === 1) for (let j = 0; j < 8; j++) dot(c, Math.cos(j) * r * 0.55, cy + Math.sin(j * 1.7) * r * 0.55, r * 0.08, '#ffffff'); else at(c, 0, cy, 0, () => star(c, r * 0.62, 8, 0.35, '#ffffff'));
      c.globalAlpha *= 0.45; c.beginPath(); c.ellipse(-r * 0.4, cy - r * 0.45, r * 0.13, r * 0.27, 0.6, 0, TAU); c.fill(); c.restore();
    }));
  },
  sprinkles(c, w, h, a, b, d, t) {
    // Dense at the top and thinning out, so words below stay clear.
    const r = rng(31), n = Math.min(260, Math.round((w * h) / 3200));
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() ** 2.1 * h, k = 6 + r() * 9, col = [a, b, d, '#ffffff'][i % 4]; at(c, x, y, r() * TAU + Math.sin(t * 1.6 + i) * 0.3, () => { c.fillStyle = col; c.beginPath(); if (i % 3) c.roundRect(-k * 0.95, -k * 0.27, k * 1.9, k * 0.54, k * 0.27); else c.arc(0, 0, k * 0.46, 0, TAU); c.fill(); }); }
  },
  wash(c, w, h, a, b, d) {
    // Soft layered pools, like watercolour drying on paper.
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const r = rng(14);
    for (let i = 0; i < 26; i++) { const x = w * (0.05 + r() * 0.9), y = h * (0.1 + r() * 0.8), R = Math.min(w, h) * (0.16 + r() * 0.3), col = [a, b, d][i % 3], g = c.createRadialGradient(x, y, R * 0.1, x, y, R); g.addColorStop(0, `${col.slice(0, 7)}59`); g.addColorStop(0.72, `${col.slice(0, 7)}40`); g.addColorStop(0.86, `${col.slice(0, 7)}4d`); g.addColorStop(1, clear(col)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
    c.restore();
  },
  vine(c, w, h, a, b, d, t) {
    // Climbs one side of the page; flip it for the other.
    line(c, d, Math.max(2, w * 0.018)); c.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50; c.lineTo(w * (0.3 + Math.sin(u * 9) * 0.16), h * (1 - u)); } c.stroke();
    for (let i = 0; i < 26; i++) { const u = (i + 0.4) / 26, x = w * (0.3 + Math.sin(u * 9) * 0.16), y = h * (1 - u); at(c, x, y, (i % 2 ? 1.15 : -1.1) + Math.sin(t + i) * 0.03, () => leaf(c, w * (0.36 - 0.1 * u), i % 4 === 1 ? b : d, b)); }
    for (const [u, k] of [[0.1, 0.26], [0.3, 0.2], [0.52, 0.24], [0.72, 0.17], [0.9, 0.19]]) at(c, w * (0.3 + Math.sin(u * 9) * 0.16), h * (1 - u), u * 9, () => bloom(c, w * k, a, b, d, 7));
  },
  grill(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), x = w / 2, y = h * 0.96;
    line(c, d, s * 0.03); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.14, y - s * 0.34); c.lineTo(x + k * s * 0.25, y); c.stroke(); }
    c.beginPath(); c.arc(x, y - s * 0.52, s * 0.35, 0, Math.PI); c.closePath(); c.fillStyle = a; c.fill(); c.fillStyle = d; c.fillRect(x - s * 0.4, y - s * 0.55, s * 0.8, s * 0.045);
    for (const [q, col] of [[-0.2, b], [0, '#8a4b2a'], [0.2, b]] as const) { c.fillStyle = col; c.beginPath(); c.roundRect(x + q * s - s * 0.085, y - s * 0.62, s * 0.17, s * 0.075, s * 0.035); c.fill(); }
    line(c, d, s * 0.012); for (const k of [-0.17, 0, 0.17]) { c.save(); c.globalAlpha *= 0.55; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(x + k * s + Math.sin(i * 0.8 + t * 3 + k * 20) * s * 0.022, y - s * (0.67 + i * 0.014)); c.stroke(); c.restore(); }
  },
  ghost(c, w, h, a, b, d, t) {
    const s = Math.min(w, h * 0.83), x = w / 2, y = h * 0.04 + Math.sin(t * 1.8) * s * 0.015, H = s * 1.1, r = s * 0.4;
    c.fillStyle = a; c.beginPath(); c.moveTo(x - r, y + H); c.lineTo(x - r, y + r); c.arc(x, y + r, r, Math.PI, 0); c.lineTo(x + r, y + H);
    for (let i = 0; i < 4; i++) { const x1 = x + r - (i + 1) * r * 0.5; c.quadraticCurveTo(x1 + r * 0.25, y + H - s * (i % 2 ? -0.09 : 0.13), x1, y + H); }
    c.closePath(); c.fill();
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.34, y + r * 0.95, s * 0.036, s * 0.055, 0, 0, TAU); c.fillStyle = d; c.fill(); dot(c, x + k * r * 0.62, y + r * 1.22, s * 0.045, b); }
    c.beginPath(); c.ellipse(x, y + r * 1.3, s * 0.035, s * 0.045, 0, 0, TAU); c.fillStyle = d; c.fill();
  },
  roses(c, w, h, a, b, d, t) {
    // Corner spray: long leafy stems first, then blooms from large to small away from the corner.
    const s = Math.min(w, h), pale = shade(d, 0.35), deep = shade(d, -0.2);
    for (let i = 0; i < 9; i++) at(c, s * 0.06, s * 0.06, Math.PI / 2 - 0.12 + (i / 8) * (Math.PI / 2 + 0.24) + Math.sin(t * 0.8 + i) * 0.012, () => sprig(c, s * (i % 2 ? 0.7 : 0.94 - Math.abs(i - 4) * 0.02), i % 2 ? 7 : 9, s * 0.12, i % 3 === 1 ? [pale, d] : [d, deep], deep));
    for (const [x, y, k, f] of [[0.5, 0.13, 0.085, 0], [0.13, 0.52, 0.09, 0], [0.42, 0.32, 0.075, 1], [0.66, 0.1, 0.05, 1], [0.1, 0.69, 0.055, 1], [0.32, 0.45, 0.05, 0], [0.33, 0.14, 0.12, 1], [0.14, 0.33, 0.115, 1], [0.17, 0.15, 0.16, 0], [0.31, 0.3, 0.1, 0]]) at(c, x * s, y * s, x * 7 + y * 3, () => rose(c, s * k, f ? shade(a, 0.45) : a, f ? a : b));
    for (const [x, y] of [[0.58, 0.24], [0.24, 0.6], [0.78, 0.06], [0.05, 0.81], [0.52, 0.4], [0.62, 0.27], [0.27, 0.65]]) dot(c, x * s, y * s, s * 0.014, b);
  },
};
