import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import type { AnalyzeCommandResponse, CommandDraft, CommandProgress } from '../types';
import { getLastTenPasses } from '../utils/storage';

interface ResultScreenProps {
  command: CommandDraft;
  nextCommand: CommandDraft | null;
  progress: CommandProgress;
  response: AnalyzeCommandResponse;
  justUnlockedNext: boolean;
  onTryAgain: () => void;
  onNextDay: () => void;
  onOpenNextCommand: () => void;
  onBackToRoadmap: () => void;
}

export function ResultScreen({
  command,
  nextCommand,
  progress,
  response,
  justUnlockedNext,
  onTryAgain,
  onNextDay,
  onOpenNextCommand,
  onBackToRoadmap,
}: ResultScreenProps) {
  const isSafety = response.safety.triggered;
  const result = response.evaluation.result;
  const { passes } = getLastTenPasses(progress.recentTries);

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      <header className="w-full max-w-lg mx-auto px-5 pt-6 pb-2 flex items-center justify-center">
        <span className="font-display text-base font-semibold tracking-tight text-[#181A1D]">
          {command.name}
        </span>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-5 py-8 flex flex-col justify-center">
        <div className="bg-white border border-[#E3E7E5] rounded-3xl p-7 sm:p-8 text-center space-y-6">
          {isSafety ? (
            <>
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center">
                  <ShieldAlert className="w-8 h-8 text-[#DC2626]" aria-hidden="true" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold text-[#991B1B]">
                  Lesson paused for safety
                </h1>
                {response.safety.reason && (
                  <p className="text-sm text-[#7F1D1D] leading-relaxed">
                    {response.safety.reason}
                  </p>
                )}
                <p className="text-sm text-[#555C66] leading-relaxed">
                  {response.safety.notice}
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#181A1D] hover:bg-[#2E3236] text-white text-base font-medium transition-colors cursor-pointer"
              >
                Back to roadmap
              </button>
            </>
          ) : result === 'pass' ? (
            <>
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-[#DCFCE7] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-[#16A34A]" aria-hidden="true" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                  Correct
                </p>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#181A1D]">
                  {response.evaluation.praise}
                </h1>
                {justUnlockedNext && nextCommand ? (
                  <p className="text-sm font-medium text-[#0F5C52]">
                    You hit 8 passes in your last 10 tries — {nextCommand.name} is now unlocked.
                  </p>
                ) : progress.currentDay >= 4 ? (
                  <p className="text-sm text-[#555C66] tabular-nums">
                    {passes} of 8 passes in your last 10 tries
                    {nextCommand ? ` to unlock ${nextCommand.name}` : ''}.
                  </p>
                ) : (
                  <p className="text-sm text-[#555C66]">
                    Nice work on Day {progress.currentDay} of 10.
                  </p>
                )}
              </div>
              <div className="space-y-2.5 pt-1">
                {justUnlockedNext && nextCommand ? (
                  <button
                    type="button"
                    onClick={onOpenNextCommand}
                    className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer"
                  >
                    Start {nextCommand.name}
                  </button>
                ) : progress.currentDay < 4 ? (
                  <button
                    type="button"
                    onClick={onNextDay}
                    className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer"
                  >
                    Go to Day {progress.currentDay + 1}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onTryAgain}
                    className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer"
                  >
                    Practice again
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBackToRoadmap}
                  className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#EEF1F0] hover:bg-[#E2E6E4] text-[#181A1D] text-sm font-medium transition-colors cursor-pointer"
                >
                  Back to roadmap
                </button>
              </div>
            </>
          ) : result === 'fail' ? (
            <>
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center">
                  <XCircle className="w-9 h-9 text-[#DC2626]" aria-hidden="true" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
                  Wrong
                </p>
                <h1 className="text-2xl font-semibold text-[#181A1D]">
                  {response.evaluation.correction}
                </h1>
                <p className="text-sm text-[#555C66]">
                  {response.evaluation.praise}
                </p>
              </div>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={onTryAgain}
                  className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={onBackToRoadmap}
                  className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#EEF1F0] hover:bg-[#E2E6E4] text-[#181A1D] text-sm font-medium transition-colors cursor-pointer"
                >
                  Back to roadmap
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-[#FEF3C7] flex items-center justify-center">
                  <RotateCcw className="w-8 h-8 text-[#B45309]" aria-hidden="true" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold text-[#181A1D]">
                  Please record again.
                </h1>
                <p className="text-sm text-[#555C66] leading-relaxed">
                  {response.evaluation.correction}
                </p>
              </div>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={onTryAgain}
                  className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer"
                >
                  Record again
                </button>
                <button
                  type="button"
                  onClick={onBackToRoadmap}
                  className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#EEF1F0] hover:bg-[#E2E6E4] text-[#181A1D] text-sm font-medium transition-colors cursor-pointer"
                >
                  Back to roadmap
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
