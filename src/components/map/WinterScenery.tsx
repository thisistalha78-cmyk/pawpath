import type { CSSProperties } from 'react';
import type { ZoneMeta } from './ZoneScenery';

export const WINTER_ZONES: ZoneMeta[] = [
  {
    id: 'backyard',
    name: 'Snowy Backyard',
    rangeLabel: 'Levels 1–5',
    badgeTitle: 'Backyard Buddy',
    badgeMilestone: 5,
    badgeDesc: 'Finished your first 5 home commands.',
    accentHex: '#15803D',
  },
  {
    id: 'park',
    name: 'Frozen Lake',
    rangeLabel: 'Levels 6–10',
    badgeTitle: 'Park Pro',
    badgeMilestone: 10,
    badgeDesc: 'Mastered impulse control & manners.',
    accentHex: '#0284C7',
  },
  {
    id: 'forest',
    name: 'Pine Forest',
    rangeLabel: 'Levels 11–15',
    badgeTitle: 'Forest Guide',
    badgeMilestone: 15,
    badgeDesc: 'Great leash focus and calm cues.',
    accentHex: '#0F766E',
  },
  {
    id: 'beach',
    name: 'North Village',
    rangeLabel: 'Levels 16–20',
    badgeTitle: 'Beach Champion',
    badgeMilestone: 20,
    badgeDesc: 'Completed all 20 dog training skills!',
    accentHex: '#DC2626',
  },
];

