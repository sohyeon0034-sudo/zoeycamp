/**
 * 효과음: every sound here is synthesized in the browser from noise and simple tones (Web Audio),
 * so there are no audio files and no licences to track. Soft and quiet on purpose — this is a resting game.
 */
const KEY = 'zc-sfx';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let white: AudioBuffer | null = null, brown: AudioBuffer | null = null;
let enabled = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();
const listeners = new Set<() => void>();

export const sfxEnabled = () => enabled;
export function setSfxEnabled(on: boolean) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (master && ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.2);
  listeners.forEach(f => f());
}
export const onSfxChange = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** Audio may only start after a tap: call from a pointer handler (App does this once). */
export function unlockSfx() {
  if (!ctx) {
    const C = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!C) return;
    ctx = new C() as AudioContext;
    master = ctx.createGain(); master.gain.value = enabled ? 1 : 0; master.connect(ctx.destination);
    const n = ctx.sampleRate * 2;
    white = ctx.createBuffer(1, n, ctx.sampleRate); brown = ctx.createBuffer(1, n, ctx.sampleRate);
    const w = white.getChannelData(0), b = brown.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; w[i] = r; last = (last + 0.02 * r) / 1.02; b[i] = last * 3.5; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
const ready = () => !!ctx && !!master && enabled && ctx.state === 'running';

function noise(kind: 'white' | 'brown' = 'white') {
  const s = ctx!.createBufferSource(); s.buffer = kind === 'white' ? white : brown; s.loop = true;
  s.loopStart = Math.random(); s.loopEnd = s.loopStart + 0.9; // a random slice, so loops don't phase-match
  return s;
}
const gain = (v: number) => { const g = ctx!.createGain(); g.gain.value = v; return g; };
const filter = (type: BiquadFilterType, f: number, q = 0.7) => { const x = ctx!.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
const pan = (p: number) => { if (!ctx!.createStereoPanner) return gain(1); const x = ctx!.createStereoPanner(); x.pan.value = p; return x; };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** A single tone blip: frequency glides from f0 to f1 over dur, with a soft envelope. */
function blip(f0: number, f1: number, dur: number, vol: number, at = 0, type: OscillatorType = 'sine', out: AudioNode = master!) {
  const t = ctx!.currentTime + at, o = ctx!.createOscillator(), g = gain(0);
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
}
/** A short shaped noise burst through a filter (clicks, crackles, splashes). */
function burst(type: BiquadFilterType, f0: number, f1: number, dur: number, vol: number, at = 0, attack = 0.005, out: AudioNode = master!) {
  const t = ctx!.currentTime + at, s = noise(), fl = filter(type, f0, 0.9), g = gain(0);
  fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.05);
}

// ---------- one-shots ----------
export type OneShot = 'steam' | 'splash' | 'pour' | 'chop' | 'drop';
export function play(name: OneShot) {
  if (!ready()) return;
  switch (name) {
    case 'steam': // 로울리: water on hot stones — a bright hiss that softens as the steam rises
      burst('highpass', 3500, 1400, 2.6, 0.22, 0, 0.04);
      burst('bandpass', 6000, 2500, 1.2, 0.12, 0.02, 0.01);
      for (let i = 0; i < 10; i++) burst('highpass', 4000, 3000, 0.02, rnd(0.05, 0.12), rnd(0, 0.5));
      break;
    case 'splash': // stepping into the onsen
      burst('lowpass', 2600, 300, 0.9, 0.28, 0, 0.01);
      for (let i = 0; i < 8; i++) blip(rnd(300, 500), rnd(700, 1100), 0.07, 0.05, 0.25 + i * rnd(0.06, 0.14));
      break;
    case 'pour': { // kettle / teapot pour: a rising watery tone
      const t = ctx!.currentTime, s = noise(), f = filter('bandpass', 500, 4), g = gain(0);
      f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + 2.4);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.15); g.gain.setValueAtTime(0.18, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 2.6);
      s.connect(f).connect(g).connect(master!); s.start(t); s.stop(t + 2.7);
      break;
    }
    case 'chop': // knife on a wooden board, tok-tok-tok
      for (let i = 0; i < 3; i++) { blip(220, 120, 0.06, 0.16, i * 0.18, 'triangle'); burst('bandpass', 2500, 1800, 0.025, 0.08, i * 0.18); }
      break;
    case 'drop': blip(1400, 700, 0.12, 0.06); break;
  }
}

// ---------- loops ----------
export type LoopName = 'water' | 'sauna' | 'fire' | 'sizzle' | 'boil' | 'birds' | 'wind';
type Loop = { stop: () => void };

