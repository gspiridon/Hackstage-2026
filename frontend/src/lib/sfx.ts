// Tiny UI sound kit, synthesized with Web Audio: no audio files.
let ctx: AudioContext | null = null;
let enabled = false;

export const setSoundEnabled = (v: boolean) => {
  enabled = v;
  if (v) {
    ctx ??= new AudioContext();
    ctx.resume();
  }
};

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