export function WinterSvgDefs() {
  return (
    <defs>
      {/* Evening sky fading from light purple at top to deep blue at horizon */}
      <linearGradient id="winterSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9D85D6" />
        <stop offset="38%" stopColor="#5C5BA5" />
        <stop offset="76%" stopColor="#2A3E7A" />
        <stop offset="100%" stopColor="#1A2C5C" />
      </linearGradient>

      {/* Subtle layered snow grounds (soft white with icy blue shading, never flat) */}
      <linearGradient id="snowGroundVillage" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E6EEFB" />
        <stop offset="50%" stopColor="#F5F9FF" />
        <stop offset="100%" stopColor="#DFECFC" />
      </linearGradient>
      <linearGradient id="snowGroundForest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#DBE8F7" />
        <stop offset="50%" stopColor="#EEF5FD" />
        <stop offset="100%" stopColor="#D4E4F5" />
      </linearGradient>
      <linearGradient id="snowGroundLake" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#D2E6F9" />
        <stop offset="55%" stopColor="#E9F3FC" />
        <stop offset="100%" stopColor="#CCE0F5" />
      </linearGradient>
      <linearGradient id="snowGroundYard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#DCEBF9" />
        <stop offset="55%" stopColor="#F2F7FD" />
        <stop offset="100%" stopColor="#D3E4F6" />
      </linearGradient>

      {/* Pine needles */}
      <linearGradient id="snowPineDark" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#2B7A5A" />
        <stop offset="60%" stopColor="#1D5C46" />
        <stop offset="100%" stopColor="#123F32" />
      </linearGradient>
      <linearGradient id="snowPineMid" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#3B916B" />
        <stop offset="60%" stopColor="#246B4F" />
        <stop offset="100%" stopColor="#174A38" />
      </linearGradient>

      {/* Frozen ice */}
      <linearGradient id="frozenIceGrad" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#BBE8FF" />
        <stop offset="48%" stopColor="#72C6F2" />
        <stop offset="100%" stopColor="#3F97CF" />
      </linearGradient>

      {/* Warm lantern / window glow */}
      <radialGradient id="warmLampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
        <stop offset="45%" stopColor="#FBBF24" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>

      {/* Golden finished road halo */}
      <linearGradient id="goldGlowRoad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>

      {/* Wood house roof snow shadow */}
      <linearGradient id="snowRoofGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#CBE0F5" />
      </linearGradient>

      {/* Cozy red roof/trim */}
      <linearGradient id="holidayRedGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>

      {/* Soft snow hill blue shading */}
      <linearGradient id="snowHillShadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C1D8F2" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#EBF4FC" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

export function SnowyPineTree3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Cool blue snow shadow */}
      <ellipse cx="3" cy="24" rx="20" ry="6.5" fill="#7FA5CF" opacity="0.38" />
      {/* Trunk */}
      <rect x="-4.5" y="10" width="9" height="15" rx="2.5" fill="#6F4527" stroke="#4D2D17" strokeWidth="1" />
      {/* Bottom tier + snow cap */}
      <path d="M 0 -10 L -21 13 Q 0 18 21 13 Z" fill="url(#snowPineDark)" />
      <path d="M 0 -10 L -16 7 Q -10 10 -6 6 Q 0 11 7 6 Q 12 9 16 7 Z" fill="#FFFFFF" opacity="0.96" />
      {/* Middle tier + snow cap */}
      <path d="M 0 -24 L -16 0 Q 0 5 16 0 Z" fill="url(#snowPineMid)" />
      <path d="M 0 -24 L -13 -5 Q -7 -2 -2 -6 Q 4 -1 10 -5 Q 12 -4 13 -5 Z" fill="#FFFFFF" opacity="0.98" />
      {/* Top tier + snow cap */}
      <path d="M 0 -38 L -11 -14 Q 0 -10 11 -14 Z" fill="#3B916B" />
      <path d="M 0 -38 L -8 -21 Q -3 -17 0 -21 Q 4 -17 8 -21 Z" fill="#FFFFFF" />
      {/* Soft blue shaded snow edge */}
      <path d="M -8 -21 Q -3 -17 0 -21" fill="none" stroke="#BDD6F0" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** Clustered grove of snowy pines to richly fill side bays without touching the road */
export function SnowyPineCluster3D({
  x,
  y,
  scale = 1,
  flip = false,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <SnowyPineTree3D x={-13} y={-8} scale={0.72} />
      <SnowyPineTree3D x={12} y={-4} scale={0.68} />
      <SnowyPineTree3D x={0} y={8} scale={0.9} />
    </g>
  );
}

/** Cozy dog house with thick snowy roof and warm twinkling string lights */
export function WinterDogHouse3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="23" rx="28" ry="8" fill="#7FA5CF" opacity="0.42" />
      {/* Warm doorway glow */}
      <circle cx="0" cy="11" r="19" fill="url(#warmLampGlow)" opacity="0.55" />
      {/* Wooden walls */}
      <rect x="-21" y="-4" width="42" height="25" rx="4" fill="#9A5B32" stroke="#5A3319" strokeWidth="1.6" />
      <path d="M -21 4 H 21 M -21 12 H 21" stroke="#7A4421" strokeWidth="1.1" opacity="0.65" />
      {/* Warm lit doorway */}
      <path d="M -8 21 L -8 7 A 8 8 0 0 1 8 7 L 8 21 Z" fill="#FEF08A" stroke="#5A3319" strokeWidth="1.3" />
      <path d="M -5 21 L -5 9 A 5 5 0 0 1 5 9 L 5 21 Z" fill="#FDE047" opacity="0.85" />
      {/* Red roof base + fluffy snow blanket */}
      <path d="M -26 -2 L 0 -24 L 26 -2 Z" fill="url(#holidayRedGrad)" stroke="#7F1D1D" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M -27 -2 Q -22 -11 -12 -18 L 0 -26 L 12 -18 Q 22 -11 27 -2 Q 20 2 12 -3 Q 4 1 0 -4 Q -6 1 -14 -3 Q -21 1 -27 -2 Z"
        fill="url(#snowRoofGrad)"
        stroke="#B8D2EC"
        strokeWidth="1.1"
      />
      {/* String lights along the front eave */}
      <path d="M -21 -1 Q 0 5 21 -1" fill="none" stroke="#1E3A2F" strokeWidth="1.1" />
      <circle cx="-15" cy="1" r="2.2" fill="#FDE047" />
      <circle cx="-7" cy="2.6" r="2.2" fill="#F87171" />
      <circle cx="0" cy="3" r="2.3" fill="#4ADE80" />
      <circle cx="7" cy="2.6" r="2.2" fill="#38BDF8" />
      <circle cx="15" cy="1" r="2.2" fill="#FDE047" />
      {/* Tiny wreath on gable */}
      <circle cx="0" cy="-10" r="4.5" fill="none" stroke="#15803D" strokeWidth="2.4" />
      <circle cx="0" cy="-14.2" r="1.4" fill="#DC2626" />
    </g>
  );
}

