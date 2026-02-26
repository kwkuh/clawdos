"use client";

interface P { className?: string; size?: number; }

/* ═══ Main Lobster  -  detailed anatomical, filled accents ═══ */
export function LobsterIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Body segments */}
      <path d="M24 18c-4 0-7 2.5-7 6s1 7 3 9.5c1.2 1.5 2.8 2.5 4 2.5s2.8-1 4-2.5c2-2.5 3-6 3-9.5s-3-6-7-6z" fill="currentColor" opacity="0.15" />
      <path d="M24 18c-4 0-7 2.5-7 6s1 7 3 9.5c1.2 1.5 2.8 2.5 4 2.5s2.8-1 4-2.5c2-2.5 3-6 3-9.5s-3-6-7-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Body segment lines */}
      <path d="M18 26h12M18.5 29h11M19.5 32h9" stroke="currentColor" strokeWidth="0.75" opacity="0.3" strokeLinecap="round" />
      {/* Head / carapace */}
      <path d="M24 10c-3.5 0-6 2-6 4.5S20.5 19 24 19s6-2 6-4.5S27.5 10 24 10z" fill="currentColor" opacity="0.2" />
      <path d="M24 10c-3.5 0-6 2-6 4.5S20.5 19 24 19s6-2 6-4.5S27.5 10 24 10z" stroke="currentColor" strokeWidth="1.5" />
      {/* Eyes */}
      <circle cx="21.5" cy="13" r="1" fill="currentColor" opacity="0.6" />
      <circle cx="26.5" cy="13" r="1" fill="currentColor" opacity="0.6" />
      <circle cx="21.8" cy="12.7" r="0.35" fill="currentColor" />
      <circle cx="26.8" cy="12.7" r="0.35" fill="currentColor" />
      {/* Left claw  -  detailed pincer */}
      <path d="M14 14c-2-1.5-4.5-2-6.5-0.5s-1.5 4 0.5 5.5l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 19c-1.5-0.5-3.5 0-4 1.5s0.5 3 2 3.5l4-0.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 19l-1 3.5" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <circle cx="7" cy="15.5" r="0.6" fill="currentColor" opacity="0.4" />
      {/* Right claw  -  detailed pincer */}
      <path d="M34 14c2-1.5 4.5-2 6.5-0.5s1.5 4-0.5 5.5l-3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 19c1.5-0.5 3.5 0 4 1.5s-0.5 3-2 3.5l-4-0.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M37 19l1 3.5" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <circle cx="41" cy="15.5" r="0.6" fill="currentColor" opacity="0.4" />
      {/* Left arm */}
      <path d="M18 16c-1.5 0-3-0.5-4-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Right arm */}
      <path d="M30 16c1.5 0 3-0.5 4-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Walking legs left */}
      <path d="M18 21l-4 2.5M18 23.5l-4.5 1.5M18 26l-4 1" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      {/* Walking legs right */}
      <path d="M30 21l4 2.5M30 23.5l4.5 1.5M30 26l4 1" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      {/* Antennae  -  long, curved */}
      <path d="M21 11c-1.5-2-3.5-4-6-5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M27 11c1.5-2 3.5-4 6-5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="15" cy="5.5" r="0.8" fill="currentColor" opacity="0.5" />
      <circle cx="33" cy="5.5" r="0.8" fill="currentColor" opacity="0.5" />
      {/* Short antennules */}
      <path d="M22 11c-0.5-1-1.5-2-3-2.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
      <path d="M26 11c0.5-1 1.5-2 3-2.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
      {/* Tail fan  -  5 segments */}
      <path d="M21 36c-2 1-3 3-2 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M22.5 36c-1 1.5-1 3.5 0 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24 36v5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M25.5 36c1 1.5 1 3.5 0 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M27 36c2 1 3 3 2 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Tail fan tips */}
      <circle cx="19" cy="41" r="0.5" fill="currentColor" opacity="0.3" />
      <circle cx="22.5" cy="41" r="0.5" fill="currentColor" opacity="0.3" />
      <circle cx="24" cy="41.5" r="0.5" fill="currentColor" opacity="0.3" />
      <circle cx="25.5" cy="41" r="0.5" fill="currentColor" opacity="0.3" />
      <circle cx="29" cy="41" r="0.5" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

