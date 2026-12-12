// Tiny UI sound kit, synthesized with Web Audio: no audio files.
let ctx: AudioContext | null = null;
let enabled = false;

export const setSoundEnabled = (v: boolean) => {
  enabled = v;
  if (v) {
    ctx ??= new AudioContext();
    ctx.resume();
    startMusic();
  } else {
    stopMusic();
  }
};

/**
 * Browsers only start audio after a user gesture. When sound was left ON from a previous visit,
 * start it at the first click / key press on the page.
 */
export const resumeOnGesture = () => {
  const go = () => {
    if (enabled) setSoundEnabled(true);
    window.removeEventListener("pointerdown", go);
    window.removeEventListener("keydown", go);
  };
  window.addEventListener("pointerdown", go);
  window.addEventListener("keydown", go);
};

// ---------- background music ----------
// An original loop generated live with Web Audio (no recorded music, rules art. 9.1):
// 100 BPM, A minor - F - C - G, soft pad, bass, kick and hats.

const BPM = 100;
const STEP = 60 / BPM / 2; // eighth notes
const CHORDS = [
  [57, 60, 64], // Am
  [53, 57, 60], // F
  [48, 52, 55], // C
  [55, 59, 62], // G
];
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

let music: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let step = 0;
let noise: AudioBuffer | null = null;

function voice(freq: number, t: number, dur: number, type: OscillatorType, gain: number, cutoff = 4000) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  const lp = ctx!.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = cutoff;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.08, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp).connect(g).connect(music!);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function kick(t: number) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(music!);
  o.start(t);
  o.stop(t + 0.32);
}

function hat(t: number, gain: number) {
  noise ??= (() => {
    const b = ctx!.createBuffer(1, ctx!.sampleRate * 0.1, ctx!.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  })();
  const src = ctx!.createBufferSource();
  const hp = ctx!.createBiquadFilter();
  const g = ctx!.createGain();
  src.buffer = noise;
  hp.type = "highpass";
  hp.frequency.value = 7000;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(hp).connect(g).connect(music!);
  src.start(t);
  src.stop(t + 0.06);
}

function schedule() {
  if (!ctx || !music) return;
  while (nextTime < ctx.currentTime + 0.25) {
    const bar = Math.floor(step / 8) % CHORDS.length;
    const pos = step % 8;
    const chord = CHORDS[bar];
    if (pos === 0) chord.forEach((n) => voice(hz(n), nextTime, STEP * 8, "triangle", 0.12, 1800));
    if (pos % 2 === 0) voice(hz(chord[0] - 24), nextTime, STEP * 1.6, "sawtooth", 0.16, 500);
    if (pos === 0 || pos === 4) kick(nextTime);
    hat(nextTime, pos % 2 ? 0.08 : 0.04);
    if (pos === 3 || pos === 7) voice(hz(chord[(step >> 3) % 3] + 12), nextTime, STEP * 1.5, "sine", 0.06, 3000);
    nextTime += STEP;
    step++;
  }
}

function startMusic() {
  if (!ctx || music) return;
  music = ctx.createGain();
  music.gain.setValueAtTime(0.0001, ctx.currentTime);
  music.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 1.5);
  music.connect(ctx.destination);
  nextTime = ctx.currentTime + 0.1;
  step = 0;
  timer = setInterval(schedule, 100);
}

function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
  if (ctx && music) {
    const m = music;
    m.gain.cancelScheduledValues(ctx.currentTime);
    m.gain.setValueAtTime(Math.max(m.gain.value, 0.0001), ctx.currentTime);
    m.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    setTimeout(() => m.disconnect(), 500);
  }
  music = null;
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", gain = 0.08, delay = 0, slideTo?: number) {
  if (!enabled) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  hover: () => tone(1800, 0.03, "sine", 0.025),
  click: () => tone(520, 0.06, "square", 0.04, 0, 260),
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.07, i * 0.07)),
  fail: () => tone(180, 0.35, "sawtooth", 0.06, 0, 90),
  coin: () => { tone(988, 0.08, "square", 0.04); tone(1319, 0.2, "square", 0.04, 0.08); },
};