/** Original cheerful snowman with a red knitted scarf (zero candy!) */
export function Snowman3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="22" rx="17" ry="5.5" fill="#7FA5CF" opacity="0.42" />
      {/* Twig arms */}
      <path d="M -11 -2 L -22 -10 M -18 -7 L -20 -13" stroke="#6F4527" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 11 -2 L 22 -9 M 18 -6 L 22 -4" stroke="#6F4527" strokeWidth="2.2" strokeLinecap="round" />
      {/* Bottom snowball */}
      <circle cx="0" cy="10" r="13" fill="#FFFFFF" stroke="#B4CCE6" strokeWidth="1.4" />
      <path d="M -4 20 A 13 13 0 0 0 11 4 A 11 11 0 0 1 -4 20 Z" fill="#D5E6F7" opacity="0.7" />
      {/* Middle snowball */}
      <circle cx="0" cy="-4" r="10" fill="#FFFFFF" stroke="#B4CCE6" strokeWidth="1.3" />
      <circle cx="0" cy="-4" r="1.4" fill="#1E293B" />
      <circle cx="0" cy="1" r="1.4" fill="#1E293B" />
      {/* Cozy red scarf */}
      <path d="M -9 -11 Q 0 -7 9 -11" fill="none" stroke="#DC2626" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M 5 -10 L 9 2" stroke="#B91C1C" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M 5 -10 L 9 2" stroke="#F87171" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="2 3" />
      {/* Head */}
      <circle cx="0" cy="-19" r="8" fill="#FFFFFF" stroke="#B4CCE6" strokeWidth="1.3" />
      {/* Eyes + carrot nose + happy dots */}
      <circle cx="-2.8" cy="-20.5" r="1.2" fill="#0F172A" />
      <circle cx="2.8" cy="-20.5" r="1.2" fill="#0F172A" />
      <path d="M 0 -18.6 L 8.5 -17.2 L 0 -16.4 Z" fill="#F97316" />
      <circle cx="-3" cy="-14.5" r="0.8" fill="#334155" />
      <circle cx="0" cy="-13.6" r="0.8" fill="#334155" />
      <circle cx="3" cy="-14.5" r="0.8" fill="#334155" />
      {/* Knit beanie */}
      <path d="M -8 -23 A 8 7.5 0 0 1 8 -23 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="1.1" />
      <rect x="-8.6" y="-24.5" width="17.2" height="3.8" rx="1.9" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="0.9" />
      <circle cx="0" cy="-31.5" r="2.8" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="0.9" />
    </g>
  );
}

/** Candy-free wrought-iron lantern post with warm glowing amber glass and snow cap */
export function LanternPost3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Warm light halo */}
      <circle cx="0" cy="-18" r="24" fill="url(#warmLampGlow)" opacity="0.68" />
      {/* Cool shadow */}
      <ellipse cx="2" cy="24" rx="10" ry="3.4" fill="#7FA5CF" opacity="0.4" />
      {/* Iron pole & base */}
      <rect x="-2.2" y="-11" width="4.4" height="34" rx="1.5" fill="#1E293B" />
      <rect x="-6.5" y="19" width="13" height="5" rx="2" fill="#334155" />
      <rect x="-4.5" y="-12" width="9" height="3" rx="1.2" fill="#334155" />
      {/* Warm lantern housing */}
      <path d="M -6.5 -12 L -8 -24 L 8 -24 L 6.5 -12 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M -3 -13 L -4 -23 M 3 -13 L 4 -23" stroke="#D97706" strokeWidth="0.9" opacity="0.7" />
      {/* Roof + snow cap */}
      <path d="M -10 -24 L 0 -31 L 10 -24 Z" fill="#1E293B" />
      <path d="M -10.5 -24 Q 0 -33 10.5 -24 Q 4 -22 0 -24 Q -4 -22 -10.5 -24 Z" fill="#FFFFFF" />
      {/* Tiny evergreen bow */}
      <circle cx="0" cy="-4" r="2.2" fill="#15803D" />
    </g>
  );
}

