import type { CSSProperties } from 'react';

export interface ZoneMeta {
  id: 'backyard' | 'park' | 'forest' | 'beach';
  name: string;
  rangeLabel: string;
  badgeTitle: string;
  badgeMilestone: 5 | 10 | 15 | 20;
  badgeDesc: string;
  accentHex: string;
}

export const ZONES: ZoneMeta[] = [
  {
    id: 'backyard',
    name: 'Backyard',
    rangeLabel: 'Levels 1–5',
    badgeTitle: 'Backyard Buddy',
    badgeMilestone: 5,
    badgeDesc: 'Finished your first 5 home commands.',
    accentHex: '#16A34A',
  },
  {
    id: 'park',
    name: 'Park',
    rangeLabel: 'Levels 6–10',
    badgeTitle: 'Park Pro',
    badgeMilestone: 10,
    badgeDesc: 'Mastered impulse control & manners.',
    accentHex: '#0284C7',
  },
  {
    id: 'forest',
    name: 'Forest',
    rangeLabel: 'Levels 11–15',
    badgeTitle: 'Forest Guide',
    badgeMilestone: 15,
    badgeDesc: 'Great leash focus and calm cues.',
    accentHex: '#0F766E',
  },
  {
    id: 'beach',
    name: 'Beach',
    rangeLabel: 'Levels 16–20',
    badgeTitle: 'Beach Champion',
    badgeMilestone: 20,
    badgeDesc: 'Completed all 20 dog training skills!',
    accentHex: '#EA580C',
  },
];

// Shared soft-3D SVG defs placed once inside the map SVG
export function MapSvgDefs() {
  return (
    <defs>
      <linearGradient id="skyBeachGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3DA5F5" />
        <stop offset="55%" stopColor="#7FD3FA" />
        <stop offset="86%" stopColor="#BFEFFF" />
        <stop offset="100%" stopColor="#2FC1C9" />
      </linearGradient>

      <linearGradient id="oakTopGrad" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#7ED968" />
        <stop offset="55%" stopColor="#46A342" />
        <stop offset="100%" stopColor="#2B732D" />
      </linearGradient>

      <linearGradient id="pineGrad" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#58B665" />
        <stop offset="55%" stopColor="#2F7E44" />
        <stop offset="100%" stopColor="#1D5430" />
      </linearGradient>

      <linearGradient id="pondWaterGrad" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="50%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>

      <linearGradient id="woodSignGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C98F5B" />
        <stop offset="100%" stopColor="#9A6234" />
      </linearGradient>

      <linearGradient id="roofRedGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#EA6A52" />
        <stop offset="100%" stopColor="#B63D2A" />
      </linearGradient>

      <linearGradient id="goldRoadGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="50%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
  );
}

export function OakTree3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="25" rx="22" ry="7.5" fill="#2A5E22" opacity="0.26" />
      <rect x="-5.5" y="0" width="11" height="25" rx="4" fill="#8D5B36" stroke="#643D21" strokeWidth="1.2" />
      <rect x="-2.5" y="2" width="3.5" height="20" rx="1.8" fill="#B57E52" opacity="0.65" />
      <circle cx="-12" cy="-2" r="14.5" fill="#327D32" />
      <circle cx="12" cy="-3" r="14" fill="#3C8F38" />
      <circle cx="0" cy="-12" r="21" fill="url(#oakTopGrad)" />
      <ellipse cx="-6" cy="-20" rx="9" ry="5.5" transform="rotate(-22 -6 -20)" fill="#A7F396" opacity="0.55" />
    </g>
  );
}

export function PineTree3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="25" rx="18" ry="6" fill="#184726" opacity="0.28" />
      <rect x="-4.5" y="6" width="9" height="19" rx="2.5" fill="#734828" stroke="#4D2F18" strokeWidth="1" />
      <path d="M 0 -22 L -19 9 Q 0 14 19 9 Z" fill="#1E5832" />
      <path d="M 0 -29 L -15 -3 Q 0 2 15 -3 Z" fill="url(#pineGrad)" />
      <path d="M 0 -36 L -10 -15 Q 0 -11 10 -15 Z" fill="#5ECA6B" />
      <path d="M -3 -26 L -7 -16" stroke="#B7F4BD" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
    </g>
  );
}

