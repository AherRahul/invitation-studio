import { artDraws } from './art';
import { at, bloom, clear, dot, heart, leaf, marigold, petal, star, TAU, type Ctx, type Draw } from './brushes';
import { rng } from './motion';
import { natureDraws } from './nature';
import { thingDraws } from './things';
import type { OrnamentKind } from './types';

/**
 * Decorations drawn in code. Each fills a w x h box, takes three colours and a time for small
 * living movement (a swinging lantern, a flickering flame). t = 0 is the still.
 */
/** Multi-lobed palace arch, traced clockwise from bottom left. */
export const archPath = (c: Ctx, x: number, y: number, w: number, h: number, lobes = 7) => {
  const spring = y + Math.min(h * 0.42, w * 0.55);
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, spring);
  const pts: [number, number][] = [];
  for (let i = 0; i <= lobes; i++) {
    const u = i / lobes, q = Math.PI * (1 - u);
    // Raised middle gives the ogee point rather than a plain half circle.
    const lift = 1 + 0.18 * Math.max(0, 1 - Math.abs(u - 0.5) * 5);
    pts.push([x + w / 2 + (Math.cos(q) * w) / 2, spring - Math.sin(q) * (spring - y) * (lift / 1.18)]);
  }
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1], [qx, qy] = pts[i];
    const mx = (px + qx) / 2, my = (py + qy) / 2;
    const ox = mx - (x + w / 2), oy = my - spring, len = Math.hypot(ox, oy) || 1, bulge = w * 0.05;
    c.quadraticCurveTo(mx + (ox / len) * bulge, my + (oy / len) * bulge, qx, qy);
  }
  c.lineTo(x + w, y + h); c.closePath();
};