/** Decorative cluster of wrapped winter gift boxes (non-interactive scenery) */
export function GiftCluster3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="14" rx="22" ry="6" fill="#7FA5CF" opacity="0.38" />
      {/* Back box - emerald */}
      <rect x="-18" y="-8" width="18" height="19" rx="2.5" fill="#16A34A" stroke="#14532D" strokeWidth="1.2" />
      <rect x="-11" y="-8" width="4" height="19" fill="#FDE047" />
      <rect x="-19.5" y="-11" width="21" height="5" rx="1.6" fill="#22C55E" stroke="#14532D" strokeWidth="1.1" />
      {/* Right box - royal blue */}
      <rect x="2" y="-3" width="16" height="15" rx="2.2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.2" />
      <rect x="8.2" y="-3" width="3.6" height="15" fill="#FFFFFF" />
      <rect x="0.8" y="-6" width="18.4" height="4.5" rx="1.5" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1" />
      {/* Front box - crimson */}
      <rect x="-8" y="0" width="17" height="14" rx="2.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
      <rect x="-1.2" y="0" width="3.4" height="14" fill="#FACC15" />
      <rect x="-9.2" y="-3" width="19.4" height="4.5" rx="1.4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1" />
      <circle cx="0.5" cy="-3.8" r="2.2" fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
    </g>
  );
}

/** Frozen icy pond with soft snowy bank, glossy ice shine, and delicate skate scratches */
export function FrozenPond3D({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="34" ry="20" fill="#8DB0D6" opacity="0.4" />
      <ellipse cx="0" cy="1" rx="32" ry="18" fill="#FFFFFF" stroke="#C5DCF2" strokeWidth="1.2" />
      <ellipse cx="0" cy="1" rx="27" ry="14.5" fill="url(#frozenIceGrad)" stroke="#93C5FD" strokeWidth="1.5" />
      {/* Diagonal glassy reflections */}
      <path d="M -14 -5 L -5 -10 M -10 2 L 6 -8 M -1 8 L 15 -2" stroke="#E0F2FE" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      {/* Subtle curved skate trails */}
      <path d="M -16 4 Q -4 10 12 4" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.65" />
      <path d="M -8 -6 Q 6 -2 18 -6" fill="none" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.5" />
    </g>
  );
}

/** Draped festive string lights stretching gently across the scene behind signs/buttons */
export function StringLightsStrand({ y, sag = 24 }: { y: number; sag?: number }) {
  const bulbs = [
    { x: 24, color: '#FDE047' },
    { x: 64, color: '#FB7185' },
    { x: 108, color: '#4ADE80' },
    { x: 152, color: '#38BDF8' },
    { x: 200, color: '#FDE047' },
    { x: 248, color: '#FB7185' },
    { x: 292, color: '#4ADE80' },
    { x: 336, color: '#38BDF8' },
    { x: 376, color: '#FDE047' },
  ];
  const calcY = (x: number) => {
    const t = x / 400;
    return y + 4 * sag * t * (1 - t);
  };
  return (
    <g opacity="0.92">
      <path
        d={`M -4 ${y} Q 200 ${y + sag * 2} 404 ${y}`}
        fill="none"
        stroke="#274036"
        strokeWidth="2"
      />
      {bulbs.map((b, i) => {
        const by = calcY(b.x) + 4;
        return (
          <g key={b.x} className={i % 2 === 0 ? 'animate-fairy-twinkle' : undefined}>
            <circle cx={b.x} cy={by} r="8" fill={b.color} opacity="0.26" />
            <rect x={b.x - 1.6} y={by - 5} width="3.2" height="3.2" rx="0.8" fill="#334155" />
            <circle cx={b.x} cy={by} r="3.4" fill={b.color} />
            <circle cx={b.x - 1} cy={by - 1} r="1" fill="#FFFFFF" opacity="0.78" />
          </g>
        );
      })}
    </g>
  );
}

