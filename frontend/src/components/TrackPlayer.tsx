"use client";

// One shared <audio> for the whole site, so starting a preview stops the one playing.
import { useSyncExternalStore } from "react";
import type { LatestTrack } from "@/lib/latest";

type State = { src: string; playing: boolean; progress: number };
let state: State = { src: "", playing: false, progress: 0 };
let audio: HTMLAudioElement | null = null;
const subs = new Set<() => void>();
const emit = (patch: Partial<State>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };

function el(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("timeupdate", () => emit({ progress: audio!.duration ? audio!.currentTime / audio!.duration : 0 }));
    audio.addEventListener("play", () => emit({ playing: true }));
    audio.addEventListener("pause", () => emit({ playing: false }));
    audio.addEventListener("ended", () => emit({ playing: false, progress: 0 }));
  }
  return audio;
}

export function toggleTrack(src: string) {
  const a = el();
  if (state.src === src) { if (a.paused) a.play().catch(() => {}); else a.pause(); return; }
  a.pause();
  a.src = src;
  emit({ src, progress: 0 });
  a.play().catch(() => emit({ playing: false }));
}

export function stopTrack() { audio?.pause(); }

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const SERVER: State = { src: "", playing: false, progress: 0 };
export const usePlayer = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

/** Cover + play button + progress for a track's 30-second preview. */
export function TrackPlayer({ track, ro, compact = false }: { track: LatestTrack; ro: boolean; compact?: boolean }) {
  const p = usePlayer();
  const mine = p.src === track.preview;
  const playing = mine && p.playing;
  return (
    <div data-noscan className={`flex items-center gap-3 text-left ${compact ? "" : "w-full max-w-sm rounded-md border border-line bg-ink-2/80 p-2 backdrop-blur"}`}>
      <button type="button" onClick={(e) => { e.stopPropagation(); toggleTrack(track.preview); }}
        aria-label={`${playing ? (ro ? "Pauză" : "Pause") : (ro ? "Ascultă" : "Play")}: ${track.title}`}
        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[3px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={track.cover} alt="" className="h-full w-full object-cover" />
        <span className={`absolute inset-0 grid place-items-center text-lg text-paper ${playing ? "bg-magenta/70" : "bg-ink/50 hover:bg-magenta/60"}`}>
          {playing ? "❚❚" : "▶"}
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-paper">{track.title}</p>
        <p className="label truncate text-[10px] text-dim">{track.artist} · {track.date.split("-").reverse().join(".")}</p>
        <div className="mt-1.5 h-[2px] w-full bg-line">
          <div className="h-full bg-magenta transition-[width] duration-200" style={{ width: `${mine ? p.progress * 100 : 0}%` }} />
        </div>
        {!compact && <p className="label mt-1 text-[9px] text-dim">{ro ? "fragment 30 s" : "30 s preview"} · Apple Music</p>}
      </div>
    </div>
  );
}