export function PalmTree3D({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <ellipse cx="6" cy="26" rx="19" ry="6" fill="#9E7940" opacity="0.32" />
      <path d="M 2 25 Q -4 6 3 -14" fill="none" stroke="#8C5F34" strokeWidth="8" strokeLinecap="round" />
      <path d="M 1 23 Q -4 7 2 -13" fill="none" stroke="#B98752" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
      {/* Fronds */}
      <path d="M 3 -14 Q -14 -28 -25 -10 Q -12 -14 3 -14 Z" fill="#2FA351" />
      <path d="M 3 -14 Q 20 -28 28 -10 Q 14 -13 3 -14 Z" fill="#3DBD5E" />
      <path d="M 3 -14 Q -6 -32 8 -30 Q 10 -22 3 -14 Z" fill="#63D878" />
      <path d="M 3 -14 Q -16 -10 -16 4 Q -6 -4 3 -14 Z" fill="#258A42" />
      <path d="M 3 -14 Q 18 -8 20 5 Q 10 -4 3 -14 Z" fill="#2FA351" />
      <circle cx="0" cy="-11" r="3" fill="#7D4F24" />
      <circle cx="5" cy="-10" r="2.8" fill="#633D1B" />
    </g>
  );
}

export function Pond3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="34" ry="20" fill="#B69974" opacity="0.55" />
      <ellipse cx="0" cy="1" rx="31" ry="18" fill="#78B256" />
      <ellipse cx="0" cy="0" rx="28" ry="15" fill="url(#pondWaterGrad)" stroke="#0EA5E9" strokeWidth="1.5" />
      <ellipse cx="-8" cy="-4" rx="10" ry="3.8" fill="#E0F2FE" opacity="0.55" />
      {/* Lily pad + pink lotus */}
      <path d="M 10 3 A 6.5 4.2 0 1 1 14 -1 L 10 2 Z" fill="#4ADE80" stroke="#16A34A" strokeWidth="0.9" />
      <circle cx="10" cy="-1" r="2.2" fill="#F9A8D4" />
      <circle cx="10" cy="-1" r="0.9" fill="#FDE047" />
    </g>
  );
}

export function DogHouse3D({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <ellipse cx="1" cy="21" rx="26" ry="7" fill="#2A5E22" opacity="0.28" />
      <rect x="-20" y="-4" width="40" height="24" rx="4" fill="#FDECD2" stroke="#8C623E" strokeWidth="1.8" />
      <path d="M -20 4 H 20 M -20 12 H 20" stroke="#E8CCA5" strokeWidth="1.1" />
      <path d="M -25 -2 L 0 -24 L 25 -2 Z" fill="url(#roofRedGrad)" stroke="#8F2E20" strokeWidth="2" strokeLinejoin="round" />
      <path d="M -18 -5 L 0 -20 L 18 -5" fill="none" stroke="#F79D8A" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M -8 20 L -8 6.5 A 8 8 0 0 1 8 6.5 L 8 20 Z" fill="#422818" />
      <rect x="-7" y="-9.5" width="14" height="4.5" rx="2.2" fill="#FFFDF8" stroke="#CBB99C" strokeWidth="0.9" />
    </g>
  );
}

export function BeachUmbrella3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="5" cy="14" rx="22" ry="8" fill="#A17B3F" opacity="0.32" />
      <line x1="0" y1="-16" x2="0" y2="14" stroke="#785330" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M -22 -4 A 22 18 0 0 1 22 -4 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.4" />
      <path d="M -9 -4 A 10 18 0 0 1 9 -4 Z" fill="#FFFDF8" />
      <path d="M -4 -17 A 18 14 0 0 1 12 -9" fill="none" stroke="#FFEDD5" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      <circle cx="0" cy="-22" r="2.6" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
    </g>
  );
}

export function ParkBench3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="13" rx="22" ry="5.5" fill="#2A5E22" opacity="0.25" />
      <rect x="-15" y="4" width="4" height="9" rx="1.2" fill="#475569" />
      <rect x="11" y="4" width="4" height="9" rx="1.2" fill="#475569" />
      <rect x="-20" y="-7" width="40" height="6" rx="2.2" fill="#C48854" stroke="#7A4D27" strokeWidth="1.2" />
      <rect x="-20" y="1" width="40" height="6" rx="2.2" fill="#D59C68" stroke="#7A4D27" strokeWidth="1.2" />
      <line x1="-17" y1="-5" x2="17" y2="-5" stroke="#F0C79C" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