/** Metallic brushed-gold (or frosty silver) scalloped ornament cap + hanging ring */
export function OrnamentCap3D({ variant }: { variant: 'current' | 'done' | 'locked' }) {
  const isLocked = variant === 'locked';
  return (
    <svg
      width="32"
      height="22"
      viewBox="0 0 32 22"
      aria-hidden="true"
      className="pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(15,23,42,0.45)]"
    >
      <defs>
        <linearGradient id={`capMetal-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isLocked ? '#64748B' : '#B45309'} />
          <stop offset="28%" stopColor={isLocked ? '#E2E8F0' : '#FEF08A'} />
          <stop offset="55%" stopColor={isLocked ? '#94A3B8' : '#F59E0B'} />
          <stop offset="82%" stopColor={isLocked ? '#F1F5F9' : '#FDE047'} />
          <stop offset="100%" stopColor={isLocked ? '#475569' : '#92400E'} />
        </linearGradient>
      </defs>
      {/* Hanging loop */}
      <circle
        cx="16"
        cy="6"
        r="4.5"
        fill="none"
        stroke={isLocked ? '#CBD5E1' : '#FDE047'}
        strokeWidth="2.1"
      />
      {/* Scalloped fluted collar */}
      <path
        d="M 7 11 C 7 9.5, 25 9.5, 25 11 L 26 19 C 26 20.5, 6 20.5, 6 19 Z"
        fill={`url(#capMetal-${variant})`}
        stroke={isLocked ? '#334155' : '#78350F'}
        strokeWidth="1.2"
      />
      <line x1="11" y1="10.5" x2="10.5" y2="19.5" stroke={isLocked ? '#475569' : '#92400E'} strokeWidth="0.9" opacity="0.55" />
      <line x1="16" y1="10.2" x2="16" y2="19.8" stroke={isLocked ? '#475569' : '#92400E'} strokeWidth="0.9" opacity="0.55" />
      <line x1="21" y1="10.5" x2="21.5" y2="19.5" stroke={isLocked ? '#475569' : '#92400E'} strokeWidth="0.9" opacity="0.55" />
    </svg>
  );
}

/** Organic sculpted snow pillow sitting atop carved wooden command plaques */
export function PlaqueSnowCap() {
  return (
    <svg
      viewBox="0 0 120 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute -top-[8px] left-0.5 right-0.5 w-[calc(100%-4px)] h-[14px] pointer-events-none select-none drop-shadow-[0_1px_1px_rgba(30,58,138,0.22)]"
    >
      <path
        d="M 2 13 C 2 5, 16 1, 30 5 C 44 0, 62 0, 78 5 C 94 1, 114 3, 118 12 C 110 15, 98 11, 86 13 C 72 15, 58 10, 42 13 C 26 15, 12 10, 2 13 Z"
        fill="#FFFFFF"
      />
      <path
        d="M 6 12 C 20 10, 32 14, 48 11 C 64 9, 78 14, 96 11 C 104 10, 110 12, 115 12"
        fill="none"
        stroke="#CBE0F5"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/** Original full-body cartoon puppy wearing a Santa hat with an animated wagging tail.
 *  When `photo` is provided, displays the owner's real dog photo inside the Santa hat on the wagging puppy body. */
export function SantaPuppy3D({
  photo = null,
  alt = 'Your dog is here',
}: {
  photo?: string | null;
  alt?: string;
}) {
  if (photo) {
    return (
      <div className="relative w-[68px] h-[68px] drop-shadow-[0_8px_14px_rgba(15,23,42,0.45)]">
        {/* Soft warm halo behind portrait */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-[8px] w-[42px] h-[42px] rounded-full bg-[#FDE047]/35 blur-md pointer-events-none"
        />
        {/* Layer 1: Wagging tail, body, paws */}
        <svg
          width="68"
          height="68"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
        >
          <ellipse cx="32" cy="59" rx="18" ry="4" fill="#1E3A8A" opacity="0.28" />
          <g className="animate-tail-wag">
            <path
              d="M 19 46 C 11 43, 7 36, 11 30 C 14 27, 17 30, 15 35 C 14 38, 17 41, 21 42 Z"
              fill="#C98A4B"
              stroke="#5A3316"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="11" cy="31" r="2.2" fill="#FFF7EB" />
          </g>
          <ellipse cx="22" cy="55" rx="5.5" ry="3.8" fill="#B5753B" stroke="#5A3316" strokeWidth="1.5" />
          <ellipse cx="32" cy="46" rx="13.5" ry="12" fill="#D99B5A" stroke="#5A3316" strokeWidth="1.7" />
          <ellipse cx="34.5" cy="47" rx="7.5" ry="9" fill="#FDEED7" />
          <rect x="27" y="49" width="6.2" height="9.5" rx="3.1" fill="#E3AA6D" stroke="#5A3316" strokeWidth="1.5" />
          <rect x="35.5" y="49" width="6.2" height="9.5" rx="3.1" fill="#E3AA6D" stroke="#5A3316" strokeWidth="1.5" />
          <ellipse cx="30" cy="57.5" rx="3.8" ry="2.2" fill="#FDEED7" />
          <ellipse cx="38.5" cy="57.5" rx="3.8" ry="2.2" fill="#FDEED7" />
        </svg>

        {/* Layer 2: Real uploaded dog photo framed in a glowing gold-and-white medallion */}
        <img
          src={photo}
          alt={alt}
          className="absolute left-1/2 -translate-x-1/2 top-[10px] w-[36px] h-[36px] rounded-full object-cover border-[2.5px] border-white ring-[2.5px] ring-[#FACC15] bg-white shadow-md"
        />

        {/* Layer 3: Collar bell hugging chin + festive Santa hat sitting neatly on top of the dog's photo */}
        <svg
          width="68"
          height="68"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <path d="M 24 40 Q 32 44 40 40" fill="none" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="32" cy="43.5" r="3" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          <circle cx="31.2" cy="42.7" r="0.85" fill="#FFFFFF" opacity="0.8" />

          <path
            d="M 19 13 C 19.5 2.5, 33 -1.5, 45.5 5.5 C 48.5 7.5, 49.5 11, 46.5 13 L 43.5 13 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M 23.5 9 C 26.5 4, 35 2.5, 41 6" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          <rect x="17" y="9.8" width="30" height="6" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="49" cy="11.4" r="3.9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.1" />
        </svg>
      </div>
    );
  }

  return (
    <svg
      width="64"
      height="62"
      viewBox="0 0 64 60"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_8px_14px_rgba(15,23,42,0.4)]"
    >
      <ellipse cx="32" cy="55" rx="18" ry="4" fill="#1E3A8A" opacity="0.26" />
      <g className="animate-tail-wag">
        <path
          d="M 19 42 C 11 39, 7 32, 11 26 C 14 23, 17 26, 15 31 C 14 34, 17 37, 21 38 Z"
          fill="#C98A4B"
          stroke="#6A3E1A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="27" r="2.2" fill="#FFF7EB" />
      </g>
      <ellipse cx="22" cy="51" rx="5.5" ry="3.8" fill="#B5753B" stroke="#6A3E1A" strokeWidth="1.5" />
      <ellipse cx="32" cy="42" rx="13.5" ry="12" fill="#D99B5A" stroke="#6A3E1A" strokeWidth="1.7" />
      <ellipse cx="34.5" cy="43" rx="7.5" ry="9" fill="#FDEED7" />
      <rect x="27" y="45" width="6.2" height="9.5" rx="3.1" fill="#E3AA6D" stroke="#6A3E1A" strokeWidth="1.5" />
      <rect x="35.5" y="45" width="6.2" height="9.5" rx="3.1" fill="#E3AA6D" stroke="#6A3E1A" strokeWidth="1.5" />
      <ellipse cx="30" cy="53.5" rx="3.8" ry="2.2" fill="#FDEED7" />
      <ellipse cx="38.5" cy="53.5" rx="3.8" ry="2.2" fill="#FDEED7" />
      <path d="M 24 33 Q 33 38 42 33" fill="none" stroke="#DC2626" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="34" cy="37.2" r="3" fill="#FACC15" stroke="#B45309" strokeWidth="1.1" />
      <circle cx="33.2" cy="36.4" r="0.8" fill="#FFFFFF" opacity="0.7" />
      <ellipse cx="20.5" cy="24.5" rx="5" ry="8.5" transform="rotate(18 20.5 24.5)" fill="#A96B35" stroke="#6A3E1A" strokeWidth="1.5" />
      <ellipse cx="45.5" cy="24.5" rx="4.6" ry="8" transform="rotate(-18 45.5 24.5)" fill="#A96B35" stroke="#6A3E1A" strokeWidth="1.5" />
      <circle cx="33" cy="24" r="12.5" fill="#E6AE72" stroke="#6A3E1A" strokeWidth="1.7" />
      <ellipse cx="35" cy="28" rx="6.6" ry="4.8" fill="#FDEED7" stroke="#C58B51" strokeWidth="1" />
      <ellipse cx="36" cy="26.2" rx="2.7" ry="1.9" fill="#1F2937" />
      <circle cx="35.1" cy="25.6" r="0.7" fill="#FFFFFF" opacity="0.8" />
      <path d="M 32.5 29 Q 35.2 31.8 38.6 29.2" stroke="#5A3319" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      <path d="M 35 30.8 Q 36 33.4 37.5 31.2 Z" fill="#FB7185" />
      <circle cx="29" cy="22.4" r="2.1" fill="#111827" />
      <circle cx="29.6" cy="21.7" r="0.75" fill="#FFFFFF" />
      <circle cx="39.2" cy="22.4" r="2.1" fill="#111827" />
      <circle cx="39.8" cy="21.7" r="0.75" fill="#FFFFFF" />
      <ellipse cx="25.8" cy="26.2" rx="2.2" ry="1.3" fill="#FDA4AF" opacity="0.55" />
      <ellipse cx="42.2" cy="26.2" rx="2.2" ry="1.3" fill="#FDA4AF" opacity="0.55" />
      <path
        d="M 21 17 C 21 6, 33 1, 45 8 C 48 10, 49 14, 46 16 L 44 17 Z"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M 25 13 C 28 7, 36 5, 42 9" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <rect x="19" y="13.5" width="27" height="6.2" rx="3.1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
      <circle cx="48.5" cy="14" r="3.9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
    </svg>
  );
}

/** Ornate carved walnut zone sign with brass corner rivets and sculpted snow drift cap */
export function SnowyWoodenZoneSign({
  title,
  rangeLabel,
  topPx,
}: {
  title: string;
  rangeLabel: string;
  topPx: number;
}) {
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-[16] pointer-events-none select-none flex flex-col items-center"
      style={{ top: `${topPx}px` }}
    >
      <div className="relative">
        <PlaqueSnowCap />
        <div className="wood-plaque-surface relative px-5 pt-2.5 pb-1.5 rounded-2xl border-2 border-[#E6C596] shadow-[0_5px_0_#2A1407,0_12px_24px_rgba(15,23,42,0.42)] text-center">
          {/* Brass corner rivets */}
          <span aria-hidden="true" className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#FDE047] shadow-inner" />
          <span aria-hidden="true" className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#FDE047] shadow-inner" />
          <span aria-hidden="true" className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#D97706] shadow-inner" />
          <span aria-hidden="true" className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#D97706] shadow-inner" />
          <div className="text-[12px] font-black tracking-[0.06em] text-[#FFFDF8] uppercase leading-tight whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
            {title}
          </div>
          <div className="text-[10px] font-bold text-[#FDE68A] leading-tight whitespace-nowrap drop-shadow-xs">
            {rangeLabel}
          </div>
        </div>
      </div>
    </div>
  );
}

const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => {
  const left = ((i * 31) % 100) + (i % 3) * 0.6;
  const isBokeh = i % 5 === 0;
  const size = isBokeh ? 7 + (i % 3) * 2.5 : 2.5 + (i % 4) * 1.3;
  const duration = isBokeh ? 10 + (i % 4) * 2 : 6.5 + (i % 6) * 1.4;
  const delay = -((i * 1.15) % 12);
  const drift = (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 5);
  const opacity = isBokeh ? 0.34 : 0.55 + (i % 4) * 0.1;
  return { id: i, left, size, duration, delay, drift, opacity, isBokeh };
});

/** Lightweight CSS depth-layered snowfall overlay — automatically hidden when prefers-reduced-motion is on */
export function SnowfallOverlay() {
  return (
    <div
      className="winter-snow-overlay fixed inset-0 pointer-events-none z-[22] overflow-hidden"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((f) => (
        <span
          key={f.id}
          className={`absolute -top-4 rounded-full bg-white animate-snow-fall ${
            f.isBokeh ? 'blur-[1.5px]' : 'shadow-[0_0_5px_rgba(255,255,255,0.9)]'
          }`}
          style={
            {
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--snow-duration': `${f.duration}s`,
              '--snow-delay': `${f.delay}s`,
              '--snow-drift': `${f.drift}px`,
              '--snow-opacity': `${f.opacity}`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
