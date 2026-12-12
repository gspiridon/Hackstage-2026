"use client";

// Live 3D turntable built entirely from code: no models, no video.
// Scroll directs the camera (hero → close-up → apart → around → back), the cursor
// rotates the studio light, and "hold to play" spins the record with a synthesized beat.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useStore } from "@/lib/store";
import { reducedMotion } from "./motion";

type Shot = { at: number; polar: number; azimuth: number; dist: number; explode: number };

const CUES: Shot[] = [
  { at: 0.0, polar: 58, azimuth: 25, dist: 7.2, explode: 0 },
  { at: 0.25, polar: 22, azimuth: 70, dist: 4.2, explode: 0 },
  { at: 0.5, polar: 68, azimuth: 120, dist: 8.2, explode: 1 },
  { at: 0.75, polar: 50, azimuth: 250, dist: 7.6, explode: 0.55 },
  { at: 1.0, polar: 58, azimuth: 385, dist: 7.2, explode: 0 },
];

const BEATS = [
  { ro: ["Descoperă", "artiștii de mâine."], en: ["Discover", "tomorrow's artists."] },
  { ro: ["Ascultă", "înaintea tuturor."], en: ["Listen", "before everyone."] },
  { ro: ["Fiecare fan", "e o piesă din hit."], en: ["Every fan", "is part of the hit."] },
  { ro: ["Joacă. Promovează.", "Câștigă."], en: ["Play. Promote.", "Win."] },
  { ro: ["Cine", "urmează?"], en: ["Who's", "next?"] },
];

const CALLOUTS = [
  { part: "arm", side: "right", ro: "Fanul e acul", en: "The fan is the needle" },
  { part: "spindle", side: "left", ro: "Artistul emergent", en: "The emerging artist" },
  { part: "label", side: "right", ro: "Global Records", en: "Global Records" },
  { part: "record", side: "left", ro: "Muzica nouă", en: "New music" },
  { part: "plinth", side: "right", ro: "Comunitatea de fani", en: "The fan community" },
] as const;

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function shotAt(p: number): Shot {
  for (let i = 0; i < CUES.length - 1; i++) {
    const a = CUES[i], b = CUES[i + 1];
    if (p <= b.at) {
      const t = smooth(clamp01((p - a.at) / (b.at - a.at)));
      const mix = (x: number, y: number) => x + (y - x) * t;
      return { at: p, polar: mix(a.polar, b.polar), azimuth: mix(a.azimuth, b.azimuth), dist: mix(a.dist, b.dist), explode: mix(a.explode, b.explode) };
    }
  }
  return CUES[CUES.length - 1];
}

/** Concentric grooves, drawn once at boot and used as a bump + roughness map. */
function grooveTexture() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = "#777";
  g.fillRect(0, 0, size, size);
  for (let r = size * 0.17; r < size * 0.5; r += 1.6) {
    const v = 90 + Math.random() * 90;
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    g.stroke();
  }
  // Track gaps between songs.
  for (const f of [0.26, 0.33, 0.41]) {
    g.strokeStyle = "#ddd";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(size / 2, size / 2, size * f, 0, Math.PI * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

function labelTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ff2e93";
  g.fillRect(0, 0, size, size);
  g.fillStyle = "#0a0a0a";
  g.textAlign = "center";
  g.font = "bold 92px Impact, 'Arial Narrow', sans-serif";
  g.fillText("FAN/STAGE", size / 2, size / 2 + 10);
  g.font = "26px 'Courier New', monospace";
  g.fillText("GLOBAL RECORDS · SIDE A", size / 2, size / 2 + 64);
  g.fillText("33 ⅓ RPM", size / 2, size / 2 - 96);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

class Beat {
  ctx: AudioContext;
  master: GainNode;
  timer = 0;
  next = 0;
  step = 0;
  onBeat: () => void;
  constructor(onBeat: () => void) {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.onBeat = onBeat;
  }
  kick(t: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.4);
  }
  hat(t: number, level: number) {
    const len = 0.05 * this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(hp).connect(g).connect(this.master);
    src.start(t);
  }
  bass(t: number, f: number) {
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.frequency.value = f;
    o.connect(lp).connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.25);
  }
  start() {
    this.ctx.resume();
    const sixteenth = 60 / 122 / 4;
    const notes = [55, 55, 65.4, 49];
    this.next = this.ctx.currentTime + 0.05;
    this.timer = window.setInterval(() => {
      while (this.next < this.ctx.currentTime + 0.12) {
        const s = this.step % 16;
        if (s % 4 === 0) {
          this.kick(this.next);
          const delay = (this.next - this.ctx.currentTime) * 1000;
          setTimeout(this.onBeat, Math.max(0, delay));
        }
        this.hat(this.next, s % 4 === 2 ? 0.35 : 0.12);
        if (s % 4 === 2 || s === 15) this.bass(this.next, notes[Math.floor(this.step / 16) % 4]);
        this.next += sixteenth;
        this.step++;
      }
    }, 25);
  }
  stop() {
    clearInterval(this.timer);
    this.ctx.suspend();
  }
}