export function Hydrant3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="13" rx="10" ry="3.2" fill="#2A5E22" opacity="0.3" />
      <rect x="-7.5" y="8" width="15" height="5" rx="2" fill="#B91C1C" />
      <rect x="-6" y="-4" width="12" height="13" rx="2.5" fill="#DC2626" />
      <rect x="-9" y="-1" width="18" height="4.5" rx="2" fill="#EF4444" />
      <path d="M -6 -4 A 6 6 0 0 1 6 -4 Z" fill="#F87171" />
      <circle cx="-2" cy="-5.5" r="1.6" fill="#FEE2E2" opacity="0.7" />
      <circle cx="0" cy="-10" r="2.4" fill="#F87171" />
    </g>
  );
}

export function WaterBowl3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="6.5" rx="11" ry="3.5" fill="#2A5E22" opacity="0.28" />
      <path d="M -10 0 L -8 7 H 8 L 10 0 Z" fill="#0F766E" stroke="#115E59" strokeWidth="1.3" strokeLinejoin="round" />
      <ellipse cx="0" cy="0" rx="10" ry="3.8" fill="#67E8F9" stroke="#115E59" strokeWidth="1.2" />
      <ellipse cx="-3" cy="-0.5" rx="3.5" ry="1.1" fill="#FFFFFF" opacity="0.7" />
    </g>
  );
}

export function Mushroom3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="9" rx="9" ry="3" fill="#184726" opacity="0.28" />
      <rect x="-3.5" y="0" width="7" height="9" rx="2.5" fill="#FEF3C7" stroke="#D6C3A0" strokeWidth="1" />
      <path d="M -10 1 A 10 9 0 0 1 10 1 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1.1" />
      <circle cx="-4" cy="-3" r="1.8" fill="#FFFDF8" />
      <circle cx="3" cy="-4.5" r="1.4" fill="#FFFDF8" />
      <circle cx="5" cy="-1" r="1.3" fill="#FFFDF8" />
    </g>
  );
}

export function Shell3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="6" rx="9" ry="2.8" fill="#9E7940" opacity="0.28" />
      <path d="M -8 4 Q -9 -6 0 -8 Q 9 -6 8 4 Q 0 8 -8 4 Z" fill="#FECDD3" stroke="#FB7185" strokeWidth="1.1" />
      <path d="M 0 -7 V 5 M -4 -5 L -2 5 M 4 -5 L 2 5" stroke="#FDA4AF" strokeWidth="1" />
    </g>
  );
}

export function TennisBall3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="7" rx="7.5" ry="2.8" fill="#2A5E22" opacity="0.3" />
      <circle cx="0" cy="0" r="7.2" fill="#D9F03A" stroke="#8FA11A" strokeWidth="1.2" />
      <path d="M -4.8 -4 C -0.8 -1, -0.8 1, -4.8 4" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M 4.8 -4 C 0.8 -1, 0.8 1, 4.8 4" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="-2.4" cy="-2.8" r="1.9" fill="#FFFFFF" opacity="0.45" />
    </g>
  );
}

export function Bone3D({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <ellipse cx="0" cy="4.5" rx="11.5" ry="3" fill="#2A5E22" opacity="0.26" />
      <rect x="-8" y="-3" width="16" height="6" rx="2" fill="#FFFDF8" stroke="#CFC4B1" strokeWidth="1.2" />
      <circle cx="-9" cy="-3" r="3.4" fill="#FFFDF8" stroke="#CFC4B1" strokeWidth="1.2" />
      <circle cx="-9" cy="3" r="3.4" fill="#FFFDF8" stroke="#CFC4B1" strokeWidth="1.2" />
      <circle cx="9" cy="-3" r="3.4" fill="#FFFDF8" stroke="#CFC4B1" strokeWidth="1.2" />
      <circle cx="9" cy="3" r="3.4" fill="#FFFDF8" stroke="#CFC4B1" strokeWidth="1.2" />
      <rect x="-8" y="-2.2" width="16" height="4.4" fill="#FFFDF8" />
    </g>
  );
}

