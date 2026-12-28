import type { AppState, CommandProgress, EvaluationResult } from '../types';

const STORAGE_KEY = 'ai-pet-trainer-app-state-v1';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getEffectiveStreak(state: AppState): number {
  const count = state.streakCount ?? 0;
  if (count <= 0 || !state.lastActiveDate) return 0;
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();
  if (state.lastActiveDate === today || state.lastActiveDate === yesterday) {
    return count;
  }
  return 0;
}

export function applyDailyActivity(state: AppState): Pick<AppState, 'streakCount' | 'lastActiveDate'> {
  const today = getTodayIsoDate();
  if (state.lastActiveDate === today) {
    return { streakCount: Math.max(1, state.streakCount ?? 1), lastActiveDate: today };
  }
  const yesterday = getYesterdayIsoDate();
  const nextStreak = state.lastActiveDate === yesterday ? (state.streakCount ?? 0) + 1 : 1;
  return { streakCount: nextStreak, lastActiveDate: today };
}

export function createInitialProgress(commandId: number): CommandProgress {
  return {
    commandId,
    currentDay: 1,
    sessionsDoneByDay: {},
    recentTries: [],
    unlockedNext: false,
    easierPracticeActive: false,
  };
}

export function createEmptyAppState(): AppState {
  return {
    quizCompleted: false,
    quizAnswers: null,
    dogName: '',
    dogPhoto: null,
    videoConsentGiven: false,
    progressByCommand: {
      1: createInitialProgress(1),
    },
    streakCount: 0,
    lastActiveDate: null,
    openedGiftBoxes: [],
    lastCelebratedUnlockId: 1,
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (typeof parsed !== 'object' || parsed === null) return createEmptyAppState();
    const safePhoto =
      typeof parsed.dogPhoto === 'string' && parsed.dogPhoto.startsWith('data:image/')
        ? parsed.dogPhoto
        : null;
    const opened = Array.isArray(parsed.openedGiftBoxes)
      ? parsed.openedGiftBoxes.filter((n): n is number => [5, 10, 15, 20].includes(Number(n)))
      : [];
    return {
      quizCompleted: Boolean(parsed.quizCompleted && parsed.quizAnswers),
      quizAnswers: parsed.quizAnswers ?? null,
      dogName: typeof parsed.dogName === 'string' ? parsed.dogName.slice(0, 32) : '',
      dogPhoto: safePhoto,
      videoConsentGiven: Boolean(parsed.videoConsentGiven),
      progressByCommand:
        parsed.progressByCommand && typeof parsed.progressByCommand === 'object'
          ? parsed.progressByCommand
          : { 1: createInitialProgress(1) },
      streakCount:
        typeof parsed.streakCount === 'number' && parsed.streakCount >= 0
          ? Math.floor(parsed.streakCount)
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      openedGiftBoxes: opened,
      lastCelebratedUnlockId:
        typeof parsed.lastCelebratedUnlockId === 'number' && parsed.lastCelebratedUnlockId >= 1
          ? parsed.lastCelebratedUnlockId
          : 1,
    };
  } catch {
    return createEmptyAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function clearAppState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getCommandProgress(state: AppState, commandId: number): CommandProgress {
  return state.progressByCommand[commandId] ?? createInitialProgress(commandId);
}

export function isCommandUnlocked(state: AppState, commandId: number): boolean {
  if (commandId === 1) return true;
  const prev = state.progressByCommand[commandId - 1];
  return Boolean(prev?.unlockedNext);
}

export function getLastTenPasses(tries: EvaluationResult[]): { passes: number; total: number } {
  const windowTries = tries.slice(-10);
  const passes = windowTries.filter((r) => r === 'pass').length;
  return { passes, total: windowTries.length };
}

export function getTotalStars(state: AppState): number {
  let completed = 0;
  for (let i = 1; i <= 20; i++) {
    if (state.progressByCommand[i]?.unlockedNext) completed++;
  }
  return completed * 3;
}
