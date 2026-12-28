import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck,
  Check,
  Flame,
  Lock,
  Map as MapIcon,
  Navigation,
  Play,
  Settings,
  Star,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { COMMAND_DRAFTS } from '../data/commands';
import {
  getCommandProgress,
  getEffectiveStreak,
  getLastTenPasses,
  getTotalStars,
  isCommandUnlocked,
} from '../utils/storage';
import {
  BadgeEmblem,
  BeachUmbrella3D,
  Bone3D,
  Bush3D,
  ConfettiBurst,
  DogHouse3D,
  FlowerCluster3D,
  GiftBox3D,
  Hydrant3D,
  LittleDog3D,
  MapSvgDefs,
  Mushroom3D,
  OakTree3D,
  PalmTree3D,
  ParkBench3D,
  PineTree3D,
  Pond3D,
  Shell3D,
  TennisBall3D,
  ThreeGoldStars3D,
  WaterBowl3D,
  WoodenZoneSign,
  ZONES,
} from './map/ZoneScenery';
import { ProfileView, ProgressView, TodayView } from './map/MapBottomViews';
import {
  OrnamentCap3D,
  PlaqueSnowCap,
  SantaPuppy3D,
  SnowfallOverlay,
  SnowyWoodenZoneSign,
  StringLightsStrand,
  WINTER_ZONES,
  WinterSvgDefs,
} from './map/WinterScenery';
import winterVillageBg from '../assets/images/winter_zone_village_1798352811761.jpg';
import winterForestBg from '../assets/images/winter_zone_forest_1798352811769.jpg';
import winterLakeBg from '../assets/images/winter_zone_lake_1798352813284.jpg';
import winterBackyardBg from '../assets/images/winter_zone_backyard_1798352817081.jpg';
import { MAP_THEME } from '../config/mapTheme';
import type { AppState, CommandDraft } from '../types';

type MapTab = 'map' | 'today' | 'progress' | 'profile';

interface RoadmapScreenProps {
  appState: AppState;
  onSelectCommand: (commandId: number) => void;
  onToggleSession: (commandId: number, sessionIndex: number) => void;
  onUpdateDogProfile: (profile: { dogName: string; dogPhoto: string | null }) => void;
  onOpenGiftBox: (milestone: 5 | 10 | 15 | 20) => void;
  onMarkUnlockCelebrated: (commandId: number) => void;
  onResetAll: () => void;
}

const ROAD_VIEW_W = 400;
const SKY_TOP_H = 260;
const LEVEL_STEP_Y = 130;
const ZONE_GAP_Y = 84;
const BOTTOM_PAD_H = 210;
const LEVEL_COUNT = 20;

interface Point {
  x: number;
  y: number;
  side: 'left' | 'right';
}

function buildLevelPoints(): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < LEVEL_COUNT; i++) {
    const zoneIndex = Math.floor(i / 5);
    const levelsAbove = LEVEL_COUNT - 1 - i;
    const zoneGapsAbove = 3 - zoneIndex;
    const y = SKY_TOP_H + levelsAbove * LEVEL_STEP_Y + zoneGapsAbove * ZONE_GAP_Y;
    const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
    const x = side === 'left' ? 92 : 308;
    pts.push({ x, y, side });
  }
  return pts;
}

const LEVEL_POINTS = buildLevelPoints();
const MAP_HEIGHT = LEVEL_POINTS[0].y + BOTTOM_PAD_H;

function buildRoadPathThrough(points: Point[], endIndexInclusive: number): string {
  if (points.length === 0 || endIndexInclusive < 0) return '';
  const start = points[0];
  let d = `M 200 ${MAP_HEIGHT + 40} C 200 ${start.y + 125}, ${start.x} ${start.y + 88}, ${start.x} ${start.y}`;

  const limit = Math.min(endIndexInclusive, points.length - 1);
  for (let i = 0; i < limit; i++) {
    const a = points[i];
    const b = points[i + 1];
    const midY = (a.y + b.y) / 2;
    d += ` C ${a.x} ${midY + 6}, ${b.x} ${midY - 6}, ${b.x} ${b.y}`;
  }

  if (endIndexInclusive >= points.length - 1) {
    const end = points[points.length - 1];
    d += ` C ${end.x} ${end.y - 68}, 200 ${end.y - 78}, 200 ${end.y - 98}`;
  }
  return d;
}

function buildPawPrints(points: Point[]): Array<{ x: number; y: number; angle: number }> {
  const paws: Array<{ x: number; y: number; angle: number }> = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const samples = [0.28, 0.5, 0.72];
    samples.forEach((t, sIdx) => {
      const midY = (a.y + b.y) / 2;
      const u = 1 - t;
      const x =
        u * u * u * a.x +
        3 * u * u * t * a.x +
        3 * u * t * t * b.x +
        t * t * t * b.x;
      const y =
        u * u * u * a.y +
        3 * u * u * t * (midY + 6) +
        3 * u * t * t * (midY - 6) +
        t * t * t * b.y;
      const dx = 6 * u * t * (b.x - a.x);
      const dy =
        3 * u * u * (midY + 6 - a.y) +
        6 * u * t * (midY - 6 - (midY + 6)) +
        3 * t * t * (b.y - (midY - 6));
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const perpX = Math.cos(((angle - 90) * Math.PI) / 180) * (sIdx % 2 === 0 ? -7 : 7);
      paws.push({ x: x + perpX, y, angle });
    });
  }
  return paws;
}

// Zone Y boundaries separating the 4 biomes
const BEACH_BOTTOM_Y = Math.round((LEVEL_POINTS[15].y + LEVEL_POINTS[14].y) / 2); // ~887
const FOREST_BOTTOM_Y = Math.round((LEVEL_POINTS[10].y + LEVEL_POINTS[9].y) / 2); // ~1621
const PARK_BOTTOM_Y = Math.round((LEVEL_POINTS[5].y + LEVEL_POINTS[4].y) / 2); // ~2355

// Gift box coordinates placed neatly beside milestone levels 5, 10, 15, and 20 summit
const GIFT_BOXES: Array<{ milestone: 5 | 10 | 15 | 20; x: number; y: number }> = [
  { milestone: 5, x: 344, y: LEVEL_POINTS[4].y + 8 },
  { milestone: 10, x: 56, y: LEVEL_POINTS[9].y + 8 },
  { milestone: 15, x: 344, y: LEVEL_POINTS[14].y + 8 },
  { milestone: 20, x: 200, y: 154 },
];