export function FlowerCluster3D({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[
        { dx: 0, dy: 0, c: '#FFFFFF' },
        { dx: 10, dy: 5, c: '#FEF08A' },
        { dx: -8, dy: 7, c: '#FBCFE8' },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.dx} ${f.dy})`}>
          <circle cx="-2.6" cy="0" r="2" fill={f.c} />
          <circle cx="2.6" cy="0" r="2" fill={f.c} />
          <circle cx="0" cy="-2.6" r="2" fill={f.c} />
          <circle cx="0" cy="2.6" r="2" fill={f.c} />
          <circle cx="0" cy="0" r="1.7" fill="#F59E0B" />
        </g>
      ))}
    </g>
  );
}

export function Bush3D({ x, y, tone = 'green' }: { x: number; y: number; tone?: 'green' | 'moss' }) {
  const c1 = tone === 'moss' ? '#256038' : '#357D32';
  const c2 = tone === 'moss' ? '#2F7946' : '#409439';
  const c3 = tone === 'moss' ? '#49A25C' : '#63BA54';
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="8" rx="20" ry="5.5" fill="#1D4A20" opacity="0.28" />
      <circle cx="-10" cy="2" r="9.5" fill={c1} />
      <circle cx="10" cy="2" r="9" fill={c2} />
      <circle cx="0" cy="-3.5" r="11.5" fill={c3} />
      <ellipse cx="-4" cy="-8" rx="4.5" ry="2.2" fill="#BBF7D0" opacity="0.45" />
    </g>
  );
}

export function WoodenZoneSign({ title, rangeLabel, topPx }: { title: string; rangeLabel: string; topPx: number }) {
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-[15] pointer-events-none select-none flex flex-col items-center"
      style={{ top: `${topPx}px` }}
    >
      <div className="px-4 py-1.5 rounded-2xl bg-gradient-to-b from-[#D49A62] to-[#A46936] border-2 border-[#FFF6E6] shadow-[0_4px_0_#6B3F1B,0_8px_14px_rgba(0,0,0,0.2)] text-center">
        <div className="text-xs font-extrabold tracking-wide text-[#FFFDF8] uppercase leading-tight whitespace-nowrap drop-shadow-xs">
          {title}
        </div>
        <div className="text-[10px] font-semibold text-[#FEF0C7] leading-tight whitespace-nowrap">
          {rangeLabel}
        </div>
      </div>
      <div className="w-2.5 h-3 bg-[#7D4B23] rounded-b-sm shadow-xs" />
    </div>
  );
}

export function LittleDog3D() {
  return (
    <svg width="46" height="40" viewBox="0 0 42 36" fill="none" aria-hidden="true" className="drop-shadow-md">
      <path d="M 10 22 C 5 19, 4 14, 7 11" stroke="#B5753B" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="19" cy="24" rx="10" ry="7.5" fill="#D99B5A" stroke="#7A491E" strokeWidth="1.6" />
      <rect x="11" y="27" width="4.5" height="7" rx="2.2" fill="#C48546" stroke="#7A491E" strokeWidth="1.4" />
      <rect x="22" y="27" width="4.5" height="7" rx="2.2" fill="#E2A86A" stroke="#7A491E" strokeWidth="1.4" />
      <ellipse cx="21" cy="25.5" rx="4.5" ry="3.8" fill="#FBE8CE" />
      <path d="M 22 18 Q 27 21 30 18" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="27" cy="21" r="1.9" fill="#FACC15" />
      <circle cx="28" cy="12" r="8.2" fill="#E2A86A" stroke="#7A491E" strokeWidth="1.6" />
      <ellipse cx="22.2" cy="12.5" rx="3.3" ry="5.5" transform="rotate(18 22.2 12.5)" fill="#A96B35" stroke="#7A491E" strokeWidth="1.4" />
      <ellipse cx="33.5" cy="14" rx="4.2" ry="3" fill="#FBE8CE" stroke="#7A491E" strokeWidth="1.3" />
      <ellipse cx="36" cy="12.8" rx="1.9" ry="1.4" fill="#292524" />
      <circle cx="30" cy="10.8" r="1.4" fill="#1C1917" />
      <circle cx="30.5" cy="10.3" r="0.45" fill="#FFFFFF" />
      <path d="M 32.5 15.2 Q 34.2 16.5 35.8 15" stroke="#5C3818" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function ThreeGoldStars3D() {
  const starPath = (cx: number, cy: number, r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.48;
      pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  };
  return (
    <svg width="70" height="26" viewBox="0 0 70 26" aria-hidden="true" className="drop-shadow-sm">
      <path d={starPath(13, 15, 8)} fill="#FACC15" stroke="#B45309" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={starPath(35, 9.5, 10)} fill="#FDE047" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
      <path d={starPath(57, 15, 8)} fill="#FACC15" stroke="#B45309" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function GiftBox3D({ unlocked, opened }: { unlocked: boolean; opened: boolean }) {
  const bodyColor = opened ? '#CBD5E1' : unlocked ? '#F43F5E' : '#94A3B8';
  const lidColor = opened ? '#E2E8F0' : unlocked ? '#FB7185' : '#A8B3C0';
  const ribbonColor = opened ? '#94A3B8' : unlocked ? '#FACC15' : '#E2E8F0';
  const strokeColor = opened ? '#64748B' : unlocked ? '#9F1239' : '#475569';

  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true" className="drop-shadow-md">
      <ellipse cx="23" cy="40" rx="16" ry="4.5" fill="#000000" opacity="0.18" />
      {/* Box base */}
      <rect x="8" y="19" width="30" height="20" rx="4" fill={bodyColor} stroke={strokeColor} strokeWidth="2" />
      {/* Lid */}
      <rect
        x="5.5"
        y={opened ? '11' : '14'}
        width="35"
        height="8"
        rx="3"
        fill={lidColor}
        stroke={strokeColor}
        strokeWidth="2"
        transform={opened ? 'rotate(-14 14 15)' : undefined}
      />
      {/* Vertical ribbon */}
      <rect x="20" y={opened ? '19' : '14'} width="6" height={opened ? '20' : '25'} fill={ribbonColor} />
      {/* Bow */}
      <path d="M 23 14 C 16 6, 10 10, 17 15 Z" fill={ribbonColor} stroke={strokeColor} strokeWidth="1.2" />
      <path d="M 23 14 C 30 6, 36 10, 29 15 Z" fill={ribbonColor} stroke={strokeColor} strokeWidth="1.2" />
      <circle cx="23" cy="14" r="2.8" fill={ribbonColor} stroke={strokeColor} strokeWidth="1.2" />
    </svg>
  );
}

export function BadgeEmblem({ milestone, earned }: { milestone: 5 | 10 | 15 | 20; earned: boolean }) {
  const palette: Record<number, { bg: string; rim: string; star: string }> = {
    5: { bg: '#22C55E', rim: '#15803D', star: '#FEF08A' },
    10: { bg: '#0EA5E9', rim: '#0369A1', star: '#FEF08A' },
    15: { bg: '#14B8A6', rim: '#0F766E', star: '#FEF08A' },
    20: { bg: '#F97316', rim: '#C2410C', star: '#FFFBEB' },
  };
  const colors = earned ? palette[milestone] : { bg: '#CBD5E1', rim: '#94A3B8', star: '#F1F5F9' };
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" className="drop-shadow-sm">
      <circle cx="28" cy="30" r="23" fill={colors.rim} />
      <circle cx="28" cy="27" r="23" fill={colors.bg} stroke="#FFFFFF" strokeWidth="3" />
      <path
        d="M 28 13 L 31.8 21.3 L 40.8 22.3 L 34 28.5 L 36 37.5 L 28 32.8 L 20 37.5 L 22 28.5 L 15.2 22.3 L 24.2 21.3 Z"
        fill={colors.star}
      />
    </svg>
  );
}

const CONFETTI_PIECES = [
  { dx: '-58px', dy: '-70px', rot: '280deg', color: '#FACC15' },
  { dx: '52px', dy: '-76px', rot: '-260deg', color: '#F97316' },
  { dx: '-76px', dy: '-26px', rot: '200deg', color: '#22C55E' },
  { dx: '74px', dy: '-22px', rot: '-220deg', color: '#38BDF8' },
  { dx: '-34px', dy: '-90px', rot: '340deg', color: '#F43F5E' },
  { dx: '28px', dy: '-94px', rot: '-320deg', color: '#A855F7' },
  { dx: '-64px', dy: '24px', rot: '180deg', color: '#FB923C' },
  { dx: '64px', dy: '28px', rot: '-180deg', color: '#4ADE80' },
  { dx: '-18px', dy: '-62px', rot: '250deg', color: '#38BDF8' },
  { dx: '18px', dy: '-66px', rot: '-250deg', color: '#FACC15' },
  { dx: '-46px', dy: '-44px', rot: '300deg', color: '#F43F5E' },
  { dx: '46px', dy: '-46px', rot: '-300deg', color: '#22C55E' },
];

export function ConfettiBurst() {
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-40" aria-hidden="true">
      {CONFETTI_PIECES.map((p, idx) => (
        <span
          key={idx}
          className="absolute w-2.5 h-2.5 rounded-sm animate-confetti"
          style={
            {
              backgroundColor: p.color,
              '--dx': p.dx,
              '--dy': p.dy,
              '--rot': p.rot,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
