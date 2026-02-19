"use client";

interface P { className?: string; size?: number; }

export function LobsterIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <ellipse cx="12" cy="13" rx="3.5" ry="5" />
      <ellipse cx="12" cy="7.5" rx="2.5" ry="2.5" />
      <path d="M6.5 9.5C5 8.5 3.5 8 2.5 9c-1 1 0 2.5 1.5 3l2.5-1" />
      <path d="M17.5 9.5C19 8.5 20.5 8 21.5 9c1 1 0 2.5-1.5 3l-2.5-1" />
      <path d="M10 5.5C8.5 3.5 7 2.5 6 3" />
      <path d="M14 5.5C15.5 3.5 17 2.5 18 3" />
      <path d="M10 18c-1 1.5-1 2.5 0 3" />
      <path d="M12 18v3" />
      <path d="M14 18c1 1.5 1 2.5 0 3" />
    </svg>
  );
}

export function ClawIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M8 5C5 3 2 4 2 7c0 2 2 3.5 4 3.5" />
      <path d="M8 12C5 14 2 13 2 10" />
      <path d="M8 8.5h6c2 0 4 1 5 3s1 4-1 5c-2 1-4 0-5-2l-1-2" />
      <circle cx="6" cy="7" r="0.5" fill="currentColor" />
      <circle cx="6" cy="10" r="0.5" fill="currentColor" />
    </svg>
  );
}

export function BubbleIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="8" cy="16" r="3" />
      <circle cx="15" cy="11" r="4" />
      <circle cx="6" cy="8" r="2" />
      <circle cx="17" cy="5" r="1.5" />
      <circle cx="11" cy="4" r="1" />
    </svg>
  );
}

export function WaveIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className}>
      <path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0" opacity="0.4" />
      <path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0" opacity="0.4" />
    </svg>
  );
}

export function TridentIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22V8" />
      <path d="M12 8l-4-5" />
      <path d="M12 8V3" />
      <path d="M12 8l4-5" />
      <circle cx="8" cy="2.5" r="0.75" fill="currentColor" />
      <circle cx="12" cy="2" r="0.75" fill="currentColor" />
      <circle cx="16" cy="2.5" r="0.75" fill="currentColor" />
      <path d="M9 15h6" />
    </svg>
  );
}

export function CoralIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22v-8" />
      <path d="M12 14c-2-3-5-4-7-3" />
      <path d="M12 14c2-3 5-4 7-3" />
      <path d="M12 10c-1.5-2.5-4-3.5-6-2.5" />
      <path d="M12 10c1.5-2.5 4-3.5 6-2.5" />
      <path d="M12 6c-1-2-3-3-5-2" />
      <path d="M12 6c1-2 3-3 5-2" />
      <circle cx="12" cy="3" r="1" fill="currentColor" />
    </svg>
  );
}

export function ShellIcon({ className = "", size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2C7 2 3 6 3 11c0 3 1.5 5.5 4 7.5C9 20 10.5 22 12 22c1.5 0 3-2 5-3.5 2.5-2 4-4.5 4-7.5 0-5-4-9-9-9z" />
      <path d="M12 2v20" opacity="0.4" />
      <path d="M7 6c2 3 3 8 2 14" opacity="0.3" />
      <path d="M17 6c-2 3-3 8-2 14" opacity="0.3" />
    </svg>
  );
}