export function RoadmapScreen({
  appState,
  onSelectCommand,
  onToggleSession,
  onUpdateDogProfile,
  onOpenGiftBox,
  onMarkUnlockCelebrated,
  onResetAll,
}: RoadmapScreenProps) {
  const isWinter = MAP_THEME === 'winter';
  const activeZones = isWinter ? WINTER_ZONES : ZONES;

  const [activeTab, setActiveTab] = useState<MapTab>('map');
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [previewCommand, setPreviewCommand] = useState<CommandDraft | null>(null);
  const [badgeModalMilestone, setBadgeModalMilestone] = useState<5 | 10 | 15 | 20 | null>(null);
  const [showJumpButton, setShowJumpButton] = useState(false);

  // Unlock celebration state (lock breaks + confetti + dog walks to new level)
  const [celebratingUnlockId, setCelebratingUnlockId] = useState<number | null>(null);
  const [dogDisplayIndex, setDogDisplayIndex] = useState<number | null>(null);

  const currentNodeRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dogName = appState.dogName?.trim() || '';
  const dogPhoto = appState.dogPhoto || null;
  const streak = getEffectiveStreak(appState);
  const totalStars = getTotalStars(appState);
  const openedGifts = appState.openedGiftBoxes ?? [];

  const fullRoadPath = useMemo(() => buildRoadPathThrough(LEVEL_POINTS, LEVEL_COUNT - 1), []);
  const pawPrints = useMemo(() => buildPawPrints(LEVEL_POINTS), []);

  const completedCount = COMMAND_DRAFTS.filter(
    (c) => appState.progressByCommand[c.id]?.unlockedNext
  ).length;
  const progressPct = Math.round((completedCount / LEVEL_COUNT) * 100);

  const currentCommandId = useMemo(() => {
    const firstActive = COMMAND_DRAFTS.find(
      (c) => isCommandUnlocked(appState, c.id) && !appState.progressByCommand[c.id]?.unlockedNext
    );
    return firstActive ? firstActive.id : 20;
  }, [appState]);

  const goldRoadEndIndex = completedCount === 0 ? 0 : Math.min(LEVEL_COUNT - 1, currentCommandId - 1);
  const goldRoadPath = useMemo(
    () => buildRoadPathThrough(LEVEL_POINTS, goldRoadEndIndex),
    [goldRoadEndIndex]
  );

  // Trigger lock-break + confetti + walking dog when a new level just unlocked
  useEffect(() => {
    const lastSeen = appState.lastCelebratedUnlockId ?? 1;
    if (activeTab !== 'map') return;
    if (currentCommandId > lastSeen) {
      const prevIdx = Math.max(0, lastSeen - 1);
      const nextIdx = currentCommandId - 1;
      setDogDisplayIndex(prevIdx);
      setCelebratingUnlockId(currentCommandId);

      const walkTimer = window.setTimeout(() => {
        setDogDisplayIndex(nextIdx);
      }, 260);

      const doneTimer = window.setTimeout(() => {
        setCelebratingUnlockId(null);
        setDogDisplayIndex(null);
        onMarkUnlockCelebrated(currentCommandId);
      }, 1450);

      return () => {
        window.clearTimeout(walkTimer);
        window.clearTimeout(doneTimer);
      };
    }
  }, [activeTab, appState.lastCelebratedUnlockId, currentCommandId, onMarkUnlockCelebrated]);

  // Open the map already scrolled to the current level
  useEffect(() => {
    if (activeTab !== 'map') return;
    const el = currentNodeRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'auto', block: 'center' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, currentCommandId]);

  // Floating jump-back button detection
  useEffect(() => {
    if (activeTab !== 'map') {
      setShowJumpButton(false);
      return;
    }
    const onScroll = () => {
      const el = currentNodeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setShowJumpButton(rect.bottom < 86 || rect.top > window.innerHeight - 96);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTab, currentCommandId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(msg: string) {
    setLockedMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setLockedMessage(null), 2600);
  }

  function handleLevelTap(cmd: CommandDraft) {
    const unlocked = isCommandUnlocked(appState, cmd.id);
    if (!unlocked) {
      showToast('Finish the level before to open this.');
      return;
    }
    setLockedMessage(null);
    setPreviewCommand(cmd);
  }

  function handleGiftTap(milestone: 5 | 10 | 15 | 20) {
    const earned = Boolean(appState.progressByCommand[milestone]?.unlockedNext);
    if (!earned) {
      showToast(`Finish level ${milestone} to open this gift!`);
      return;
    }
    if (!openedGifts.includes(milestone)) {
      onOpenGiftBox(milestone);
    }
    setBadgeModalMilestone(milestone);
  }

  function jumpToCurrent() {
    if (activeTab !== 'map') {
      setActiveTab('map');
      return;
    }
    currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const activeDogPt =
    LEVEL_POINTS[dogDisplayIndex !== null ? dogDisplayIndex : currentCommandId - 1] ??
    LEVEL_POINTS[0];
  const isAllDone = completedCount === 20;

  return (
    <div
      className="min-h-screen w-full relative overflow-x-clip"
      style={{
        background:
          activeTab === 'map'
            ? isWinter
              ? 'linear-gradient(180deg, #2B2D6E 0%, #1E2E60 220px, #CFE2F5 100%)'
              : `linear-gradient(180deg, #3DA5F5 0%, #7FD3FA 240px, #F4D89B ${BEACH_BOTTOM_Y - 120}px, #58A35C ${FOREST_BOTTOM_Y - 100}px, #7BC45A ${PARK_BOTTOM_Y - 100}px, #8ED063 100%)`
            : '#F5F7F5',
      }}
    >
      {activeTab === 'map' && isWinter && <SnowfallOverlay />}

      {/* Top HUD Bar: sleek floating frosted midnight-glass pill in winter, clean bar in classic */}
      {activeTab === 'map' && isWinter ? (
        <header className="fixed top-2.5 left-0 right-0 z-30 px-2.5 pointer-events-none">
          <div className="pointer-events-auto max-w-[430px] mx-auto px-3 py-1.5 rounded-full bg-[#0F1B3D]/80 backdrop-blur-xl border border-white/20 shadow-[0_10px_28px_rgba(10,18,45,0.42)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 min-w-0 min-h-[44px] pr-1 cursor-pointer text-left"
            >
              {dogPhoto ? (
                <img
                  src={dogPhoto}
                  alt={dogName || 'Your dog'}
                  className="w-9 h-9 rounded-full object-cover border-2 border-white ring-2 ring-[#FACC15] shrink-0 shadow-sm"
                />
              ) : (
                <img
                  src="/assets/aistudio/Main_38c1e5f5.png"
                  alt="PawPath"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white/80 shrink-0 shadow-sm"
                />
              )}
              <div className="min-w-0">
                <div className="text-[13px] font-extrabold text-[#FFFDF8] truncate leading-tight">
                  {dogName || 'Your dog'}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-12 sm:w-16 h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FACC15] to-[#F59E0B] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#E0E7FF] tabular-nums whitespace-nowrap">
                    {completedCount}/20
                  </span>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                title="Daily streak"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-b from-[#EA580C]/90 to-[#9A3412]/90 border border-[#FDBA74]/60 text-xs font-extrabold text-[#FFF7ED] tabular-nums shadow-inner"
              >
                <Flame className="w-3.5 h-3.5 text-[#FDE047]" aria-hidden="true" />
                {streak}
              </div>
              <div
                title="Gold stars earned"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-b from-[#CA8A04]/90 to-[#854D0E]/90 border border-[#FDE047]/60 text-xs font-extrabold text-[#FEFCE8] tabular-nums shadow-inner"
              >
                <Star className="w-3.5 h-3.5 text-[#FEF08A] fill-[#FDE047]" aria-hidden="true" />
                {totalStars}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                aria-label="Settings and profile"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#F8FAFC] hover:bg-white/15 transition-colors cursor-pointer shrink-0"
              >
                <Settings className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
      ) : (
        <header className="fixed top-0 left-0 right-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#DCE3DC] shadow-[0_2px_10px_rgba(24,26,29,0.06)]">
          <div className="max-w-xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 min-w-0 min-h-[48px] pr-1 cursor-pointer text-left"
            >
              {dogPhoto ? (
                <img
                  src={dogPhoto}
                  alt={dogName || 'Your dog'}
                  className="w-8 h-8 rounded-full object-cover border-2 border-white ring-2 ring-[#F97316] shrink-0"
                />
              ) : (
                <img
                  src="/assets/aistudio/Main_38c1e5f5.png"
                  alt="PawPath"
                  className="w-8 h-8 rounded-full object-cover border border-white shrink-0 shadow-xs"
                />
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#181A1D] truncate leading-tight">
                  {dogName || 'Your dog'}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-12 sm:w-16 h-1.5 rounded-full bg-[#DCE6DC] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#0F5C52] tabular-nums whitespace-nowrap">
                    {completedCount}/20
                  </span>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                title="Daily streak"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-xs font-extrabold text-[#C2410C] tabular-nums"
              >
                <Flame className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                {streak}
              </div>
              <div
                title="Gold stars earned"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEFCE8] border border-[#FDE68A] text-xs font-extrabold text-[#A16207] tabular-nums"
              >
                <Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#FACC15]" aria-hidden="true" />
                {totalStars}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                aria-label="Settings and profile"
                className="w-12 h-12 -mr-2 flex items-center justify-center rounded-full text-[#374151] hover:bg-[#EEF2EE] transition-colors cursor-pointer shrink-0"
              >
                <Settings className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Active Tab Content */}
      {activeTab === 'today' ? (
        <TodayView
          appState={appState}
          currentCommandId={currentCommandId}
          onStartLesson={onSelectCommand}
          onToggleSession={onToggleSession}
        />
      ) : activeTab === 'progress' ? (
        <ProgressView appState={appState} />
      ) : activeTab === 'profile' ? (
        <ProfileView
          appState={appState}
          onUpdateDogProfile={onUpdateDogProfile}
          onResetAll={onResetAll}
        />
      ) : (
        /* 4-Zone Painted 3D Storybook Map */
        <div
          className={`relative w-full ${isWinter ? 'pt-0 pb-20' : 'pt-16 pb-20'}`}
          style={{ minHeight: `${MAP_HEIGHT + 96}px` }}
        >
          <div
            className={`relative mx-auto w-full max-w-[440px] select-none overflow-hidden ${
              isWinter ? 'shadow-[0_0_60px_rgba(10,18,45,0.55)]' : ''
            }`}
            style={{ height: `${MAP_HEIGHT}px` }}
          >
            {/* === STITCHED 3D PAINTED WINTER ZONE BACKDROPS === */}
            {isWinter && (
              <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
                {/* Zone 4: North Village (aurora twilight sky + cabins + alpine peaks) */}
                <div
                  className="absolute left-0 right-0 overflow-hidden"
                  style={{ top: 0, height: `${BEACH_BOTTOM_Y}px` }}
                >
                  <img
                    src={winterVillageBg}
                    alt=""
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* Zone 3: Pine Forest (crops top sky strip so snow biomes flow continuously) */}
                <div
                  className="absolute left-0 right-0 overflow-hidden"
                  style={{ top: `${BEACH_BOTTOM_Y}px`, height: `${FOREST_BOTTOM_Y - BEACH_BOTTOM_Y}px` }}
                >
                  <img
                    src={winterForestBg}
                    alt=""
                    className="absolute left-0 w-full object-cover object-bottom"
                    style={{ height: `${FOREST_BOTTOM_Y - BEACH_BOTTOM_Y + 210}px`, top: '-210px' }}
                  />
                </div>

                {/* Zone 2: Frozen Lake (crops top sky strip to showcase icy coves & snowman) */}
                <div
                  className="absolute left-0 right-0 overflow-hidden"
                  style={{ top: `${FOREST_BOTTOM_Y}px`, height: `${PARK_BOTTOM_Y - FOREST_BOTTOM_Y}px` }}
                >
                  <img
                    src={winterLakeBg}
                    alt=""
                    className="absolute left-0 w-full object-cover object-bottom"
                    style={{ height: `${PARK_BOTTOM_Y - FOREST_BOTTOM_Y + 205}px`, top: '-205px' }}
                  />
                </div>

                {/* Zone 1: Snowy Backyard (keeps cozy glowing doghouse, fence & both snowmen!) */}
                <div
                  className="absolute left-0 right-0 overflow-hidden"
                  style={{ top: `${PARK_BOTTOM_Y}px`, height: `${MAP_HEIGHT - PARK_BOTTOM_Y}px` }}
                >
                  <img
                    src={winterBackyardBg}
                    alt=""
                    className="absolute left-0 w-full object-cover object-bottom"
                    style={{ height: `${MAP_HEIGHT - PARK_BOTTOM_Y + 130}px`, top: '-130px' }}
                  />
                </div>

                {/* Soft velvety snow-mist transitions melting the 4 painted biomes seamlessly */}
                {[BEACH_BOTTOM_Y, FOREST_BOTTOM_Y, PARK_BOTTOM_Y].map((seamY) => (
                  <div
                    key={seamY}
                    className="absolute left-0 right-0 h-28 pointer-events-none"
                    style={{
                      top: `${seamY - 56}px`,
                      background:
                        'linear-gradient(180deg, rgba(223,237,252,0) 0%, rgba(223,237,252,0.88) 44%, rgba(223,237,252,0.92) 56%, rgba(223,237,252,0) 100%)',
                    }}
                  />
                ))}
              </div>
            )}

            <svg
              viewBox={`0 0 ${ROAD_VIEW_W} ${MAP_HEIGHT}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {isWinter ? <WinterSvgDefs /> : <MapSvgDefs />}

              {isWinter ? (
                <>
                  {/* Delicate festive string lights draped across sky & zone entries */}
                  <StringLightsStrand y={208} sag={18} />
                  <StringLightsStrand y={BEACH_BOTTOM_Y - 38} sag={18} />
                  <StringLightsStrand y={FOREST_BOTTOM_Y - 38} sag={18} />
                  <StringLightsStrand y={PARK_BOTTOM_Y - 38} sag={18} />
                </>
              ) : (
                <>
                  <rect x="0" y="0" width="400" height="236" fill="url(#skyBeachGrad)" />
                  <circle cx="322" cy="76" r="46" fill="#FEF3B0" opacity="0.45" />
                  <circle cx="322" cy="76" r="28" fill="#FDE047" />
                  <g fill="#FFFFFF" opacity="0.94">
                    <circle cx="72" cy="68" r="18" />
                    <circle cx="96" cy="61" r="24" />
                    <circle cx="122" cy="69" r="17" />
                    <rect x="70" y="68" width="54" height="18" rx="9" />
                  </g>
                  <g fill="#FFFFFF" opacity="0.88">
                    <circle cx="206" cy="108" r="12" />
                    <circle cx="222" cy="103" r="16" />
                    <circle cx="240" cy="109" r="12" />
                    <rect x="204" y="108" width="38" height="13" rx="6" />
                  </g>
                  <path
                    d="M 0 218 Q 100 202 200 218 Q 300 232 400 214 L 400 250 L 0 250 Z"
                    fill="#FFFFFF"
                    opacity="0.72"
                  />
                  <rect x="0" y="226" width="400" height={BEACH_BOTTOM_Y - 226} fill="#F7DC9F" />
                  <path d={`M 0 430 Q 200 400 400 432 L 400 500 Q 200 468 0 502 Z`} fill="#EDD08E" opacity="0.55" />
                  <path d={`M 0 680 Q 200 712 400 676 L 400 744 Q 200 778 0 740 Z`} fill="#EDD08E" opacity="0.5" />
                  <path
                    d={`M 0 ${BEACH_BOTTOM_Y - 12} Q 120 ${BEACH_BOTTOM_Y - 40} 250 ${BEACH_BOTTOM_Y - 8} Q 340 ${BEACH_BOTTOM_Y + 12} 400 ${BEACH_BOTTOM_Y - 14} L 400 ${FOREST_BOTTOM_Y + 20} L 0 ${FOREST_BOTTOM_Y + 20} Z`}
                    fill="#5CA45D"
                  />
                  <path d={`M 0 ${BEACH_BOTTOM_Y + 165} Q 200 ${BEACH_BOTTOM_Y + 125} 400 ${BEACH_BOTTOM_Y + 170} L 400 ${BEACH_BOTTOM_Y + 245} Q 200 ${BEACH_BOTTOM_Y + 200} 0 ${BEACH_BOTTOM_Y + 245} Z`} fill="#4D9350" opacity="0.45" />
                  <path d={`M 0 ${BEACH_BOTTOM_Y + 420} Q 200 ${BEACH_BOTTOM_Y + 462} 400 ${BEACH_BOTTOM_Y + 416} L 400 ${BEACH_BOTTOM_Y + 495} Q 200 ${BEACH_BOTTOM_Y + 538} 0 ${BEACH_BOTTOM_Y + 490} Z`} fill="#4D9350" opacity="0.4" />
                  <path
                    d={`M 0 ${FOREST_BOTTOM_Y - 10} Q 130 ${FOREST_BOTTOM_Y - 38} 270 ${FOREST_BOTTOM_Y - 8} Q 345 ${FOREST_BOTTOM_Y + 10} 400 ${FOREST_BOTTOM_Y - 14} L 400 ${PARK_BOTTOM_Y + 20} L 0 ${PARK_BOTTOM_Y + 20} Z`}
                    fill="#76C257"
                  />
                  <path d={`M 0 ${FOREST_BOTTOM_Y + 190} Q 200 ${FOREST_BOTTOM_Y + 150} 400 ${FOREST_BOTTOM_Y + 195} L 400 ${FOREST_BOTTOM_Y + 270} Q 200 ${FOREST_BOTTOM_Y + 225} 0 ${FOREST_BOTTOM_Y + 270} Z`} fill="#67B34B" opacity="0.4" />
                  <path
                    d={`M 0 ${PARK_BOTTOM_Y - 10} Q 120 ${PARK_BOTTOM_Y - 36} 260 ${PARK_BOTTOM_Y - 6} Q 340 ${PARK_BOTTOM_Y + 12} 400 ${PARK_BOTTOM_Y - 14} L 400 ${MAP_HEIGHT} L 0 ${MAP_HEIGHT} Z`}
                    fill="#8AD162"
                  />
                  <path d={`M 0 ${PARK_BOTTOM_Y + 195} Q 200 ${PARK_BOTTOM_Y + 160} 400 ${PARK_BOTTOM_Y + 200} L 400 ${PARK_BOTTOM_Y + 275} Q 200 ${PARK_BOTTOM_Y + 235} 0 ${PARK_BOTTOM_Y + 275} Z`} fill="#79C354" opacity="0.4" />
                </>
              )}

              {/* === LUMINOUS PACKED-SNOW ROAD (sleek so painted cottages & lakes shine!) === */}
              <path
                d={fullRoadPath}
                fill="none"
                stroke={isWinter ? '#3B5E8C' : '#000000'}
                strokeWidth={isWinter ? '62' : '78'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isWinter ? '0.28' : '0.14'}
                transform="translate(0 5)"
              />
              <path
                d={fullRoadPath}
                fill="none"
                stroke={isWinter ? '#7EA6D4' : '#B3824C'}
                strokeWidth={isWinter ? '54' : '70'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isWinter ? '0.82' : '1'}
              />
              <path
                d={fullRoadPath}
                fill="none"
                stroke={isWinter ? '#EAF3FC' : '#E4BE8B'}
                strokeWidth={isWinter ? '44' : '58'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isWinter ? '0.88' : '1'}
              />
              <path
                d={fullRoadPath}
                fill="none"
                stroke={isWinter ? '#FFFFFF' : '#F3DBB5'}
                strokeWidth={isWinter ? '24' : '36'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isWinter ? '0.85' : '0.72'}
              />

              {/* === MOLTEN-GOLD FINISHED ROAD WITH ANIMATED SPARKLE FLOW === */}
              {isWinter && (
                <path
                  d={goldRoadPath}
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="72"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.34"
                />
              )}
              <path
                d={goldRoadPath}
                fill="none"
                stroke="#B45309"
                strokeWidth={isWinter ? '54' : '70'}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={goldRoadPath}
                fill="none"
                stroke={isWinter ? 'url(#goldGlowRoad)' : '#F59E0B'}
                strokeWidth={isWinter ? '44' : '58'}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={goldRoadPath}
                fill="none"
                stroke="#FEF9C3"
                strokeWidth={isWinter ? '22' : '34'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.92"
              />
              {isWinter && (
                <path
                  d={goldRoadPath}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="6 18"
                  className="animate-gold-shimmer"
                  opacity="0.88"
                />
              )}

              {/* Paw prints walking up the road */}
              {pawPrints.map((paw, idx) => (
                <g
                  key={idx}
                  transform={`translate(${paw.x.toFixed(1)} ${paw.y.toFixed(1)}) rotate(${paw.angle.toFixed(1)})`}
                  fill={isWinter ? '#4F74A3' : '#8C5D2E'}
                  opacity={isWinter ? '0.52' : '0.4'}
                >
                  <ellipse cx="0" cy="2" rx="4.2" ry="3.3" />
                  <circle cx="-3.6" cy="-2.8" r="1.5" />
                  <circle cx="-1.1" cy="-4.3" r="1.5" />
                  <circle cx="1.6" cy="-4.3" r="1.5" />
                  <circle cx="3.9" cy="-2.6" r="1.5" />
                </g>
              ))}

              {/* Classic non-winter scenery preserved for single-line holiday switch-off */}
              {!isWinter && (
                <>
                  <g transform={`translate(0 ${LEVEL_POINTS[0].y + 100})`}>
                    <rect x="18" y="0" width="96" height="9" rx="3" fill="#C48854" stroke="#7E512D" strokeWidth="1.2" />
                    <rect x="18" y="18" width="96" height="8" rx="3" fill="#C48854" stroke="#7E512D" strokeWidth="1.2" />
                    <rect x="28" y="-12" width="13" height="50" rx="3.5" fill="#8C5D38" stroke="#643D21" strokeWidth="1.2" />
                    <rect x="92" y="-12" width="13" height="50" rx="3.5" fill="#8C5D38" stroke="#643D21" strokeWidth="1.2" />
                    <rect x="286" y="0" width="96" height="9" rx="3" fill="#C48854" stroke="#7E512D" strokeWidth="1.2" />
                    <rect x="286" y="18" width="96" height="8" rx="3" fill="#C48854" stroke="#7E512D" strokeWidth="1.2" />
                    <rect x="296" y="-12" width="13" height="50" rx="3.5" fill="#8C5D38" stroke="#643D21" strokeWidth="1.2" />
                    <rect x="360" y="-12" width="13" height="50" rx="3.5" fill="#8C5D38" stroke="#643D21" strokeWidth="1.2" />
                  </g>
                  <OakTree3D x={50} y={2852} scale={0.86} />
                  <OakTree3D x={50} y={2592} scale={0.82} />
                  <DogHouse3D x={346} y={2722} scale={0.82} />
                  <WaterBowl3D x={346} y={2980} />
                  <TennisBall3D x={348} y={2932} />
                  <Bone3D x={348} y={3032} rotate={-14} />
                  <Bush3D x={348} y={2662} />
                  <FlowerCluster3D x={52} y={2652} />
                  <FlowerCluster3D x={346} y={2536} />
                  <FlowerCluster3D x={52} y={2794} />
                  <Bush3D x={52} y={2914} />

                  <OakTree3D x={48} y={2248} scale={0.86} />
                  <Pond3D x={344} y={2118} scale={0.9} />
                  <ParkBench3D x={54} y={1988} />
                  <OakTree3D x={350} y={1858} scale={0.86} />
                  <Hydrant3D x={352} y={2324} />
                  <TennisBall3D x={348} y={2054} />
                  <Bone3D x={54} y={1924} rotate={18} />
                  <Bush3D x={50} y={2316} />
                  <Bush3D x={350} y={2394} />
                  <FlowerCluster3D x={348} y={1928} />
                  <FlowerCluster3D x={52} y={1798} />
                  <FlowerCluster3D x={52} y={2052} />

                  <PineTree3D x={350} y={1514} scale={0.9} />
                  <Pond3D x={56} y={1384} scale={0.84} />
                  <PineTree3D x={350} y={1254} scale={0.92} />
                  <PineTree3D x={48} y={1124} scale={0.9} />
                  <PineTree3D x={48} y={1662} scale={0.86} />
                  <PineTree3D x={352} y={1584} scale={0.84} />
                  <Bush3D x={348} y={1320} tone="moss" />
                  <Bush3D x={52} y={1450} tone="moss" />
                  <Bush3D x={348} y={1192} tone="moss" />
                  <Mushroom3D x={54} y={1324} />
                  <Mushroom3D x={346} y={1454} />
                  <Mushroom3D x={52} y={1188} />

                  <PalmTree3D x={52} y={780} scale={0.9} />
                  <BeachUmbrella3D x={346} y={650} scale={0.9} />
                  <PalmTree3D x={52} y={520} scale={0.9} flip />
                  <PalmTree3D x={348} y={390} scale={0.88} />
                  <PalmTree3D x={54} y={290} scale={0.8} flip />
                  <Shell3D x={348} y={720} />
                  <Shell3D x={52} y={590} />
                  <Shell3D x={348} y={456} />
                  <Shell3D x={52} y={456} />
                  <TennisBall3D x={348} y={588} />
                  <Bone3D x={54} y={718} rotate={-12} />
                </>
              )}
            </svg>

            {/* Wooden Carved Zone Signs at the start of each 5-level biome */}
            {isWinter ? (
              <>
                <SnowyWoodenZoneSign title="Snowy Backyard" rangeLabel="Levels 1–5" topPx={LEVEL_POINTS[0].y + 72} />
                <SnowyWoodenZoneSign title="Frozen Lake" rangeLabel="Levels 6–10" topPx={PARK_BOTTOM_Y - 22} />
                <SnowyWoodenZoneSign title="Pine Forest" rangeLabel="Levels 11–15" topPx={FOREST_BOTTOM_Y - 22} />
                <SnowyWoodenZoneSign title="North Village" rangeLabel="Levels 16–20" topPx={BEACH_BOTTOM_Y - 22} />
              </>
            ) : (
              <>
                <WoodenZoneSign title="Backyard" rangeLabel="Levels 1–5" topPx={LEVEL_POINTS[0].y + 72} />
                <WoodenZoneSign title="Park" rangeLabel="Levels 6–10" topPx={PARK_BOTTOM_Y - 22} />
                <WoodenZoneSign title="Forest" rangeLabel="Levels 11–15" topPx={FOREST_BOTTOM_Y - 22} />
                <WoodenZoneSign title="Beach" rangeLabel="Levels 16–20" topPx={BEACH_BOTTOM_Y - 22} />
              </>
            )}

            {/* Gift Boxes after every 5th level */}
            {GIFT_BOXES.map((g) => {
              const earned = Boolean(appState.progressByCommand[g.milestone]?.unlockedNext);
              const opened = openedGifts.includes(g.milestone);
              const readyToOpen = earned && !opened;
              return (
                <button
                  key={g.milestone}
                  type="button"
                  onClick={() => handleGiftTap(g.milestone)}
                  aria-label={`Zone gift box after level ${g.milestone}`}
                  className={`absolute w-12 h-12 flex items-center justify-center cursor-pointer z-20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 rounded-xl ${
                    readyToOpen ? 'animate-gift-wiggle' : ''
                  }`}
                  style={{
                    left: `${(g.x / ROAD_VIEW_W) * 100}%`,
                    top: `${g.y}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  {readyToOpen && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#FDE047]/65 blur-md animate-pulse"
                    />
                  )}
                  <GiftBox3D unlocked={earned} opened={opened} />
                </button>
              );
            })}

            {/* Walking Dog Marker (Santa puppy wagging tail in winter, classic photo/pup otherwise!) */}
            {!isAllDone && (
              <div
                className="absolute pointer-events-none z-[25] flex flex-col items-center"
                style={{
                  left: `${(activeDogPt.x / ROAD_VIEW_W) * 100}%`,
                  top: `${activeDogPt.y - (isWinter ? 52 : 44)}px`,
                  transform: 'translate(-50%, -100%)',
                  transition: 'left 850ms cubic-bezier(0.22, 1, 0.36, 1), top 850ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className={`flex flex-col items-center ${isWinter ? '' : 'animate-map-bounce'}`}>
                  {dogName && (
                    <span className="mb-0.5 px-2.5 py-0.5 rounded-full bg-[#172554]/95 border border-white/60 text-white text-[11px] font-extrabold leading-tight max-w-[110px] truncate shadow-md">
                      {dogName}
                    </span>
                  )}
                  {isWinter ? (
                    <SantaPuppy3D
                      photo={dogPhoto}
                      alt={dogName ? `${dogName} is here` : 'Your dog is here'}
                    />
                  ) : dogPhoto ? (
                    <div className="relative flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full border-[3px] border-white ring-[3px] ring-[#EA580C] shadow-lg overflow-hidden bg-white">
                        <img
                          src={dogPhoto}
                          alt={dogName ? `${dogName} is here` : 'Your dog is here'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[7px] border-t-white -mt-[1px]" />
                    </div>
                  ) : (
                    <LittleDog3D />
                  )}
                </div>
              </div>
            )}

            {/* 20 Big Soft-3D Level Buttons (Christmas Ornaments in Winter) & Readable Plaques */}
            {COMMAND_DRAFTS.map((cmd, index) => {
              const pt = LEVEL_POINTS[index];
              const progress = getCommandProgress(appState, cmd.id);
              const isDone = progress.unlockedNext;
              const isCurrent = cmd.id === currentCommandId && !isDone;
              const isCelebrating = celebratingUnlockId === cmd.id;
              const isLeftNode = pt.side === 'left';

              return (
                <div
                  key={cmd.id}
                  ref={isCurrent ? currentNodeRef : null}
                  className="absolute"
                  style={{
                    left: `${(pt.x / ROAD_VIEW_W) * 100}%`,
                    top: `${pt.y}px`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: isCurrent ? 20 : 14,
                  }}
                >
                  {/* Artisan Wood-Grain Name Sign with Organic Snow Pillow & Brass Rivets */}
                  <button
                    type="button"
                    onClick={() => handleLevelTap(cmd)}
                    style={{
                      [isLeftNode ? 'left' : 'right']: isCurrent ? '86px' : '76px',
                    }}
                    className={`absolute top-1/2 -translate-y-1/2 min-h-[48px] px-3.5 py-2 rounded-2xl border-2 text-left transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
                      isWinter
                        ? isCurrent
                          ? 'wood-plaque-surface border-[#FACC15] text-[#FFFDF8] shadow-[0_5px_0_#241206,0_10px_22px_rgba(15,23,42,0.42),0_0_16px_rgba(250,204,21,0.38)] pt-2.5'
                          : isDone
                            ? 'wood-plaque-surface border-[#4ADE80] text-[#FFFDF8] shadow-[0_4px_0_#241206,0_8px_18px_rgba(15,23,42,0.34)] pt-2.5'
                            : 'wood-plaque-surface border-[#93C5FD]/90 text-[#F8FAFC] shadow-[0_4px_0_#1E1007,0_8px_18px_rgba(15,23,42,0.3)] pt-2.5'
                        : isCurrent
                          ? 'bg-[#FFF9F2] border-[#EA580C] text-[#181A1D] shadow-[0_4px_0_#C2410C,0_8px_16px_rgba(0,0,0,0.16)]'
                          : isDone
                            ? 'bg-[#F0FDF4] border-[#16A34A] text-[#14532D] shadow-[0_4px_0_#15803D,0_6px_12px_rgba(0,0,0,0.12)]'
                            : 'bg-[#FFFDF9] border-[#CBD5E1] text-[#1E293B] shadow-[0_4px_0_#94A3B8,0_6px_12px_rgba(0,0,0,0.12)]'
                    }`}
                  >
                    {isWinter && <PlaqueSnowCap />}
                    <div className="relative text-[14px] sm:text-[15px] font-black leading-tight tracking-tight drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                      {cmd.id} {cmd.name}
                    </div>
                    {isCurrent && (
                      <div className="relative flex items-center gap-1.5 mt-1">
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            isWinter ? 'text-[#FDE68A]' : 'text-[#9A3412]'
                          }`}
                        >
                          Day {progress.currentDay} of 10
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-white text-[10px] font-extrabold tracking-wide leading-none shadow-xs ${
                            isWinter ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] ring-1 ring-[#FDE047]' : 'bg-[#EA580C]'
                          }`}
                        >
                          START
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Jewel Glass Ornament Button with glowing snow bloom / confetti / crown cap */}
                  <div className="relative flex items-center justify-center">
                    {isCurrent && (
                      <>
                        {isWinter && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-[-14px] rounded-full bg-[#EF4444]/35 blur-lg pointer-events-none"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-[-8px] rounded-full border-[4px] animate-map-ripple pointer-events-none ${
                            isWinter ? 'border-[#FDE047]' : 'border-[#FDE047]'
                          }`}
                        />
                      </>
                    )}
                    {isCelebrating && <ConfettiBurst />}

                    <div className={isCurrent ? 'animate-map-bounce relative' : 'relative'}>
                      {isDone && (
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 pointer-events-none z-20 ${
                            isWinter ? '-top-[39px]' : '-top-[24px]'
                          }`}
                        >
                          <ThreeGoldStars3D />
                        </div>
                      )}

                      {isWinter && (
                        <div className="absolute -top-[16px] left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                          <OrnamentCap3D
                            variant={isDone ? 'done' : isCurrent ? 'current' : 'locked'}
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleLevelTap(cmd)}
                        aria-label={`${cmd.id} ${cmd.name}${
                          isDone ? ', completed' : isCurrent ? `, START, Day ${progress.currentDay} of 10` : ', locked'
                        }`}
                        style={
                          isWinter
                            ? isCurrent
                              ? {
                                  background:
                                    'radial-gradient(circle at 32% 28%, #FCA5A5 0%, #EF4444 36%, #B91C1C 74%, #7F1D1D 100%)',
                                }
                              : isDone
                                ? {
                                    background:
                                      'radial-gradient(circle at 32% 28%, #86EFAC 0%, #22C55E 38%, #15803D 76%, #052E16 100%)',
                                  }
                                : {
                                    background:
                                      'radial-gradient(circle at 32% 28%, #E0F2FE 0%, #60A5FA 40%, #2563EB 78%, #1E3A8A 100%)',
                                  }
                            : undefined
                        }
                        className={`relative rounded-full flex items-center justify-center transition-transform active:translate-y-[4px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/90 ${
                          isWinter
                            ? isCurrent
                              ? 'w-[74px] h-[74px] border-[3.5px] border-[#FEF2F2] shadow-[0_8px_0_#6B1010,0_0_28px_rgba(239,68,68,0.72),0_16px_28px_rgba(10,18,45,0.45),inset_0_-6px_12px_rgba(0,0,0,0.28)] text-white text-2xl font-black'
                              : isDone
                                ? 'w-[66px] h-[66px] border-[3px] border-[#FDE047] shadow-[0_7px_0_#0A361C,0_12px_22px_rgba(10,18,45,0.34),inset_0_-5px_10px_rgba(0,0,0,0.24)] text-white'
                                : 'w-[66px] h-[66px] border-[3px] border-[#E0F2FE]/90 shadow-[0_7px_0_#172554,0_10px_20px_rgba(10,18,45,0.3),inset_0_-5px_10px_rgba(0,0,0,0.22)] text-white'
                            : isCurrent
                              ? 'w-[72px] h-[72px] bg-gradient-to-b from-[#FDBA74] via-[#F97316] to-[#EA580C] border-[4px] border-[#FFFDF8] shadow-[0_8px_0_#9A3412,0_14px_24px_rgba(0,0,0,0.28)] text-white text-2xl font-black'
                              : isDone
                                ? 'w-16 h-16 bg-gradient-to-b from-[#4ADE80] via-[#22C55E] to-[#16A34A] border-[3.5px] border-[#F0FDF4] shadow-[0_7px_0_#166534,0_10px_18px_rgba(0,0,0,0.2)] text-white'
                                : 'w-16 h-16 bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B] border-[3.5px] border-[#F1F5F9] shadow-[0_7px_0_#475569,0_8px_14px_rgba(0,0,0,0.16)] text-white'
                        }`}
                      >
                        {/* Glossy specular glass reflection */}
                        <span
                          aria-hidden="true"
                          className="absolute top-[7px] left-[22%] w-[44%] h-[23%] rounded-full bg-white/50 -rotate-12 blur-[0.4px] pointer-events-none"
                        />
                        {isWinter && !isDone && !isCurrent && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-white/55 pointer-events-none"
                          />
                        )}
                        {isDone ? (
                          <Check className="w-7 h-7 stroke-[3.2] relative z-10" aria-hidden="true" />
                        ) : isCurrent ? (
                          <span className="tabular-nums relative z-10 drop-shadow-xs">{cmd.id}</span>
                        ) : (
                          <Lock className="w-6 h-6 relative z-10 drop-shadow-xs" aria-hidden="true" />
                        )}

                        {isCelebrating && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center animate-lock-break pointer-events-none"
                          >
                            <Lock className="w-7 h-7 text-white drop-shadow-md" />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Quick-Jump Button back to current dog level */}
      {activeTab === 'map' && showJumpButton && !previewCommand && !badgeModalMilestone && (
        <button
          type="button"
          onClick={jumpToCurrent}
          className={`fixed right-4 z-30 min-h-[48px] inline-flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-full text-white text-xs font-bold shadow-lg transition-all cursor-pointer active:scale-95 ${
            isWinter
              ? 'bottom-[88px] bg-[#0F1B3D]/90 backdrop-blur-lg border border-white/25 hover:bg-[#0F1B3D]'
              : 'bottom-20 bg-[#181A1D]/92 hover:bg-[#181A1D]'
          }`}
        >
          {dogPhoto ? (
            <img
              src={dogPhoto}
              alt=""
              className="w-6 h-6 rounded-full object-cover border border-white/80"
            />
          ) : (
            <Navigation className="w-4 h-4 ml-1" aria-hidden="true" />
          )}
          <span>{dogName ? `Find ${dogName}` : `Level ${currentCommandId}`}</span>
        </button>
      )}

      {/* Friendly toast for locked levels / locked gifts */}
      {lockedMessage && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-2xl bg-[#181A1D] text-white text-sm font-semibold shadow-lg whitespace-nowrap max-w-[92vw] text-center"
        >
          {lockedMessage}
        </div>
      )}

      {/* Bottom Card when tapping current or done level */}
      {previewCommand && (() => {
        const p = getCommandProgress(appState, previewCommand.id);
        const dayPlan = previewCommand.days[Math.max(0, Math.min(9, p.currentDay - 1))];
        const { passes } = getLastTenPasses(p.recentTries);
        return (
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={previewCommand.name}
            onClick={() => setPreviewCommand(null)}
          >
            <div
              className="w-full max-w-md bg-white rounded-3xl p-5 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#EA580C] tabular-nums">
                    Day {p.currentDay} of 10 · 15 min (3 x 5 min)
                  </p>
                  <h2 className="text-2xl font-extrabold text-[#181A1D]">
                    {previewCommand.id}. {previewCommand.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCommand(null)}
                  aria-label="Close"
                  className="w-12 h-12 -mr-2 -mt-2 flex items-center justify-center rounded-full text-[#555C66] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm text-[#4B5563] leading-relaxed">
                {p.easierPracticeActive ? previewCommand.easierPracticeFallback : dayPlan.summary}
              </p>

              {p.currentDay >= 4 && !p.unlockedNext && (
                <p className="text-xs font-semibold text-[#0F5C52] tabular-nums">
                  {passes} of 8 passes in your last 10 tries to unlock the next level.
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  const targetId = previewCommand.id;
                  setPreviewCommand(null);
                  onSelectCommand(targetId);
                }}
                className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white text-base font-extrabold shadow-[0_5px_0_#C2410C] flex items-center justify-center gap-2 cursor-pointer active:translate-y-[2px] transition-transform"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {p.unlockedNext ? 'Practice lesson' : 'Start lesson'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Gift Box Badge Unlocked Modal */}
      {badgeModalMilestone && (() => {
        const zone = activeZones.find((z) => z.badgeMilestone === badgeModalMilestone)!;
        return (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={zone.badgeTitle}
          >
            <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 text-center space-y-4 shadow-2xl overflow-hidden">
              <ConfettiBurst />
              <div className="flex justify-center relative z-10">
                <BadgeEmblem milestone={badgeModalMilestone} earned />
              </div>
              <div className="space-y-1 relative z-10">
                <p className="text-xs font-bold text-[#EA580C] uppercase tracking-wide">
                  Zone badge unlocked
                </p>
                <h2 className="text-2xl font-extrabold text-[#181A1D]">
                  {zone.badgeTitle}
                </h2>
                <p className="text-sm text-[#555C66]">{zone.badgeDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setBadgeModalMilestone(null)}
                className="relative z-10 w-full min-h-[50px] px-5 py-3 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-sm font-bold cursor-pointer"
              >
                Awesome!
              </button>
            </div>
          </div>
        );
      })()}

      {/* Bottom 4-Tab Thumb Navigation Menu (floating frosted midnight-glass dock in winter!) */}
      {activeTab === 'map' && isWinter ? (
        <nav aria-label="App navigation" className="fixed bottom-3 left-0 right-0 z-30 px-3 pointer-events-none">
          <div className="pointer-events-auto max-w-[420px] mx-auto grid grid-cols-4 h-16 rounded-full bg-[#0F1B3D]/86 backdrop-blur-xl border border-white/20 shadow-[0_12px_32px_rgba(10,18,45,0.48)] px-2">
            {(
              [
                { id: 'map', label: 'Map', icon: MapIcon },
                { id: 'today', label: 'Today', icon: CalendarCheck },
                { id: 'progress', label: 'Progress', icon: TrendingUp },
                { id: 'profile', label: 'Profile', icon: User },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer rounded-full my-1 ${
                    active
                      ? 'bg-white/14 text-[#FDE047] shadow-inner'
                      : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px] font-bold leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      ) : (
        <nav
          aria-label="App navigation"
          className="fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF9]/96 backdrop-blur-md border-t border-[#DCE3DC] shadow-[0_-2px_12px_rgba(24,26,29,0.06)]"
        >
          <div className="max-w-xl mx-auto grid grid-cols-4 h-16">
            {(
              [
                { id: 'map', label: 'Map', icon: MapIcon },
                { id: 'today', label: 'Today', icon: CalendarCheck },
                { id: 'progress', label: 'Progress', icon: TrendingUp },
                { id: 'profile', label: 'Profile', icon: User },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                    active ? 'text-[#EA580C]' : 'text-[#64748B] hover:text-[#181A1D]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px] font-bold leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