const draws: Record<OrnamentKind, Draw> = {
  ...artDraws, ...natureDraws, ...thingDraws,
  mandala(c, w, h, a, b, d, t) {
    const R = Math.min(w, h) / 2;
    c.translate(w / 2, h / 2); c.rotate(t * 0.05);
    const ring = (n: number, r0: number, len: number, wid: number, col: string, fill: boolean, off = 0) => {
      for (let i = 0; i < n; i++) at(c, 0, 0, ((i + off) / n) * TAU, () => {
        c.translate(0, -r0 * R); petal(c, len * R, wid * R);
        c.lineWidth = R * 0.007; c.strokeStyle = col; c.fillStyle = col;
        if (fill) c.fill(); else c.stroke();
      });
    };
    const circle = (r: number, col: string, lw = 0.006) => {
      c.strokeStyle = col; c.lineWidth = R * lw; c.beginPath(); c.arc(0, 0, r * R, 0, TAU); c.stroke();
    };
    ring(32, 0.8, 0.17, 0.05, a, false); ring(32, 0.8, 0.09, 0.025, b, true, 0.5);
    circle(0.8, a); circle(0.77, a);
    for (let i = 0; i < 48; i++) dot(c, Math.cos((i / 48) * TAU) * R * 0.735, Math.sin((i / 48) * TAU) * R * 0.735, R * 0.011, b);
    circle(0.7, a);
    ring(16, 0.42, 0.27, 0.085, a, false); ring(16, 0.42, 0.18, 0.05, d, true); ring(16, 0.45, 0.22, 0.05, b, false, 0.5);
    circle(0.42, a); circle(0.39, a);
    ring(12, 0.16, 0.22, 0.07, b, true); ring(12, 0.16, 0.14, 0.035, a, true); circle(0.16, a);
    ring(8, 0, 0.14, 0.045, d, true); dot(c, 0, 0, R * 0.035, a);
  },
  sunburst(c, w, h, a, b, _d, t) {
    c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, TAU); c.clip();
    c.translate(w / 2, h / 2); c.rotate(t * 0.04);
    const R = Math.hypot(w, h) / 2, n = 28;
    for (let i = 0; i < n; i++) {
      c.beginPath(); c.moveTo(0, 0);
      c.arc(0, 0, R, (i / n) * TAU, ((i + 0.5) / n) * TAU); c.closePath();
      c.fillStyle = i % 2 ? a : b; c.fill();
    }
  },
  garland(c, w, h, a, b, d, t) {
    // A toran: swags of marigold with mango leaves, and strings hanging where swags meet.
    const swags = Math.max(2, Math.round(w / Math.max(h * 0.95, 1))), sw = w / swags, r = Math.min(sw * 0.075, h * 0.1);
    for (let s = 0; s < swags; s++) {
      const n = Math.max(6, Math.round((sw * 1.15) / (r * 1.6)));
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = (s + u) * sw, y = r + 4 * u * (1 - u) * h * 0.38;
        if (i % 2) at(c, x, y + r * 0.6, Math.PI + (u - 0.5) * 0.5, () => leaf(c, r * 2.1, d, a));
      }
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        at(c, (s + u) * sw, r + 4 * u * (1 - u) * h * 0.38, i, () => marigold(c, r, i % 2 ? a : b, i % 2 ? b : a));
      }
    }
    for (let s = 0; s <= swags; s++) at(c, Math.min(w - r, Math.max(r, s * sw)), r, Math.sin(t * 1.4 + s) * 0.03, () => {
      const len = Math.floor((h - r * 4) / (r * 1.7));
      for (let i = 0; i < len; i++) at(c, 0, i * r * 1.7, i, () => marigold(c, r * 0.92, i % 2 ? b : a, i % 2 ? a : b));
      at(c, 0, len * r * 1.7 - r * 0.4, Math.PI, () => leaf(c, r * 2.6, d, a));
    });
  },
  lotus(c, w, h, a, b, d) {
    const R = Math.min(w / 2, h * 0.82);
    c.translate(w / 2, h * 0.86);
    const fan = (n: number, spread: number, len: number, wid: number, col: string) => {
      // Outer petals first so the centre one sits on top.
      const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
      for (const i of order) at(c, 0, 0, (n === 1 ? 0 : i / (n - 1) - 0.5) * spread, () => {
        petal(c, R * len, R * wid); c.fillStyle = col; c.fill();
        c.strokeStyle = d; c.lineWidth = R * 0.012; c.stroke();
      });
    };
    fan(8, 2.7, 0.98, 0.2, b); fan(6, 1.9, 0.95, 0.2, a); fan(3, 0.75, 0.88, 0.2, b); fan(1, 0, 0.78, 0.18, a);
    c.strokeStyle = d; c.lineWidth = R * 0.02;
    c.beginPath(); c.moveTo(-R * 0.7, R * 0.09); c.quadraticCurveTo(0, R * 0.2, R * 0.7, R * 0.09); c.stroke();
  },
  diya(c, w, h, a, b, d, t) {
    const s = Math.min(w, h / 1.05), flick = 1 + Math.sin(t * 9) * 0.05 + Math.sin(t * 14.3) * 0.03;
    c.translate(w / 2, h * 0.62);
    const glow = c.createRadialGradient(0, -s * 0.28, 0, 0, -s * 0.28, s * 0.5 * flick);
    glow.addColorStop(0, b); glow.addColorStop(1, clear(b));
    c.save(); c.globalAlpha *= 0.5; c.fillStyle = glow; c.fillRect(-s, -s, s * 2, s * 2); c.restore();
    c.beginPath(); c.moveTo(-s * 0.46, 0); c.quadraticCurveTo(0, s * 0.12, s * 0.46, 0);
    c.quadraticCurveTo(s * 0.34, s * 0.34, 0, s * 0.34); c.quadraticCurveTo(-s * 0.34, s * 0.34, -s * 0.46, 0); c.fillStyle = a; c.fill();
    c.beginPath(); c.ellipse(0, 0, s * 0.46, s * 0.08, 0, 0, TAU); c.fillStyle = d; c.fill();
    for (let i = -3; i <= 3; i++) dot(c, i * s * 0.1, s * (0.2 - Math.abs(i) * 0.02), s * 0.022, b);
    c.save(); c.scale(1, flick);
    petal(c, s * 0.46, s * 0.15); c.fillStyle = b; c.fill();
    petal(c, s * 0.27, s * 0.08); c.fillStyle = '#fff6cf'; c.fill();
    c.restore();
  },
  paisley(c, w, h, a, b, d) {
    const s = Math.min(w / 0.78, h);
    c.translate(w / 2, h / 2);
    const shape = (k: number) => {
      c.beginPath(); c.moveTo(-s * 0.08 * k, -s * 0.5 * k);
      c.bezierCurveTo(s * 0.12 * k, -s * 0.36 * k, s * 0.38 * k, -s * 0.16 * k, s * 0.34 * k, s * 0.18 * k);
      c.bezierCurveTo(s * 0.3 * k, s * 0.5 * k, -s * 0.34 * k, s * 0.5 * k, -s * 0.34 * k, s * 0.14 * k);
      c.bezierCurveTo(-s * 0.34 * k, -s * 0.12 * k, s * 0.12 * k, -s * 0.2 * k, -s * 0.08 * k, -s * 0.5 * k);
    };
    shape(1); c.fillStyle = a; c.fill();
    c.translate(0, s * 0.03); shape(0.78); c.strokeStyle = b; c.lineWidth = s * 0.014; c.stroke();
    c.translate(0, s * 0.05); shape(0.55); c.fillStyle = d; c.fill();
    at(c, 0, s * 0.08, 0, () => bloom(c, s * 0.13, b, a, d, 7));
  },
  'floral-corner'(c, w, h, a, b, d, t) {
    // Grows out of the top-left corner; flip it for the others.
    const s = Math.min(w, h), r = rng(7);
    for (let i = 0; i < 9; i++) {
      const q = (i / 8) * (Math.PI / 2), len = s * (0.62 + r() * 0.3) * (1 - 0.35 * Math.sin(q * 2));
      at(c, 0, 0, q + Math.PI / 2 + Math.sin(t + i) * 0.012, () => {
        c.strokeStyle = d; c.lineWidth = s * 0.006; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.05, -len * 0.5, 0, -len); c.stroke();
        for (let k = 2; k <= 6; k++) for (const side of [-1, 1]) at(c, len * 0.02, (-len * k) / 6.2, side * 0.85, () => leaf(c, s * 0.12 * (1.15 - k * 0.09), d, b));
      });
    }
    const blooms: [number, number, number][] = [[0.13, 0.12, 0.2], [0.4, 0.1, 0.13], [0.1, 0.4, 0.13], [0.33, 0.3, 0.105], [0.62, 0.07, 0.075], [0.07, 0.62, 0.075]];
    blooms.reverse().forEach(([x, y, k], i) => at(c, x * s, y * s, i, () => bloom(c, k * s, i % 2 ? b : a, i % 2 ? a : b, d, 8)));
  },
  branch(c, w, h, a, b, d, t) {
    c.translate(0, h / 2); c.strokeStyle = d; c.lineWidth = Math.max(1.5, h * 0.018);
    c.beginPath(); c.moveTo(0, h * 0.1); c.quadraticCurveTo(w * 0.5, -h * 0.16, w * 0.96, 0); c.stroke();
    for (let i = 0; i < 11; i++) {
      const u = 0.05 + i * 0.085, y = h * (0.1 * (1 - u) ** 2 - 0.32 * u * (1 - u));
      for (const side of [-1, 1]) at(c, u * w, y, Math.PI / 2 + side * 0.85 + Math.sin(t * 1.2 + i) * 0.03, () => leaf(c, h * 0.44 * (1 - u * 0.4), i % 3 ? a : b, d));
    }
    at(c, w * 0.96, 0, Math.PI / 2, () => leaf(c, w * 0.05, a, d));
  },
  bouquet(c, w, h, a, b, d, t) {
    const s = Math.min(w, h);
    c.translate(w / 2, h / 2);
    for (let i = 0; i < 14; i++) at(c, 0, 0, (i / 14) * TAU + Math.sin(t + i) * 0.015, () => { c.translate(0, -s * 0.2); leaf(c, s * (i % 2 ? 0.29 : 0.23), d, b); });
    const spots: [number, number, number][] = [[0, -0.2, 0.17], [-0.2, 0.02, 0.18], [0.2, 0.0, 0.17], [-0.08, 0.2, 0.15], [0.14, 0.19, 0.13], [0, 0, 0.21]];
    spots.forEach(([x, y, k], i) => at(c, x * s, y * s, i * 1.3, () => bloom(c, k * s, i % 2 ? a : b, i % 2 ? b : a, d, 9)));
  },
  arch(c, w, h, a, b, d) {
    // Filled window with a double outline: the panel most text sits on.
    const m = w * 0.02;
    archPath(c, m, m, w - m * 2, h - m * 2, 9); c.fillStyle = a; c.fill();
    c.strokeStyle = b; c.lineWidth = w * 0.011; c.stroke();
    archPath(c, w * 0.05, w * 0.055, w * 0.9, h - w * 0.105, 9); c.strokeStyle = d; c.lineWidth = w * 0.0035; c.stroke();
  },
  frame(c, w, h, a, b, d) {
    const u = Math.min(w, h), k = u * 0.09;
    const notched = (m: number) => {
      c.beginPath(); c.moveTo(m + k, m); c.lineTo(w - m - k, m); c.arc(w - m, m, k, Math.PI, Math.PI / 2, true);
      c.lineTo(w - m, h - m - k); c.arc(w - m, h - m, k, -Math.PI / 2, Math.PI, true);
      c.lineTo(m + k, h - m); c.arc(m, h - m, k, 0, -Math.PI / 2, true);
      c.lineTo(m, m + k); c.arc(m, m, k, Math.PI / 2, 0, true); c.closePath();
    };
    notched(u * 0.008); c.strokeStyle = a; c.lineWidth = u * 0.007; c.stroke();
    notched(u * 0.026); c.strokeStyle = b; c.lineWidth = u * 0.0025; c.stroke();
    for (const [x, y, q] of [[0, 0, 0], [w, 0, 1], [w, h, 2], [0, h, 3]] as const) at(c, x, y, (q * Math.PI) / 2, () => {
      for (let i = 0; i < 5; i++) at(c, k * 0.12, k * 0.12, Math.PI / 2 + (i / 4) * (Math.PI / 2), () => { petal(c, k * 0.72, k * 0.15); c.fillStyle = i % 2 ? d : a; c.fill(); });
      dot(c, k * 0.12, k * 0.12, k * 0.11, b);
    });
  },
  balloons(c, w, h, a, b, d, t) {
    const list: [number, number, number, string][] = [[0.26, 0.3, 0.2, a], [0.74, 0.27, 0.2, b], [0.5, 0.19, 0.22, d], [0.4, 0.46, 0.17, b], [0.63, 0.47, 0.17, a]];
    const s = Math.min(w, h * 0.72);
    list.forEach(([x, y, k, col], i) => {
      const bx = x * w + Math.sin(t * 1.1 + i * 2) * w * 0.012, by = y * h + Math.sin(t * 1.4 + i) * h * 0.012, r = k * s;
      c.strokeStyle = col; c.lineWidth = s * 0.005;
      c.beginPath(); c.moveTo(bx, by + r * 1.2); c.quadraticCurveTo(bx + (i % 2 ? r : -r) * 0.4, h * 0.75, w / 2, h * 0.98); c.stroke();
      c.beginPath(); c.ellipse(bx, by, r, r * 1.18, 0, 0, TAU); c.fillStyle = col; c.fill();
      c.beginPath(); c.moveTo(bx, by + r * 1.14); c.lineTo(bx - r * 0.13, by + r * 1.32); c.lineTo(bx + r * 0.13, by + r * 1.32); c.fill();
      c.save(); c.globalAlpha *= 0.4; c.beginPath(); c.ellipse(bx - r * 0.38, by - r * 0.45, r * 0.13, r * 0.3, 0.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore();
    });
  },
  confetti(c, w, h, a, b, d, t) {
    const r = rng(21), s = Math.min(w, h), n = Math.min(160, Math.round((w * h) / 9000));
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, k = s * 0.008 + r() * Math.min(16, s * 0.03), col = [a, b, d][i % 3], q = r() * TAU, form = i % 4;
      at(c, x, y, q + Math.sin(t * 2 + i) * 0.4, () => {
        c.fillStyle = col; c.strokeStyle = col; c.lineWidth = k * 0.35;
        if (form === 0) c.fillRect(-k, -k * 0.35, k * 2, k * 0.7);
        else if (form === 1) dot(c, 0, 0, k * 0.6, col);
        else if (form === 2) { c.beginPath(); c.arc(0, 0, k, 0, Math.PI); c.stroke(); }
        else star(c, k, 5, 0.45, col);
      });
    }
  },
  stars(c, w, h, a, b, d, t) {
    const r = rng(5), s = Math.min(w, h), n = Math.min(70, 14 + Math.round((w * h) / 22000));
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, k = 3 + r() * Math.min(17, s * 0.05), tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
      at(c, x, y, 0, () => star(c, k * tw, 4, 0.22, [a, b, d][i % 3]));
    }
  },
  hearts(c, w, h, a, b, d, t) {
    const r = rng(13), s = Math.min(w, h), n = Math.max(5, Math.min(26, Math.round((w * h) / 30000)));
    for (let i = 0; i < n; i++) {
      const k = Math.max(8, Math.min(46, s * 0.1)) * (0.5 + r()), x = k + r() * (w - 2 * k), y = k + r() * (h - 2 * k);
      at(c, x, y + Math.sin(t * 1.3 + i) * k * 0.2, (r() - 0.5) * 0.7, () => heart(c, k, [a, b, d][i % 3]));
    }
  },
  rings(c, w, h, a, b, d) {
    const r = Math.min(w / 3.3, h / 2.7), y = h * 0.6;
    const band = (x: number, from: number, to: number, col: string) => {
      c.strokeStyle = col; c.lineWidth = r * 0.17; c.beginPath(); c.arc(x, y, r, from, to); c.stroke();
      c.strokeStyle = '#ffffff66'; c.lineWidth = r * 0.035; c.beginPath(); c.arc(x, y, r * 1.04, from, to); c.stroke();
    };
    const l = w / 2 - r * 0.6, q = w / 2 + r * 0.6;
    band(l, 0, TAU, a); band(q, 0, TAU, b); band(l, -0.55, 0.35, a); // redrawn arc links the rings
    at(c, l, y - r * 1.05, 0, () => {
      const g = r * 0.34; c.fillStyle = d; c.beginPath();
      c.moveTo(0, g * 0.35); c.lineTo(-g, -g * 0.5); c.lineTo(-g * 0.55, -g); c.lineTo(g * 0.55, -g); c.lineTo(g, -g * 0.5); c.closePath(); c.fill();
      c.strokeStyle = '#ffffff99'; c.lineWidth = r * 0.025; c.beginPath(); c.moveTo(-g, -g * 0.5); c.lineTo(g, -g * 0.5); c.moveTo(-g * 0.3, -g * 0.5); c.lineTo(0, g * 0.35); c.lineTo(g * 0.3, -g * 0.5); c.stroke();
    });
  },
  cake(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), x = w / 2, base = h * 0.95;
    const tier = (cw: number, y: number, th: number, col: string, ice: string) => {
      c.fillStyle = col; c.beginPath(); c.roundRect(x - cw / 2, y, cw, th, s * 0.02); c.fill();
      c.fillStyle = ice; c.beginPath(); c.moveTo(x - cw / 2, y + s * 0.02);
      const n = Math.round(cw / (s * 0.08));
      for (let i = 0; i < n; i++) { const step = cw / n, px = x - cw / 2 + i * step; c.quadraticCurveTo(px + step / 2, y + s * (i % 2 ? 0.14 : 0.1), px + step, y + s * 0.05); }
      c.lineTo(x + cw / 2, y); c.lineTo(x - cw / 2, y); c.fill();
    };
    c.fillStyle = d; c.beginPath(); c.ellipse(x, base, s * 0.44, s * 0.035, 0, 0, TAU); c.fill();
    tier(s * 0.74, base - s * 0.3, s * 0.3, a, b); tier(s * 0.5, base - s * 0.54, s * 0.24, b, a);
    for (const i of [-1, 0, 1]) {
      const cx = x + i * s * 0.13;
      c.fillStyle = i ? a : d; c.fillRect(cx - s * 0.013, base - s * 0.7, s * 0.026, s * 0.16);
      at(c, cx, base - s * 0.7, Math.sin(t * 8 + i) * 0.08, () => { petal(c, s * 0.09, s * 0.03); c.fillStyle = '#ffb11b'; c.fill(); });
    }
  },
  bunting(c, w, h, a, b, d, t) {
    const n = Math.max(5, Math.round(w / (h * 0.62))), sag = h * 0.28, y = (u: number) => 4 * u * (1 - u) * sag + 3;
    c.strokeStyle = d; c.lineWidth = Math.max(1.5, h * 0.014); c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, y(i / 40)); c.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, fw = (w / n) * 0.86;
      at(c, u * w, y(u), (0.5 - u) * 0.35 + Math.sin(t * 2 + i) * 0.04, () => {
        c.fillStyle = [a, b, d][i % 3]; c.beginPath(); c.moveTo(-fw / 2, 0); c.lineTo(fw / 2, 0); c.lineTo(0, h * 0.62); c.closePath(); c.fill();
      });
    }
  },
  lantern(c, w, h, a, b, d, t) {
    const s = Math.min(w, h / 1.9);
    c.translate(w / 2, 0); c.rotate(Math.sin(t * 1.2) * 0.04);
    c.strokeStyle = a; c.lineWidth = s * 0.018; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, h * 0.24); c.stroke();
    const top = h * 0.24, bh = h * 0.5;
    c.fillStyle = a; c.beginPath(); c.moveTo(-s * 0.22, top + s * 0.2); c.quadraticCurveTo(0, top - s * 0.14, s * 0.22, top + s * 0.2); c.fill();
    c.beginPath(); c.moveTo(-s * 0.2, top + s * 0.22); c.lineTo(s * 0.2, top + s * 0.22); c.lineTo(s * 0.36, top + bh * 0.55); c.lineTo(s * 0.2, top + bh); c.lineTo(-s * 0.2, top + bh); c.lineTo(-s * 0.36, top + bh * 0.55); c.closePath();
    const g = c.createRadialGradient(0, top + bh * 0.58, 0, 0, top + bh * 0.58, s * 0.45); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, b);
    c.fillStyle = g; c.fill(); c.strokeStyle = a; c.lineWidth = s * 0.028; c.stroke();
    c.lineWidth = s * 0.014;
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * s * 0.3, top + s * 0.22); c.quadraticCurveTo(k * s * 0.72, top + bh * 0.55, k * s * 0.3, top + bh); c.stroke(); }
    c.fillStyle = a; c.fillRect(-s * 0.24, top + bh, s * 0.48, s * 0.06);
    for (const k of [-1, 0, 1]) { c.strokeStyle = d; c.lineWidth = s * 0.022; c.beginPath(); c.moveTo(k * s * 0.05, top + bh + s * 0.06); c.lineTo(k * s * 0.08, h * 0.97); c.stroke(); }
  },
  crescent(c, w, h, a, b, d, t) {
    const r = Math.min(w, h) * 0.46;
    c.translate(w / 2, h / 2); c.rotate(-0.5);
    // Two arcs sharing end points, so the hollow is truly empty over any background.
    const tip = 0.62;
    const ex = Math.cos(tip) * r, ey = Math.sin(tip) * r, cx = r * 0.36, rr = Math.hypot(ex - cx, ey);
    c.beginPath(); c.arc(0, 0, r, tip, TAU - tip); c.arc(cx, 0, rr, -Math.atan2(ey, ex - cx), Math.atan2(ey, ex - cx), true); c.closePath();
    c.fillStyle = a; c.fill(); c.strokeStyle = b; c.lineWidth = r * 0.02; c.stroke();
    at(c, r * 0.62, 0, 0.5, () => star(c, r * 0.24 * (1 + Math.sin(t * 3) * 0.05), 5, 0.42, d));
  },
  divider(c, w, h, a, b, d) {
    const y = h / 2, u = Math.min(h, w * 0.12);
    c.strokeStyle = a; c.lineWidth = Math.max(1.5, u * 0.05);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(w / 2 + s * u * 0.75, y); c.lineTo(w / 2 + s * w * 0.48, y); c.stroke();
      dot(c, w / 2 + s * w * 0.485, y, u * 0.07, a); dot(c, w / 2 + s * u * 0.72, y, u * 0.09, d);
    }
    at(c, w / 2, y, 0, () => bloom(c, u * 0.48, a, b, d, 8));
  },
  sparkle(c, w, h, a, b, d, t) {
    const s = Math.min(w, h), tw = 0.9 + Math.sin(t * 3) * 0.1;
    at(c, w * 0.45, h * 0.55, 0, () => star(c, s * 0.42 * tw, 4, 0.2, a));
    at(c, w * 0.8, h * 0.22, 0, () => star(c, s * 0.18 * (2 - tw), 4, 0.2, b));
    at(c, w * 0.18, h * 0.18, 0, () => star(c, s * 0.12 * tw, 4, 0.2, d));
  },
};

export function drawOrnament(c: Ctx, kind: OrnamentKind, w: number, h: number, colors: readonly [string, string, string], t: number) {
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  draws[kind](c, w, h, colors[0], colors[1], colors[2], t);
  c.restore();
}

export { clear, heart, petal, star };
