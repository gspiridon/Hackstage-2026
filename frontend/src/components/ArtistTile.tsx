import type { Artist } from "@/lib/types";

/** Official photo if provided, otherwise a typographic poster. */
export function ArtistPoster({ artist, index, className = "" }: {
  artist: Artist;
  index?: number;
  className?: string;
}) {
  if (artist.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={artist.imageUrl} alt={artist.name} className={`aspect-[4/5] w-full object-cover grayscale ${className}`} />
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
