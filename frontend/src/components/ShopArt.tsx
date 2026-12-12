// Illustrative product art for the Shop (drawn, not real product photos).
export type Art =
  | "tee" | "hoodie" | "ticket" | "wristband" | "food" | "poster" | "vinyl" | "cap"
  | "tote" | "stickers" | "pass" | "video" | "phone" | "headphones" | "album";

const M = "#ff2e93";
const P = "#f2efe6";
const S = { fill: "none", stroke: P, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Shape({ art }: { art: Art }) {
  switch (art) {
    case "tee":
      return <>
        <path d="M70 35 L55 40 L35 60 L50 75 L60 67 L60 120 L140 120 L140 67 L150 75 L165 60 L145 40 L130 35 Q100 52 70 35Z" {...S} fill={M} />
        <text x="100" y="98" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="13" fill="#050505">FAN/STAGE</text>
      </>;
    case "hoodie":
      return <>
        <path d="M72 38 Q100 18 128 38 L150 48 L168 100 L152 106 L142 80 L142 125 L58 125 L58 80 L48 106 L32 100 L50 48Z" {...S} fill={M} />
        <path d="M80 40 Q100 66 120 40" {...S} />
        <path d="M78 100 L122 100 L118 118 L82 118Z" {...S} />
        <path d="M95 52 L93 72 M105 52 L107 72" {...S} />
      </>;
    case "ticket":
      return <>
        <path d="M30 45 H170 V65 A10 10 0 0 0 170 85 V105 H30 V85 A10 10 0 0 0 30 65Z" {...S} fill={M} />
        <path d="M128 48 V102" {...S} strokeDasharray="4 5" />
        <text x="78" y="82" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="20" fill="#050505">-20%</text>
        <text x="149" y="80" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#050505" transform="rotate(-90 149 76)">LIVE</text>
      </>;
    case "wristband":
      return <>
        <ellipse cx="100" cy="78" rx="62" ry="30" {...S} strokeWidth={14} stroke={M} />
        <ellipse cx="100" cy="78" rx="62" ry="30" {...S} />
        <rect x="84" y="98" width="32" height="18" rx="3" fill={P} />
        <text x="100" y="111" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="9" fill="#050505">1 DAY</text>
      </>;
    case "food":
      return <>
        <rect x="42" y="45" width="116" height="62" rx="6" {...S} fill={M} />
        <circle cx="72" cy="76" r="16" {...S} stroke="#050505" />
        <path d="M66 70 L78 82 M78 70 L66 82" stroke="#050505" strokeWidth={2.5} />
        <text x="125" y="82" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="18" fill="#050505">50 LEI</text>
      </>;
    case "poster":
      return <>
        <rect x="62" y="22" width="76" height="106" {...S} fill="#111" />
        <circle cx="100" cy="66" r="24" fill={M} />
        <path d="M70 112 H130 M78 120 H122" {...S} />
        <path d="M108 98 Q118 86 126 98 Q132 108 120 104" {...S} stroke={M} />
      </>;
    case "vinyl":
      return <>
        <rect x="30" y="30" width="90" height="90" {...S} fill={M} />
        <circle cx="122" cy="75" r="46" {...S} fill="#0a0a0a" />
        <circle cx="122" cy="75" r="34" fill="none" stroke="#333" strokeWidth={1} />
        <circle cx="122" cy="75" r="24" fill="none" stroke="#333" strokeWidth={1} />
        <circle cx="122" cy="75" r="12" fill={M} />
        <circle cx="122" cy="75" r="2" fill={P} />
      </>;
    case "cap":
      return <>
        <path d="M50 90 Q52 42 100 40 Q148 42 150 90Z" {...S} fill={M} />
        <path d="M50 90 Q40 100 30 108 Q100 112 150 90" {...S} fill={M} />
        <path d="M100 40 V90" {...S} />
        <circle cx="100" cy="40" r="3" fill={P} />
      </>;
    case "tote":
      return <>
        <path d="M60 55 H140 L134 128 H66Z" {...S} fill={M} />
        <path d="M80 55 Q80 25 100 25 Q120 25 120 55" {...S} />
        <text x="100" y="98" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="12" fill="#050505">GLOBAL</text>
      </>;
    case "stickers":
      return <>
        <circle cx="72" cy="62" r="26" {...S} fill={M} />
        <rect x="102" y="40" width="48" height="48" rx="8" fill={P} transform="rotate(12 126 64)" />
        <path d="M60 100 L76 92 L88 106 L104 96 L112 118 L66 124Z" {...S} fill="#111" />
        <text x="72" y="67" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="14" fill="#050505">2X</text>
        <text x="126" y="70" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="18" fill={M} transform="rotate(12 126 64)">★</text>
      </>;
    case "pass":
      return <>
        <path d="M100 18 V45" {...S} />
        <rect x="62" y="45" width="76" height="90" rx="6" {...S} fill={M} />
        <rect x="88" y="52" width="24" height="5" rx="2" fill="#050505" />
        <text x="100" y="88" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="16" fill="#050505">MEET</text>
        <text x="100" y="106" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="16" fill="#050505">&amp; GREET</text>
      </>;
    case "video":
      return <>
        <rect x="58" y="22" width="84" height="110" rx="12" {...S} fill="#111" />
        <circle cx="100" cy="74" r="20" fill={M} />
        <path d="M95 64 L109 74 L95 84Z" fill="#050505" />
        <path d="M76 112 H124" {...S} stroke={M} />
      </>;
    case "phone":
      return <>
        <rect x="68" y="20" width="64" height="112" rx="12" {...S} fill={M} />
        <rect x="78" y="28" width="22" height="22" rx="6" {...S} fill="#111" />
        <circle cx="89" cy="39" r="5" {...S} />
        <text x="100" y="98" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="11" fill="#050505">FAN/STAGE</text>
      </>;
    case "album":
      return <>
        <rect {...S} x="52" y="28" width="96" height="96" rx="3" fill="#111" />
        <rect {...S} x="60" y="36" width="80" height="80" fill={M} />
        <circle {...S} cx="100" cy="76" r="26" fill="#0a0a0a" />
        <circle cx="100" cy="76" r="7" fill={M} />
        <path {...S} d="M66 108 Q80 94 92 104 Q104 114 116 98 Q124 90 134 100" stroke={P} strokeWidth={3} />
      </>;
    case "headphones":
      return <>
        <path d="M52 92 V78 Q52 34 100 34 Q148 34 148 78 V92" {...S} strokeWidth={6} />
        <rect x="40" y="84" width="26" height="40" rx="8" {...S} fill={M} />
        <rect x="134" y="84" width="26" height="40" rx="8" {...S} fill={M} />
        <text x="100" y="112" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="11" fill={M}>-24h</text>
      </>;
  }
}

/** Product illustration on a dark, glowing tile. */
export function ShopArt({ art, className = "" }: { art: Art; className?: string }) {
  return (
    <svg viewBox="0 0 200 150" role="img" aria-hidden className={`w-full ${className}`}>
      <defs>
        <radialGradient id={`g-${art}`} cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor={M} stopOpacity="0.28" />
          <stop offset="1" stopColor="#050505" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="150" fill="#0c0c0c" />
      <rect width="200" height="150" fill={`url(#g-${art})`} />
      <Shape art={art} />
    </svg>
  );
}
