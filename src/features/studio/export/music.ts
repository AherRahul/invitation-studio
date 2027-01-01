import { rng } from '../engine/motion';
import type { Project } from '../engine/types';

/**
 * Background music worked out note by note in the browser, so there is no recording and no
 * licence to worry about. Every track is made to the exact length of the video.
 */
const RATE = 44100;
type Track = Exclude<Project['music']['track'], 'none' | 'upload'>;

/** Plucked string (Karplus-Strong): a burst of noise circling a short, slowly fading loop. */
function pluck(out: Float32Array, at: number, hz: number, secs: number, gain: number, bright: number, r: () => number) {
  const n = Math.max(2, Math.round(RATE / hz)), ring = Float32Array.from({ length: n }, () => r() * 2 - 1);
  const start = Math.round(at * RATE), end = Math.min(out.length, start + secs * RATE);
  for (let i = start, k = 0; i < end; i++, k = (k + 1) % n) {
    const next = (k + 1) % n, v = ring[k];
    ring[k] = (v * bright + ring[next] * (1 - bright)) * 0.9965;
    out[i] += v * gain * Math.min(1, (end - i) / 2000);
  }
}
function bell(out: Float32Array, at: number, hz: number, secs: number, gain: number) {
  const start = Math.round(at * RATE), end = Math.min(out.length, start + secs * RATE);
  for (let i = start; i < end; i++) {
    const t = (i - start) / RATE, w = 2 * Math.PI * hz * t;
    out[i] += gain * Math.min(1, t * 400) * (Math.sin(w) * Math.exp(-t * 2.6) + 0.35 * Math.sin(w * 3.01) * Math.exp(-t * 6) + 0.12 * Math.sin(w * 5.4) * Math.exp(-t * 11));
  }
}
function drum(out: Float32Array, at: number, low: boolean, gain: number, r: () => number) {
  const start = Math.round(at * RATE), end = Math.min(out.length, start + 0.28 * RATE);
  for (let i = start; i < end; i++) {
    const t = (i - start) / RATE;
    out[i] += low ? gain * Math.sin(2 * Math.PI * (58 * t + 5 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 14) : gain * 0.4 * (r() * 2 - 1) * Math.exp(-t * 42);
  }
}

const hz = (semi: number, root = 261.63) => root * 2 ** (semi / 12);
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

function compose(track: Track, secs: number): Float32Array {
  const out = new Float32Array(Math.ceil(secs * RATE)), r = rng(track.length * 97);
  const drone = (gain: number, step: number) => { for (let t = 0, i = 0; t < secs; t += step, i++) pluck(out, t, hz([-5, 0, 0, -12][i % 4], 130.81), 4, gain, 0.62, r); };
  const walk = (step: number, play: (t: number, semi: number, strong: boolean) => void, rest: number) => {
    let at = 4;
    for (let t = step * 2, i = 0; t < secs - 0.6; t += step, i++) {
      at = Math.min(PENTA.length - 1, Math.max(0, at + Math.round((r() - 0.5) * 4)));
      if (i % 8 === 0) at = [4, 2, 5, 0][(i / 8) % 4]; // each phrase starts from a home note
      if (i % 4 === 0 || r() > rest) play(t, PENTA[at], i % 4 === 0);
    }
  };
  if (track === 'tanpura') { drone(0.32, 0.85); walk(1.1, (t, n) => pluck(out, t, hz(n), 3, 0.2, 0.5, r), 0.45); }
  else if (track === 'santoor') {
    drone(0.15, 1.1);
    walk(0.3, (t, n, strong) => { pluck(out, t, hz(n, 392), 2.2, strong ? 0.32 : 0.2, 0.78, r); if (strong) pluck(out, t + 0.075, hz(n, 392), 1.6, 0.13, 0.78, r); }, 0.3);
  } else if (track === 'musicbox') {
    walk(0.36, (t, n, strong) => { bell(out, t, hz(n, 523.25), 2, strong ? 0.26 : 0.17); if (strong) bell(out, t, hz(n - 12, 523.25), 2.4, 0.12); }, 0.35);
  } else {
    const beat = 60 / 116;
    for (let t = 0, i = 0; t < secs - 0.3; t += beat / 2, i++) { if (i % 4 === 0 || i % 8 === 3) drum(out, t, true, 0.55, r); if (i % 4 === 2) drum(out, t, false, 0.6, r); else if (i % 2) drum(out, t, false, 0.16, r); }
    for (let t = 0, i = 0; t < secs; t += beat * 4, i++) for (const n of [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]][i % 4]) pluck(out, t, hz(n, 130.81), 2, 0.16, 0.6, r);
    walk(beat / 2, (t, n, strong) => pluck(out, t, hz(n, 392), 1.2, strong ? 0.26 : 0.18, 0.72, r), 0.4);
  }
  return out;
}

/** The finished sound for a video, or null for silence. */
export async function makeSoundtrack(music: Project['music'], secs: number, file: () => Promise<Blob | undefined>): Promise<AudioBuffer | null> {
  if (music.track === 'none' || music.volume <= 0 || secs <= 0) return null;
  const len = Math.ceil(secs * RATE), out = new AudioBuffer({ length: len, numberOfChannels: 2, sampleRate: RATE });
  let sides: Float32Array[];
  if (music.track === 'upload') {
    const blob = await file();
    if (!blob) return null;
    const src = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(await blob.arrayBuffer()).catch(() => { throw new Error('This music file could not be read. Use an MP3, M4A or WAV file.'); });
    sides = [0, Math.min(1, src.numberOfChannels - 1)].map((c) => { const d = src.getChannelData(c); return Float32Array.from({ length: len }, (_, i) => d[i % d.length]); });
  } else {
    const dry = compose(music.track, secs);
    // Two slightly different echoes give a mono line some width.
    sides = [0.043, 0.061].map((gap) => { const d = Math.round(gap * RATE); return dry.map((v, i) => v + (dry[i - d] ?? 0) * 0.28 + (dry[i - d * 3] ?? 0) * 0.14); });
    // Bring every track to the same loudness and never let it clip.
    const peak = sides.reduce((m, s) => s.reduce((a, v) => Math.max(a, Math.abs(v)), m), 0.001);
    sides = sides.map((s) => s.map((v) => (v / peak) * 0.8));
  }
  const fadeOut = Math.min(1.6, secs / 3) * RATE, fadeIn = 0.15 * RATE;
  sides.forEach((s, c) => out.copyToChannel(s.map((v, i) => v * music.volume * Math.min(1, i / fadeIn, (len - i) / fadeOut)) as Float32Array<ArrayBuffer>, c));
  return out;
}
