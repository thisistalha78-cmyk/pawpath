import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, Check, Flame, Play, Star, Trash2 } from 'lucide-react';
import { COMMAND_DRAFTS } from '../../data/commands';
import {
  getCommandProgress,
  getEffectiveStreak,
  getLastTenPasses,
  getTotalStars,
} from '../../utils/storage';
import { processDogPhotoFile } from '../../utils/image';
import { BadgeEmblem, ZONES } from './ZoneScenery';
import type { AppState } from '../../types';

interface TodayViewProps {
  appState: AppState;
  currentCommandId: number;
  onStartLesson: (commandId: number) => void;
  onToggleSession: (commandId: number, sessionIndex: number) => void;
}

export function TodayView({
  appState,
  currentCommandId,
  onStartLesson,
  onToggleSession,
}: TodayViewProps) {
  const command = COMMAND_DRAFTS.find((c) => c.id === currentCommandId) ?? COMMAND_DRAFTS[0];
  const progress = getCommandProgress(appState, command.id);
  const dayPlan = command.days[Math.max(0, Math.min(9, progress.currentDay - 1))];
  const completedSessions = progress.sessionsDoneByDay[progress.currentDay] ?? [];
  const { passes } = getLastTenPasses(progress.recentTries);
  const streak = getEffectiveStreak(appState);

  return (
    <div className="max-w-lg mx-auto px-5 pt-20 pb-28 space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5C52]">
          Today&apos;s lesson · {streak} day streak
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#181A1D]">
          {command.id}. {command.name}
        </h1>
        <p className="text-sm text-[#555C66] tabular-nums">
          Day {progress.currentDay} of 10 · 15 min total (3 x 5 min)
        </p>
      </div>

      <div className="bg-white border border-[#E1E7E2] rounded-3xl p-5 shadow-[0_4px_0_rgba(15,92,82,0.06)] space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-[#181A1D]">{dayPlan.title}</h2>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {progress.easierPracticeActive ? command.easierPracticeFallback : dayPlan.summary}
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-[#EEF2EF]">
          <div className="flex items-center justify-between text-xs text-[#555C66]">
            <span className="font-semibold text-[#181A1D]">Daily 5-minute sessions</span>
            <span className="tabular-nums">{completedSessions.length} of 3 done</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((idx) => {
              const done = completedSessions.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onToggleSession(command.id, idx)}
                  className={`min-h-[48px] px-3 py-2.5 rounded-2xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:translate-y-[2px] ${
                    done
                      ? 'bg-[#DCFCE7] border-[#16A34A] text-[#166534] shadow-[0_3px_0_#15803D]'
                      : 'bg-white border-[#D6DDD8] text-[#181A1D] shadow-[0_3px_0_#CBD5CE]'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />}
                  5 min
                </button>
              );
            })}
          </div>
        </div>

        {progress.currentDay >= 4 && (
          <p className="text-xs font-medium text-[#555C66] tabular-nums pt-1">
            Progress toward next level: <strong className="text-[#181A1D]">{passes} / 8 passes</strong> in last 10 tries.
          </p>
        )}

        <button
          type="button"
          onClick={() => onStartLesson(command.id)}
          className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white text-base font-bold shadow-[0_5px_0_#C2410C] flex items-center justify-center gap-2 cursor-pointer active:translate-y-[2px] transition-transform"
        >
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          Start lesson
        </button>
      </div>
    </div>
  );
}

interface ProgressViewProps {
  appState: AppState;
}

export function ProgressView({ appState }: ProgressViewProps) {
  const streak = getEffectiveStreak(appState);
  const stars = getTotalStars(appState);
  const completedCount = COMMAND_DRAFTS.filter(
    (c) => appState.progressByCommand[c.id]?.unlockedNext
  ).length;
  const openedGifts = appState.openedGiftBoxes ?? [];
  const pct = Math.round((completedCount / 20) * 100);

  return (
    <div className="max-w-lg mx-auto px-5 pt-20 pb-28 space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-[#181A1D]">Progress</h1>
        <p className="text-sm text-[#555C66]">
          Real progress saved on this device.
        </p>
      </div>

      {/* Real KPI tiles (streak & stars start at 0) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-[#E1E7E2] rounded-2xl p-4 text-center space-y-1 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
          <div className="flex justify-center">
            <Flame className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-[#181A1D] tabular-nums">{streak}</div>
          <div className="text-[11px] font-medium text-[#555C66]">Day streak</div>
        </div>
        <div className="bg-white border border-[#E1E7E2] rounded-2xl p-4 text-center space-y-1 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
          <div className="flex justify-center">
            <Star className="w-5 h-5 text-[#EAB308] fill-[#FACC15]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-[#181A1D] tabular-nums">{stars}</div>
          <div className="text-[11px] font-medium text-[#555C66]">Gold stars</div>
        </div>
        <div className="bg-white border border-[#E1E7E2] rounded-2xl p-4 text-center space-y-1 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
          <div className="flex justify-center">
            <Check className="w-5 h-5 text-[#16A34A] stroke-[3]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-[#181A1D] tabular-nums">{completedCount}/20</div>
          <div className="text-[11px] font-medium text-[#555C66]">Completed</div>
        </div>
      </div>

      {/* Overall bar */}
      <div className="bg-white border border-[#E1E7E2] rounded-2xl p-4 space-y-2 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between text-xs font-semibold text-[#181A1D]">
          <span>Roadmap progress</span>
          <span className="tabular-nums text-[#0F5C52]">{pct}%</span>
        </div>
        <div className="h-3 rounded-full bg-[#E5ECE6] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Earned Zone Badges */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#181A1D]">Zone badges</h2>
        <div className="grid grid-cols-2 gap-3">
          {ZONES.map((z) => {
            const earned = openedGifts.includes(z.badgeMilestone);
            return (
              <div
                key={z.id}
                className="bg-white border border-[#E1E7E2] rounded-2xl p-4 flex flex-col items-center text-center gap-2 shadow-[0_3px_0_rgba(0,0,0,0.05)]"
              >
                <BadgeEmblem milestone={z.badgeMilestone} earned={earned} />
                <div className="space-y-0.5">
                  <div className={`text-sm font-bold ${earned ? 'text-[#181A1D]' : 'text-[#6B7280]'}`}>
                    {z.badgeTitle}
                  </div>
                  <div className="text-[11px] text-[#6B7280]">
                    {earned ? 'Earned!' : `Open gift after #${z.badgeMilestone}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ProfileViewProps {
  appState: AppState;
  onUpdateDogProfile: (profile: { dogName: string; dogPhoto: string | null }) => void;
  onResetAll: () => void;
}

export function ProfileView({
  appState,
  onUpdateDogProfile,
  onResetAll,
}: ProfileViewProps) {
  const [draftName, setDraftName] = useState(appState.dogName || '');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const photo = appState.dogPhoto ?? null;

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorText(null);
    setLoading(true);
    try {
      const dataUrl = await processDogPhotoFile(file);
      onUpdateDogProfile({ dogName: draftName.trim().slice(0, 32), dogPhoto: dataUrl });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not use that photo.');
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="max-w-lg mx-auto px-5 pt-20 pb-28 space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-[#181A1D]">Profile</h1>
        <p className="text-sm text-[#555C66]">Manage your dog&apos;s photo, name, and saved data.</p>
      </div>

      <div className="bg-white border border-[#E1E7E2] rounded-3xl p-5 space-y-4 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center gap-4">
          <label
            htmlFor="profile-dog-photo"
            className="w-20 h-20 rounded-full border-4 border-white ring-2 ring-[#F97316] bg-[#E8F1EF] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
          >
            {photo ? (
              <img src={photo} alt="Your dog" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-7 h-7 text-[#0F5C52]" aria-hidden="true" />
            )}
            <input
              ref={fileRef}
              id="profile-dog-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </label>
          <div className="flex-1 min-w-0 space-y-1.5">
            <label htmlFor="profile-dog-name" className="block text-xs font-bold text-[#181A1D]">
              Dog&apos;s name
            </label>
            <input
              id="profile-dog-name"
              type="text"
              maxLength={32}
              value={draftName}
              onChange={(e) => {
                const v = e.target.value;
                setDraftName(v);
                onUpdateDogProfile({ dogName: v.trim().slice(0, 32), dogPhoto: photo });
              }}
              placeholder="e.g. Buddy"
              className="w-full min-h-[48px] px-3.5 py-2 text-base rounded-2xl bg-[#F8FAF8] border border-[#DCE3DD] text-[#181A1D] focus:outline-none focus:border-[#0F5C52]"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label
            htmlFor="profile-dog-photo"
            className="text-xs font-bold text-[#0F5C52] cursor-pointer min-h-[36px] inline-flex items-center"
          >
            {loading ? 'Loading photo...' : photo ? 'Change photo' : 'Upload dog photo'}
          </label>
          {photo && (
            <button
              type="button"
              onClick={() => onUpdateDogProfile({ dogName: draftName.trim().slice(0, 32), dogPhoto: null })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B7280] hover:text-[#DC2626] cursor-pointer min-h-[36px]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
        {errorText && <p className="text-xs text-[#DC2626]">{errorText}</p>}

        {appState.quizAnswers && (
          <div className="pt-3 border-t border-[#EEF2EF] text-xs text-[#555C66] space-y-1">
            <p className="font-semibold text-[#181A1D]">Quiz summary</p>
            <p>
              {appState.quizAnswers.age} · {appState.quizAnswers.gender} · {appState.quizAnswers.size} · With you: {appState.quizAnswers.timeWithYou}
            </p>
            <p>
              Past training: {appState.quizAnswers.pastTraining} · Goal: {appState.quizAnswers.mainGoal}
            </p>
          </div>
        )}
      </div>

      <div className="bg-white border border-[#E1E7E2] rounded-3xl p-5 space-y-3 shadow-[0_3px_0_rgba(0,0,0,0.05)]">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#181A1D]">Reset progress &amp; retake quiz</h2>
          <p className="text-xs text-[#555C66] leading-relaxed">
            Clears your quiz answers, dog photo, badges, streak, and lesson progress on this device.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FEE2E2] text-[#991B1B] text-sm font-bold hover:bg-[#FECACA] transition-colors cursor-pointer"
          >
            Reset all data
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#EEF1F0] text-[#181A1D] text-sm font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetAll();
              }}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#DC2626] text-white text-sm font-bold cursor-pointer"
            >
              Confirm reset
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2.5 pt-2 pb-1 text-center">
        <img
          src="/assets/aistudio/Main_38c1e5f5.png"
          alt="PawPath logo"
          className="w-7 h-7 rounded-full object-cover shadow-xs"
        />
        <span className="font-display text-sm font-bold tracking-tight text-[#181A1D]">
          PawPath
        </span>
      </div>
    </div>
  );
}