export function VinylHero() {
  const s = useStore();
  const section = useRef<HTMLElement>(null);
  const canvasBox = useRef<HTMLDivElement>(null);
  const api = useRef<{ setPlaying: (v: boolean) => void; setBlueprint: (v: boolean) => void; pulse: () => void } | null>(null);
  const beat = useRef<Beat | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [blueprint, setBlueprint] = useState(false);
  const [hold, setHold] = useState(0);
  const holdRaf = useRef(0);
  const calloutEls = useRef<(HTMLDivElement | null)[]>([]);
  const lineEls = useRef<(SVGLineElement | null)[]>([]);

  useEffect(() => {
    const box = canvasBox.current!;
    const reduced = reducedMotion();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    const isPhone = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isPhone ? 1.75 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    // Magenta rim light and a cool key, like a club stage.
    const rim = new THREE.PointLight("#ff2e93", 60, 20);
    rim.position.set(-4, 2.5, -3);
    scene.add(rim);
    const key = new THREE.DirectionalLight("#ffffff", 1.2);
    key.position.set(3, 6, 4);
    scene.add(key);

    const grooves = grooveTexture();
    const mats = {
      vinyl: new THREE.MeshPhysicalMaterial({ color: "#0b0b0d", roughness: 0.32, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, bumpMap: grooves, bumpScale: 0.6, roughnessMap: grooves }),
      label: new THREE.MeshPhysicalMaterial({ map: labelTexture(), roughness: 0.55, clearcoat: 0.3 }),
      labelEdge: new THREE.MeshPhysicalMaterial({ color: "#ff2e93", roughness: 0.5 }),
      satin: new THREE.MeshPhysicalMaterial({ color: "#b9b6b0", metalness: 1, roughness: 0.32 }),
      polished: new THREE.MeshPhysicalMaterial({ color: "#e8e6e1", metalness: 1, roughness: 0.08 }),
      plinth: new THREE.MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.95, metalness: 0, envMapIntensity: 0.25 }),
      rubber: new THREE.MeshPhysicalMaterial({ color: "#1c1c1f", roughness: 0.9 }),
      glow: new THREE.MeshBasicMaterial({ color: "#ff2e93" }),
    };
    const wire = new THREE.MeshBasicMaterial({ color: "#ff2e93", wireframe: true, transparent: true, opacity: 0.55 });

    const root = new THREE.Group();
    scene.add(root);

    type Part = { obj: THREE.Object3D; base: THREE.Vector3; lift: THREE.Vector3; order: number };
    const parts: Part[] = [];
    const add = (obj: THREE.Object3D, lift: [number, number, number], order: number) => {
      root.add(obj);
      parts.push({ obj, base: obj.position.clone(), lift: new THREE.Vector3(...lift), order });
    };

    // Plinth with a polished bevel line and a glowing status strip.
    const plinth = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.32, 3.7), mats.plinth);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.03, 3.74), mats.polished);
    trim.position.y = 0.12; // sits under the top face, so only a polished edge line shows
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.04), mats.glow);
    strip.position.set(1.4, 0.02, 1.86);
    plinth.add(body, trim, strip);
    plinth.position.y = -0.3;
    add(plinth, [0, -0.9, 0], 0.05);

    // Platter: satin top, polished edge.
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.12, 128), [mats.polished, mats.satin, mats.satin]);
    platter.position.set(-0.45, -0.06, 0);
    add(platter, [0, -0.2, 0], 0.3);

    const mat = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.02, 128), mats.rubber);
    mat.position.set(-0.45, 0.01, 0);
    add(mat, [0, 0.35, 0], 0.45);

    // The record and its label spin together.
    const record = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.025, 160), mats.vinyl);
    record.add(disc);
    record.position.set(-0.45, 0.04, 0);
    add(record, [0, 1.2, 0], 0.7);

    const labelGroup = new THREE.Group();
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.03, 96), [mats.labelEdge, mats.label, mats.label]);
    labelGroup.add(label);
    labelGroup.position.set(-0.45, 0.06, 0);
    add(labelGroup, [0, 1.9, 0], 0.85);

    // The emerging artist: thicker and glowing so it reads as its own part in the exploded view,
    // and lifted only just above the label so it stays inside the frame.
    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.36, 32),
      new THREE.MeshPhysicalMaterial({ color: "#ff2e93", emissive: "#ff2e93", emissiveIntensity: 0.7, metalness: 0.3, roughness: 0.25, clearcoat: 1 }),
    );
    spindle.position.set(-0.45, 0.16, 0);
    add(spindle, [0, 1.95, 0], 0.95);

    // Tonearm on a pivot.
    const arm = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.18, 48), [mats.polished, mats.satin, mats.satin]);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 24), mats.polished);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(-1.15, 0.16, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.16), mats.satin);
    head.position.set(-2.32, 0.13, 0);
    const counter = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 32), mats.satin);
    counter.rotation.z = Math.PI / 2;
    counter.position.set(0.32, 0.16, 0);
    arm.add(base, tube, head, counter);
    arm.position.set(1.75, 0.05, -1.2);
    add(arm, [1.1, 1.4, -0.6], 1);

    const named: Record<string, THREE.Object3D> = { arm, spindle, label: labelGroup, record, plinth };
    const tmp = new THREE.Vector3();

    const allMeshes: THREE.Mesh[] = [];
    root.traverse((o) => { if ((o as THREE.Mesh).isMesh) allMeshes.push(o as THREE.Mesh); });
    const originals = new Map(allMeshes.map((m) => [m, m.material]));

    // State driven from React.
    let playing = false;
    let spin = 0;
    let armAngle = 0.55; // resting, off the record
    let pulse = 0;
    let target = shotAt(0);
    const current = { ...target };
    let cursorX = 0, cursorY = 0;
    let visible = true;
    let distScale = 1;

    api.current = {
      setPlaying: (v) => { playing = v; },
      setBlueprint: (v) => { allMeshes.forEach((m) => { m.material = v ? wire : originals.get(m)!; }); },
      pulse: () => { pulse = 1; },
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = box;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Frame by size: keep the whole deck on screen on phones too.
      camera.fov = w / h < 0.8 ? 46 : 32;
      distScale = w / h < 0.8 ? 1.45 : 1;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const onScroll = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = clamp01(-r.top / Math.max(1, total));
      target = shotAt(p);
      setProgress(p);
    };
    requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });

    const onMove = (e: PointerEvent) => {
      cursorX = (e.clientX / window.innerWidth) * 2 - 1;
      cursorY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(box);

    const clock = new THREE.Clock();
    let raf = 0;
    let slowFrames = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (dt > 1 / 38) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 90 && renderer.getPixelRatio() > 1) {
        renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25));
        slowFrames = 0;
      }

      const ease = reduced ? 1 : 1 - Math.pow(0.002, dt);
      (Object.keys(current) as (keyof Shot)[]).forEach((k) => { current[k] += (target[k] - current[k]) * ease; });

      // One clock drives every moving part.
      const targetSpin = playing ? 3.5 : 0;
      spin += (targetSpin - spin) * (1 - Math.pow(0.05, dt));
      record.rotation.y -= spin * dt;
      labelGroup.rotation.y = record.rotation.y;
      platter.rotation.y = record.rotation.y;
      armAngle += ((playing ? 0.12 : 0.55) - armAngle) * (1 - Math.pow(0.02, dt));
      arm.rotation.y = armAngle;
      pulse *= Math.pow(0.004, dt);
      labelGroup.scale.setScalar(1 + pulse * 0.08);
      rim.intensity = 60 + pulse * 120 + (playing ? 25 : 0);
      (mats.glow.color as THREE.Color).set(playing ? "#ff2e93" : "#5a1a3a");

      // Exploded view: top parts leave first and come back last.
      for (const pt of parts) {
        const delay = (1 - pt.order) * 0.42;
        const t = smooth(clamp01((current.explode - delay) / 0.58));
        pt.obj.position.copy(pt.base).addScaledVector(pt.lift, t);
      }

      const polar = THREE.MathUtils.degToRad(current.polar - cursorY * 4);
      const az = THREE.MathUtils.degToRad(current.azimuth + cursorX * 6);
      camera.position.set(
        current.dist * distScale * Math.sin(polar) * Math.sin(az),
        current.dist * distScale * Math.cos(polar) + 0.4,
        current.dist * distScale * Math.sin(polar) * Math.cos(az),
      );
      camera.lookAt(0, 0.2 + current.explode * 0.5, 0);
      scene.environmentRotation.set(cursorY * 0.45, -cursorX * 0.8, 0);

      renderer.render(scene, camera);

      // Exploded-view callouts: project each part to the screen, stack labels in two columns.
      const w = box.clientWidth, h = box.clientHeight;
      const show = clamp01((current.explode - 0.35) / 0.5);
      CALLOUTS.forEach((c, i) => {
        const el = calloutEls.current[i];
        const ln = lineEls.current[i];
        if (!el || !ln) return;
        named[c.part].getWorldPosition(tmp).project(camera);
        const px = (tmp.x * 0.5 + 0.5) * w;
        const py = (-tmp.y * 0.5 + 0.5) * h;
        const lx = c.side === "left" ? w * 0.06 : w * 0.94;
        const ly = h * (0.42 + i * 0.09);
        el.style.opacity = String(show);
        el.style.transform = `translate(${c.side === "left" ? lx : lx - el.offsetWidth}px, ${ly - 10}px)`;
        ln.setAttribute("x1", String(c.side === "left" ? lx + el.offsetWidth + 6 : lx - el.offsetWidth - 6));
        ln.setAttribute("y1", String(ly));
        ln.setAttribute("x2", String(px));
        ln.setAttribute("y2", String(py));
        ln.style.opacity = String(show);
      });
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      renderer.dispose();
      pmrem.dispose();
      box.removeChild(renderer.domElement);
      api.current = null;
      beat.current?.stop();
    };
  }, []);

  useEffect(() => { api.current?.setBlueprint(blueprint); }, [blueprint]);

  const toggle = (v: boolean) => {
    setPlaying(v);
    api.current?.setPlaying(v);
    if (v) {
      beat.current ??= new Beat(() => api.current?.pulse());
      beat.current.start();
    } else {
      beat.current?.stop();
    }
  };

  // Hold to play: a progress ring fills for 0.8 s.
  const startHold = () => {
    if (playing) return toggle(false);
    const t0 = performance.now();
    const step = () => {
      const h = Math.min(1, (performance.now() - t0) / 800);
      setHold(h);
      if (h >= 1) { setHold(0); toggle(true); return; }
      holdRaf.current = requestAnimationFrame(step);
    };
    holdRaf.current = requestAnimationFrame(step);
  };
  const endHold = () => {
    cancelAnimationFrame(holdRaf.current);
    setHold(0);
  };

  const beatIndex = Math.min(BEATS.length - 1, Math.floor(progress * BEATS.length));
  const lines = BEATS[beatIndex][s.lang];
  const ring = 2 * Math.PI * 34;

  return (
    <section ref={section} className="relative -mt-6 ml-[calc(50%-50vw)] h-[420vh] w-screen" aria-label="Fan/Stage">
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div ref={canvasBox} className="absolute inset-0 [&>canvas]:h-full [&>canvas]:w-full" />
        <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
        <svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" aria-hidden="true">
          {CALLOUTS.map((c, i) => (
            <line key={c.part} ref={(el) => { lineEls.current[i] = el; }} stroke="#ff2e93" strokeWidth="1" strokeDasharray="4 4" style={{ opacity: 0 }} />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          {CALLOUTS.map((c, i) => (
            <div key={c.part} ref={(el) => { calloutEls.current[i] = el; }}
              className="label absolute left-0 top-0 whitespace-nowrap border border-magenta bg-ink/80 px-2 py-1 text-paper" style={{ opacity: 0 }}>
              <span className="text-magenta">{String(i + 1).padStart(2, "0")}</span> {c[s.lang]}
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-24 px-4 md:top-28 md:px-8">
          <p className="label text-magenta">● {String(beatIndex + 1).padStart(2, "0")} / 05</p>
          <h1 key={`${beatIndex}-${s.lang}`} className="display beat-in mt-3 text-[clamp(3.2rem,11vw,9.5rem)]">
            {lines[0]}<br /><span className="text-magenta">{lines[1]}</span>
          </h1>
        </div>

        <div className="absolute inset-x-0 bottom-20 flex items-end justify-between gap-4 px-4 md:bottom-10 md:px-8">
          <button
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(!playing); } }}
            className="group flex items-center gap-3"
            aria-pressed={playing}
          >
            <span className="relative grid h-20 w-20 place-items-center">
              <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
                <circle cx="40" cy="40" r="34" fill="none" stroke="#2a2a2a" strokeWidth="3" />
                <circle cx="40" cy="40" r="34" fill="none" stroke="#ff2e93" strokeWidth="3"
                  strokeDasharray={ring} strokeDashoffset={ring * (1 - (playing ? 1 : hold))} />
              </svg>
              <span className={`h-12 w-12 rounded-full ${playing ? "bg-magenta" : "bg-paper group-hover:bg-magenta"} transition-colors`} />
            </span>
            <span className="label text-left text-paper">
              {playing ? (s.lang === "ro" ? "Apasă ca să oprești" : "Tap to stop") : (s.lang === "ro" ? "Ține apăsat ca să pornești" : "Hold to drop the needle")}
              <br /><span className="text-dim">{s.lang === "ro" ? "sunet generat live" : "live-generated sound"}</span>
            </span>
          </button>

          <div className="flex flex-col items-end gap-2">
            <button onClick={() => setBlueprint((b) => !b)} className={`label border px-3 py-1 ${blueprint ? "border-magenta text-magenta" : "border-line text-dim hover:text-paper"}`}>
              Blueprint {blueprint ? "on" : "off"}
            </button>
            <span className="label hidden text-dim md:block">{s.lang === "ro" ? "Derulează ↓" : "Scroll ↓"}</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-0.5 bg-magenta" style={{ width: `${progress * 100}%` }} />
      </div>
    </section>
  );
}
