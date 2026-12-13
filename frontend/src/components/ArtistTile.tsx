import Image from "next/image";
import type { Artist } from "@/lib/types";

/** Official photo if provided, otherwise a typographic poster. */
export function ArtistPoster({ artist, index, className = "" }: {
  artist: Artist;
  index?: number;
  className?: string;
}) {
  if (artist.imageUrl) {
    return (
      <div className={`relative aspect-[4/5] w-full ${className}`}>
        <Image src={artist.imageUrl} alt={artist.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover grayscale" />
      </div>
    );
  }
  return (
    <div className={`relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden bg-ink-2 p-3 ${className}`}>
      <div className="flex justify-between">
        <span className="label text-dim">{artist.genre}</span>
        {index !== undefined && <span className="label text-magenta">{String(index + 1).padStart(2, "0")}</span>}
      </div>
      <span className="display glitch-text break-words text-[clamp(2rem,7vw,3.5rem)] text-paper">{artist.name}</span>
    </div>
  );
}