/* ═══ Claw / Pincer  -  detailed with texture ═══ */
export function ClawIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Upper pincer */}
      <path d="M18 12C12 8 5 9 4 14c-1 4 3 7 8 8" fill="currentColor" opacity="0.1" />
      <path d="M18 12C12 8 5 9 4 14c-1 4 3 7 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Lower pincer */}
      <path d="M18 26c-6 4-13 3-14-2 -1-4 3-7 8-7" fill="currentColor" opacity="0.1" />
      <path d="M18 26c-6 4-13 3-14-2 -1-4 3-7 8-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Pincer teeth */}
      <path d="M9 18l2 1M7 16l2 1.5M6 20l2.5-0.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
      {/* Arm main */}
      <path d="M18 19h10c4 0 7 2 9 5s2 7 0 10-6 3-10 1l-3-4" fill="currentColor" opacity="0.08" />
      <path d="M18 19h10c4 0 7 2 9 5s2 7 0 10-6 3-10 1l-3-4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Arm segments */}
      <path d="M24 17v8M30 18v7" stroke="currentColor" strokeWidth="0.6" opacity="0.2" strokeLinecap="round" />
      {/* Joint dots */}
      <circle cx="12" cy="14" r="1.2" fill="currentColor" opacity="0.3" />
      <circle cx="12" cy="22" r="1.2" fill="currentColor" opacity="0.3" />
      <circle cx="18" cy="19" r="1.5" fill="currentColor" opacity="0.25" />
      {/* Texture bumps on arm */}
      <circle cx="22" cy="20" r="0.6" fill="currentColor" opacity="0.15" />
      <circle cx="26" cy="21" r="0.6" fill="currentColor" opacity="0.15" />
      <circle cx="30" cy="22" r="0.6" fill="currentColor" opacity="0.15" />
      <circle cx="34" cy="24" r="0.6" fill="currentColor" opacity="0.15" />
    </svg>
  );
}

/* ═══ Bubble  -  detailed ocean bubbles with inner reflections ═══ */
export function BubbleIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Large bubble */}
      <circle cx="30" cy="22" r="10" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="30" cy="22" r="10" fill="currentColor" opacity="0.05" />
      <path d="M25 16c1-2 3-3 5-3" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
      <circle cx="26" cy="17" r="1.5" fill="currentColor" opacity="0.1" />
      {/* Medium bubble */}
      <circle cx="14" cy="32" r="7" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="32" r="7" fill="currentColor" opacity="0.05" />
      <path d="M10 28c0.8-1.5 2-2.5 3.5-2.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
      <circle cx="11" cy="29" r="1" fill="currentColor" opacity="0.1" />
      {/* Small bubbles */}
      <circle cx="10" cy="14" r="4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="10" cy="14" r="4" fill="currentColor" opacity="0.05" />
      <path d="M8 12c0.3-0.8 1-1.2 1.8-1.2" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" opacity="0.3" />
      <circle cx="36" cy="38" r="3.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="36" cy="38" r="3.5" fill="currentColor" opacity="0.05" />
      <circle cx="40" cy="10" r="2.5" stroke="currentColor" strokeWidth="1" />
      <circle cx="40" cy="10" r="2.5" fill="currentColor" opacity="0.05" />
      {/* Tiny bubbles */}
      <circle cx="22" cy="42" r="1.5" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
      <circle cx="42" cy="28" r="1.2" stroke="currentColor" strokeWidth="0.8" opacity="0.3" />
      <circle cx="6" cy="24" r="1" stroke="currentColor" strokeWidth="0.6" opacity="0.25" />
      <circle cx="24" cy="8" r="1.5" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />
    </svg>
  );
}

