/** Small strokes shared by every decoration. */
export type Ctx = CanvasRenderingContext2D;
export type Draw = (c: Ctx, w: number, h: number, a: string, b: string, d: string, t: number) => void;
export const TAU = Math.PI * 2;

export const dot = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill();
};
export const at = (c: Ctx, x: number, y: number, rot: number, fn: () => void) => {
  c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore();
};
/** Pointed petal growing from the origin along -y. */
export const petal = (c: Ctx, len: number, wid: number) => {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(wid, -len * 0.3, wid * 0.8, -len * 0.75, 0, -len);
  c.bezierCurveTo(-wid * 0.8, -len * 0.75, -wid, -len * 0.3, 0, 0);
};
export const leaf = (c: Ctx, len: number, fill: string, vein: string) => {
  petal(c, len, len * 0.34); c.fillStyle = fill; c.fill();
  c.strokeStyle = vein; c.lineWidth = Math.max(0.6, len * 0.025);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len * 0.85); c.stroke();
};
/** Layered bloom. */
export const bloom = (c: Ctx, r: number, a: string, b: string, d: string, n = 8) => {
  [[1, a, 0], [0.7, b, 0.5], [0.42, a, 0]].forEach(([k, col, off]) => {
    for (let i = 0; i < n; i++) at(c, 0, 0, ((i + (off as number)) / n) * TAU, () => {
      petal(c, r * (k as number), r * 0.36 * (k as number)); c.fillStyle = col as string; c.fill();
      c.strokeStyle = d; c.globalAlpha *= 0.35; c.lineWidth = r * 0.015; c.stroke();
    });
  });
  dot(c, 0, 0, r * 0.15, d);
};
/** Marigold: rings of round florets. */
export const marigold = (c: Ctx, r: number, a: string, b: string) => {
  for (let ring = 3; ring >= 1; ring--) {
    const n = 5 + ring * 4, rr = (r * ring) / 3.8;
    for (let i = 0; i < n; i++) dot(c, Math.cos((i / n) * TAU + ring) * rr, Math.sin((i / n) * TAU + ring) * rr, r * 0.24, ring % 2 ? a : b);
  }
  dot(c, 0, 0, r * 0.2, b);
};
/** Same colour with no opacity. Fading to 'transparent' would fade through black and look like smoke. */
export const clear = (hex: string) => `${hex.slice(0, 7)}00`;
export const heart = (c: Ctx, s: number, fill: string) => {
  c.beginPath(); c.moveTo(0, s * 0.35);
  c.bezierCurveTo(-s * 0.9, -s * 0.25, -s * 0.45, -s * 0.85, 0, -s * 0.35);
  c.bezierCurveTo(s * 0.45, -s * 0.85, s * 0.9, -s * 0.25, 0, s * 0.35);
  c.fillStyle = fill; c.fill();
};
export const star = (c: Ctx, r: number, points: number, inner: number, fill: string) => {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const q = (i / (points * 2)) * TAU - Math.PI / 2, rr = i % 2 ? r * inner : r;
    c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
};
export const line = (c: Ctx, col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w; };
export const daisy = (c: Ctx, r: number, a: string, mid: string, n = 9) => {
  for (let i = 0; i < n; i++) at(c, 0, 0, (i / n) * TAU, () => { c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.25, r * 0.42, 0, 0, TAU); c.fillStyle = a; c.fill(); });
  dot(c, 0, 0, r * 0.3, mid);
};
/** Small rose: overlapping rounded petals around a spiral. */
export const rose = (c: Ctx, r: number, a: string, b: string) => {
  for (const [k, n, col] of [[1, 6, a], [0.72, 5, b], [0.46, 4, a]] as const) for (let i = 0; i < n; i++) at(c, 0, 0, (i / n) * TAU + k * 2, () => dot(c, 0, -r * k * 0.52, r * k * 0.5, col));
  line(c, b, r * 0.06); c.beginPath(); for (let i = 0; i < 22; i++) { const q = i * 0.45, d = r * 0.012 * i; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } c.stroke();
};
export const sprig = (c: Ctx, len: number, n: number, size: number, cols: string[], stem: string) => {
  line(c, stem, Math.max(1.2, len * 0.008)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.06, -len * 0.5, 0, -len); c.stroke();
  for (let i = 0; i < n; i++) { const u = (i + 0.6) / n, s = size * (1 - u * 0.45); at(c, len * 0.12 * u * (1 - u), -len * u, i % 2 ? 0.95 : -0.95, () => leaf(c, s, cols[i % cols.length], stem)); }
  at(c, 0, -len, 0, () => leaf(c, size * 0.55, cols[0], stem));
};
