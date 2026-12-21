import { OPEN_STRINGS } from '../theory/notes';
import type { Shape } from '../theory/shapes';
import { shapeFor } from '../theory/shapes';

let ctx: AudioContext | null = null;
const buffers = new Map<number, AudioBuffer>();

/** The shared AudioContext, created and resumed on first use (needs a user gesture on mobile). */
export function audio(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export const now = (): number => audio().currentTime;

/** Karplus-Strong plucked string for a MIDI note, cached per note. */
function stringBuffer(midi: number): AudioBuffer {
  const cached = buffers.get(midi);
  if (cached) return cached;
  const c = audio();
  const sr = c.sampleRate;
  const freq = 440 * 2 ** ((midi - 69) / 12);
  const period = Math.max(2, Math.round(sr / freq));
  const len = Math.floor(sr * 2.2);
  const b = c.createBuffer(1, len, sr);
  const d = b.getChannelData(0);
  for (let i = 0; i < period; i++) d[i] = Math.random() * 2 - 1;
  const decay = midi < 50 ? 0.9975 : 0.996;
  for (let i = period; i < len; i++) d[i] = decay * 0.5 * (d[i - period]! + d[i - period + 1]!);
  buffers.set(midi, b);
  return b;
}

export function pluck(midi: number, at: number, volume: number): void {
  const c = audio();
  const s = c.createBufferSource();
  const g = c.createGain();
  s.buffer = stringBuffer(midi);
  g.gain.value = volume;
  s.connect(g).connect(c.destination);
  s.start(at);
}

/** Strums a shape. Down strums all six strings low→high, up strums the top four high→low. */
export function strumShape(f: Shape | null, dir: 'D' | 'U' = 'D', at?: number, volume?: number): void {
  if (!f) return;
  const t = at ?? now() + 0.01;
  const v = volume ?? 0.33;
  const order = dir === 'U' ? [5, 4, 3, 2] : [0, 1, 2, 3, 4, 5];
  let k = 0;
  for (const i of order) {
    if (f[i]! >= 0) {
      pluck(OPEN_STRINGS[i]! + f[i]!, t + k * 0.018, dir === 'U' ? v * 0.7 : v);
      k++;
    }
  }
}

/** Plays the sounding strings one by one. */
export function arpShape(f: Shape | null): void {
  if (!f) return;
  const t = now() + 0.02;
  let k = 0;
  f.forEach((x, i) => {
    if (x >= 0) {
      pluck(OPEN_STRINGS[i]! + x, t + k * 0.16, 0.4);
      k++;
    }
  });
}

/** A muted "chuk": a short burst of decaying noise. */
export function mute(at: number): void {
  const c = audio();
  const o = c.createBufferSource();
  const g = c.createGain();
  const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.05), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  o.buffer = b;
  g.gain.value = 0.22;
  o.connect(g).connect(c.destination);
  o.start(at);
}

/** Metronome click; accented beats are higher. */
export function click(at: number, accent: boolean, volume = 0.35): void {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = accent ? 1500 : 950;
  g.gain.setValueAtTime(volume, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + 0.06);
}

export const playChord = (name: string, easy = false): void => strumShape(shapeFor(name, easy), 'D');