/* ═══ Wave  -  detailed ocean waves with foam ═══ */
export function WaveIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Main wave  -  filled */}
      <path d="M0 24c4-5 8-5 12 0s8 5 12 0 8-5 12 0 8 5 12 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 24c4-5 8-5 12 0s8 5 12 0 8-5 12 0 8 5 12 0V48H0z" fill="currentColor" opacity="0.06" />
      {/* Upper wave */}
      <path d="M-2 16c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0 8-4 12 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
      {/* Lower wave */}
      <path d="M2 32c4-3 8-3 12 0s8 3 12 0 8-3 12 0" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.2" />
      {/* Foam dots on main wave */}
      <circle cx="6" cy="21" r="0.8" fill="currentColor" opacity="0.2" />
      <circle cx="18" cy="27" r="0.8" fill="currentColor" opacity="0.2" />
      <circle cx="30" cy="21" r="0.8" fill="currentColor" opacity="0.2" />
      <circle cx="42" cy="27" r="0.8" fill="currentColor" opacity="0.2" />
      {/* Spray particles */}
      <circle cx="10" cy="18" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="12" cy="16" r="0.4" fill="currentColor" opacity="0.12" />
      <circle cx="34" cy="18" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="36" cy="16" r="0.4" fill="currentColor" opacity="0.12" />
    </svg>
  );
}

/* ═══ Trident  -  detailed with ornamental elements ═══ */
export function TridentIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Main shaft */}
      <path d="M24 46V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Shaft decoration */}
      <path d="M22 36h4M22 40h4" stroke="currentColor" strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
      {/* Center prong */}
      <path d="M24 16V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 6l2-3 2 3" fill="currentColor" opacity="0.3" />
      {/* Left prong */}
      <path d="M24 16l-8-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 4l2 3 2-1" fill="currentColor" opacity="0.3" />
      <circle cx="15.5" cy="5" r="1.2" fill="currentColor" opacity="0.4" />
      {/* Right prong */}
      <path d="M24 16l8-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 4l-2 3-2-1" fill="currentColor" opacity="0.3" />
      <circle cx="32.5" cy="5" r="1.2" fill="currentColor" opacity="0.4" />
      {/* Center tip */}
      <circle cx="24" cy="3.5" r="1.2" fill="currentColor" opacity="0.4" />
      {/* Cross guard */}
      <path d="M18 18c2-2 4-2.5 6-2.5s4 0.5 6 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 18c2-2 4-2.5 6-2.5s4 0.5 6 2.5" fill="currentColor" opacity="0.08" />
      {/* Guard ornaments */}
      <circle cx="18" cy="18" r="1" fill="currentColor" opacity="0.25" />
      <circle cx="30" cy="18" r="1" fill="currentColor" opacity="0.25" />
      <circle cx="24" cy="16" r="1.5" fill="currentColor" opacity="0.15" />
      {/* Shaft wrap detail */}
      <path d="M22.5 24l3-2M22.5 28l3-2M22.5 32l3-2" stroke="currentColor" strokeWidth="0.6" opacity="0.2" strokeLinecap="round" />
    </svg>
  );
}

/* ═══ Coral  -  detailed branching with polyps ═══ */
export function CoralIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Base / rock */}
      <path d="M14 44c2-1 6-2 10-2s8 1 10 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 44c2-1 6-2 10-2s8 1 10 2" fill="currentColor" opacity="0.1" />
      {/* Main trunk */}
      <path d="M24 42V28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Main left branch */}
      <path d="M24 30c-4-5-9-7-13-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M13 24c-2-2-4-2-5 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M14 23c-1-3-3-4-5-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Main right branch */}
      <path d="M24 30c4-5 9-7 13-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M35 24c2-2 4-2 5 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M34 23c1-3 3-4 5-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Upper branches */}
      <path d="M24 28c-2.5-4-6-6-9-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24 28c2.5-4 6-6 9-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Top branches */}
      <path d="M24 28V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 18c-2-3-5-5-8-4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M24 18c2-3 5-5 8-4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M24 14c-1.5-2.5-4-4-6-3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M24 14c1.5-2.5 4-4 6-3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      {/* Polyp tips  -  glowing dots */}
      <circle cx="24" cy="13" r="1.5" fill="currentColor" opacity="0.4" />
      <circle cx="18" cy="10.5" r="1.2" fill="currentColor" opacity="0.35" />
      <circle cx="30" cy="10.5" r="1.2" fill="currentColor" opacity="0.35" />
      <circle cx="16" cy="14" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="32" cy="14" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="15" cy="23" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="33" cy="23" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="11" cy="25" r="1.2" fill="currentColor" opacity="0.3" />
      <circle cx="37" cy="25" r="1.2" fill="currentColor" opacity="0.3" />
      <circle cx="8" cy="24" r="1" fill="currentColor" opacity="0.25" />
      <circle cx="40" cy="24" r="1" fill="currentColor" opacity="0.25" />
      <circle cx="9" cy="20" r="0.8" fill="currentColor" opacity="0.2" />
      <circle cx="39" cy="20" r="0.8" fill="currentColor" opacity="0.2" />
    </svg>
  );
}