function loop(name: LoopName, vol: number): Loop | null {
  if (!ctx || !master) return null;
  const out = gain(0); out.connect(master);
  const t0 = ctx.currentTime; out.gain.setTargetAtTime(vol, t0, 0.6); // fade in gently
  const sources: AudioScheduledSourceNode[] = [];
  const timers: number[] = [];
  const every = (min: number, max: number, f: () => void) => { const tick = () => { if (ready()) f(); timers.push(window.setTimeout(tick, rnd(min, max))); }; timers.push(window.setTimeout(tick, rnd(min, max) * 0.5)); };
  const bed = (kind: 'white' | 'brown', type: BiquadFilterType, f: number, v: number, lfoHz = 0, lfoDepth = 0) => {
    const s = noise(kind), fl = filter(type, f), g = gain(v);
    s.connect(fl).connect(g).connect(out); s.start(); sources.push(s);
    if (lfoHz) { const l = ctx!.createOscillator(), d = gain(lfoDepth); l.frequency.value = lfoHz; l.connect(d).connect(g.gain); l.start(); sources.push(l); }
    return fl;
  };
  switch (name) {
    case 'water': // lapping hot-spring water with the odd drip
      bed('brown', 'lowpass', 500, 0.5, 0.13, 0.25);
      bed('white', 'bandpass', 900, 0.03, 0.21, 0.02);
      every(1400, 4200, () => blip(rnd(900, 1500), rnd(500, 700), 0.14, 0.05, 0, 'sine', out));
      break;
    case 'sauna': // the stove's low hum and wood crackle
      bed('brown', 'lowpass', 220, 0.6);
      every(90, 420, () => burst('highpass', rnd(1500, 3500), 1200, rnd(0.01, 0.03), rnd(0.03, 0.1), 0, 0.002, out));
      break;
    case 'fire': // campfire
      bed('brown', 'lowpass', 300, 0.55, 0.3, 0.15);
      every(60, 300, () => burst('highpass', rnd(1200, 4000), 900, rnd(0.008, 0.04), rnd(0.05, 0.16), 0, 0.002, out));
      break;
    case 'sizzle': { // pan / grill
      bed('white', 'highpass', 3200, 0.1);
      every(50, 120, () => burst('highpass', rnd(3000, 6000), 2500, rnd(0.02, 0.08), rnd(0.02, 0.07), 0, 0.003, out));
      every(500, 1600, () => burst('bandpass', rnd(1500, 3000), 1000, 0.03, 0.1, 0, 0.002, out));
      break;
    }
    case 'boil': // bubbling pot
      bed('brown', 'lowpass', 260, 0.35);
      every(60, 220, () => blip(rnd(160, 320), rnd(420, 900), rnd(0.04, 0.08), rnd(0.03, 0.07), 0, 'sine', out));
      break;
    case 'birds': { // a few small birds, now and then, left and right
      every(2500, 8000, () => {
        const p = pan(rnd(-0.7, 0.7)); p.connect(out);
        const kind = Math.floor(Math.random() * 3), n = 2 + Math.floor(Math.random() * 4), base = rnd(2600, 4200);
        for (let i = 0; i < n; i++) {
          const at = i * rnd(0.09, 0.16);
          if (kind === 0) blip(base, base * 1.25, 0.07, 0.05, at, 'sine', p);
          else if (kind === 1) blip(base * 1.2, base * 0.8, 0.09, 0.045, at, 'sine', p);
          else { blip(base, base * 1.5, 0.04, 0.04, at, 'sine', p); blip(base * 1.4, base, 0.05, 0.035, at + 0.05, 'sine', p); }
        }
      });
      break;
    }
    case 'wind': { // a soft breeze that swells and fades
      const fl = bed('white', 'bandpass', 500, 0.08, 0.07, 0.05);
      fl.Q.value = 0.5;
      every(3000, 7000, () => fl.frequency.setTargetAtTime(rnd(300, 900), ctx!.currentTime, 2));
      break;
    }
  }
  return {
    stop: () => {
      timers.forEach(clearTimeout);
      const t = ctx!.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.4);
      window.setTimeout(() => { sources.forEach(s => { try { s.stop(); } catch { /* already stopped */ } }); out.disconnect(); }, 2000);
    },
  };
}

/** Keep exactly these loops playing (at these volumes); start new ones, fade out the rest. */
const live = new Map<string, Loop>();
export function setLoops(want: Partial<Record<LoopName, number>>) {
  const keys = new Set(Object.entries(want).filter(([, v]) => v && v > 0).map(([k, v]) => `${k}:${v}`));
  for (const [k, l] of live) if (!keys.has(k)) { l.stop(); live.delete(k); }
  if (!ctx) return;
  for (const k of keys) if (!live.has(k)) { const [n, v] = k.split(':'); const l = loop(n as LoopName, Number(v)); if (l) live.set(k, l); }
}

/** For checks: audio state and the loops now playing. */
export const sfxState = () => ({ ctx: ctx?.state ?? 'none', loops: [...live.keys()] });
if (import.meta.env.DEV) (window as any).__zcSfx = { state: sfxState, play };