/* ═══ Shell / Nautilus  -  detailed spiral with chambers ═══ */
export function ShellIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Outer shell */}
      <path d="M24 4C14 4 6 12 6 22c0 6 3 11.5 8 15C18 40 21 44 24 44s6-4 10-7c5-3.5 8-9 8-15C42 12 34 4 24 4z" fill="currentColor" opacity="0.06" />
      <path d="M24 4C14 4 6 12 6 22c0 6 3 11.5 8 15C18 40 21 44 24 44s6-4 10-7c5-3.5 8-9 8-15C42 12 34 4 24 4z" stroke="currentColor" strokeWidth="1.5" />
      {/* Spiral  -  fibonacci-like chambers */}
      <path d="M24 4v40" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
      <path d="M14 10c4 5 6 14 5 24" stroke="currentColor" strokeWidth="0.8" opacity="0.2" />
      <path d="M34 10c-4 5-6 14-5 24" stroke="currentColor" strokeWidth="0.8" opacity="0.2" />
      {/* Inner spiral detail */}
      <path d="M18 16c2 3 3.5 8 3 14" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
      <path d="M30 16c-2 3-3.5 8-3 14" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
      {/* Growth rings */}
      <ellipse cx="24" cy="14" rx="8" ry="3" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
      <ellipse cx="24" cy="22" rx="10" ry="3" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
      <ellipse cx="24" cy="30" rx="9" ry="3" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
      {/* Pearl / center accent */}
      <circle cx="24" cy="20" r="3" fill="currentColor" opacity="0.08" stroke="currentColor" strokeWidth="0.8" opacity="0.2" />
      <circle cx="23" cy="19" r="0.8" fill="currentColor" opacity="0.2" />
      {/* Texture dots along ridges */}
      <circle cx="10" cy="20" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="38" cy="20" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="12" cy="30" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="36" cy="30" r="0.5" fill="currentColor" opacity="0.15" />
    </svg>
  );
}

/* ═══ Starfish  -  for decorative accents ═══ */
export function StarfishIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Five arms */}
      <path d="M24 4l3 13h0l11-7-7 11h0l13 3-13 3h0l7 11-11-7h0l-3 13-3-13h0l-11 7 7-11h0L4 24l13-3h0l-7-11 11 7h0z" fill="currentColor" opacity="0.1" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Center detail */}
      <circle cx="24" cy="24" r="3.5" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="0.8" />
      {/* Arm texture dots */}
      <circle cx="24" cy="10" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="24" cy="38" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="10" cy="24" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="38" cy="24" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="34" cy="14" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="14" cy="34" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="34" cy="34" r="0.8" fill="currentColor" opacity="0.25" />
      <circle cx="14" cy="14" r="0.8" fill="currentColor" opacity="0.25" />
      {/* Sucker details */}
      <circle cx="24" cy="14" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="24" cy="34" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="14" cy="24" r="0.5" fill="currentColor" opacity="0.15" />
      <circle cx="34" cy="24" r="0.5" fill="currentColor" opacity="0.15" />
    </svg>
  );
}

/* ═══ Anchor  -  detailed with rope ═══ */
export function AnchorIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      {/* Ring at top */}
      <circle cx="24" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="8" r="4" fill="currentColor" opacity="0.06" />
      {/* Shaft */}
      <path d="M24 12v30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Cross bar */}
      <path d="M14 24h20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="24" r="1.2" fill="currentColor" opacity="0.25" />
      <circle cx="34" cy="24" r="1.2" fill="currentColor" opacity="0.25" />
      {/* Curved flukes */}
      <path d="M10 38c0-7 6-12 14-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M38 38c0-7-6-12-14-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {/* Fluke tips */}
      <path d="M10 38l-2 2 4-1" fill="currentColor" opacity="0.3" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path d="M38 38l2 2-4-1" fill="currentColor" opacity="0.3" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      {/* Rope detail at ring */}
      <path d="M20 6c0-2 1.5-4 4-4s4 2 4 4" stroke="currentColor" strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
    </svg>
  );
}
