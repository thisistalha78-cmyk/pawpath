import { useEffect, useState } from 'react';
import { QuizScreen } from './components/QuizScreen';
import { DogProfileScreen } from './components/DogProfileScreen';
import { ReadyScreen } from './components/ReadyScreen';
import { RoadmapScreen } from './components/RoadmapScreen';
import { LessonScreen } from './components/LessonScreen';
import { ResultScreen } from './components/ResultScreen';
import { COMMAND_DRAFTS } from './data/commands';
import {
  applyDailyActivity,
  clearAppState,
  createEmptyAppState,
  createInitialProgress,
  getCommandProgress,
  getLastTenPasses,
  loadAppState,
  saveAppState,
} from './utils/storage';
import type { AnalyzeCommandResponse, AppState, QuizAnswers } from './types';
import { apiUrl } from './config/api';

type Screen = 'quiz' | 'dogProfile' | 'ready' | 'roadmap' | 'lesson' | 'result';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [screen, setScreen] = useState<Screen>(() =>
    loadAppState().quizCompleted ? 'roadmap' : 'quiz'
  );
  const [activeCommandId, setActiveCommandId] = useState<number>(1);
  const [lastResponse, setLastResponse] = useState<AnalyzeCommandResponse | null>(null);
  const [justUnlockedNext, setJustUnlockedNext] = useState<boolean>(false);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  useEffect(() => {
    const pingHealth = () => {
      fetch(apiUrl('/api/health'), { method: 'GET' }).catch(() => {});
    };

    pingHealth();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pingHealth();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const activeCommand =
    COMMAND_DRAFTS.find((c) => c.id === activeCommandId) ?? COMMAND_DRAFTS[0];
  const nextCommand =
    COMMAND_DRAFTS.find((c) => c.id === activeCommand.id + 1) ?? null;
  const activeProgress = getCommandProgress(appState, activeCommand.id);

  function handleQuizComplete(answers: QuizAnswers) {
    setAppState((prev) => ({
      ...prev,
      quizAnswers: answers,
      progressByCommand: prev.progressByCommand[1]
        ? prev.progressByCommand
        : { ...prev.progressByCommand, 1: createInitialProgress(1) },
    }));
    setScreen('dogProfile');
  }

  function handleDogProfileComplete(profile: { dogName: string; dogPhoto: string | null }) {
    setAppState((prev) => ({
      ...prev,
      quizCompleted: true,
      dogName: profile.dogName,
      dogPhoto: profile.dogPhoto,
      progressByCommand: prev.progressByCommand[1]
        ? prev.progressByCommand
        : { ...prev.progressByCommand, 1: createInitialProgress(1) },
    }));
    setScreen('ready');
  }

  function handleUpdateDogProfile(profile: { dogName: string; dogPhoto: string | null }) {
    setAppState((prev) => ({
      ...prev,
      dogName: profile.dogName,
      dogPhoto: profile.dogPhoto,
    }));
  }

  function handleSelectCommand(commandId: number) {
    setActiveCommandId(commandId);
    setJustUnlockedNext(false);
    setScreen('lesson');
  }

  function handleGrantConsent() {
    setAppState((prev) => ({ ...prev, videoConsentGiven: true }));
  }

  function handleToggleSessionForCommand(commandId: number, sessionIndex: number) {
    setAppState((prev) => {
      const current = getCommandProgress(prev, commandId);
      const existing = current.sessionsDoneByDay[current.currentDay] ?? [];
      const adding = !existing.includes(sessionIndex);
      const nextSessions = adding
        ? [...existing, sessionIndex].sort()
        : existing.filter((i) => i !== sessionIndex);

      const streakPatch = adding ? applyDailyActivity(prev) : {};

      return {
        ...prev,
        ...streakPatch,
        progressByCommand: {
          ...prev.progressByCommand,
          [commandId]: {
            ...current,
            sessionsDoneByDay: {
              ...current.sessionsDoneByDay,
              [current.currentDay]: nextSessions,
            },
          },
        },
      };
    });
  }

  function handleToggleSession(sessionIndex: number) {
    handleToggleSessionForCommand(activeCommand.id, sessionIndex);
  }

  function handleSelectDay(day: number) {
    const clamped = Math.max(1, Math.min(10, day));
    setAppState((prev) => {
      const current = getCommandProgress(prev, activeCommand.id);
      return {
        ...prev,
        progressByCommand: {
          ...prev.progressByCommand,
          [activeCommand.id]: {
            ...current,
            currentDay: clamped,
          },
        },
      };
    });
  }

  function handleOpenGiftBox(milestone: 5 | 10 | 15 | 20) {
    setAppState((prev) => {
      const opened = prev.openedGiftBoxes ?? [];
      if (opened.includes(milestone)) return prev;
      return {
        ...prev,
        openedGiftBoxes: [...opened, milestone],
      };
    });
  }

  function handleMarkUnlockCelebrated(commandId: number) {
    setAppState((prev) => ({
      ...prev,
      lastCelebratedUnlockId: Math.max(prev.lastCelebratedUnlockId ?? 1, commandId),
    }));
  }

  function handleVideoResult(response: AnalyzeCommandResponse) {
    let unlockedNow = false;

    if (!response.safety.triggered) {
      const current = getCommandProgress(appState, activeCommand.id);
      const shouldCountTry = current.currentDay >= 4;
      const nextTries = shouldCountTry
        ? [...current.recentTries, response.evaluation.result].slice(-20)
        : current.recentTries;

      const { passes, total } = getLastTenPasses(nextTries);
      const hitUnlockGoal = shouldCountTry && !current.unlockedNext && passes >= 8;
      unlockedNow = hitUnlockGoal;

      const easierPracticeActive =
        current.currentDay >= 10 &&
        !current.unlockedNext &&
        !hitUnlockGoal &&
        total >= 10;

      setAppState((prev) => {
        const latest = getCommandProgress(prev, activeCommand.id);
        const streakPatch = applyDailyActivity(prev);
        const nextProgressMap = {
          ...prev.progressByCommand,
          [activeCommand.id]: {
            ...latest,
            recentTries: nextTries,
            unlockedNext: latest.unlockedNext || hitUnlockGoal,
            easierPracticeActive: hitUnlockGoal
              ? false
              : easierPracticeActive || latest.easierPracticeActive,
          },
        };

        if (hitUnlockGoal && nextCommand && !nextProgressMap[nextCommand.id]) {
          nextProgressMap[nextCommand.id] = createInitialProgress(nextCommand.id);
        }

        return {
          ...prev,
          ...streakPatch,
          progressByCommand: nextProgressMap,
        };
      });
    }

    setJustUnlockedNext(unlockedNow);
    setLastResponse(response);
    setScreen('result');
  }

  function handleResetAll() {
    clearAppState();
    setAppState(createEmptyAppState());
    setActiveCommandId(1);
    setLastResponse(null);
    setJustUnlockedNext(false);
    setScreen('quiz');
  }

  if (screen === 'quiz') {
    return <QuizScreen onComplete={handleQuizComplete} />;
  }

  if (screen === 'dogProfile') {
    return (
      <DogProfileScreen
        initialName={appState.dogName}
        initialPhoto={appState.dogPhoto}
        onBack={() => setScreen('quiz')}
        onComplete={handleDogProfileComplete}
      />
    );
  }

  if (screen === 'ready' && appState.quizAnswers) {
    return (
      <ReadyScreen
        answers={appState.quizAnswers}
        dogName={appState.dogName}
        dogPhoto={appState.dogPhoto}
        onStart={() => setScreen('roadmap')}
      />
    );
  }

  if (screen === 'lesson') {
    return (
      <LessonScreen
        command={activeCommand}
        nextCommandName={nextCommand?.name ?? null}
        progress={activeProgress}
        consentGiven={appState.videoConsentGiven}
        onBack={() => setScreen('roadmap')}
        onGrantConsent={handleGrantConsent}
        onToggleSession={handleToggleSession}
        onSelectDay={handleSelectDay}
        onResult={handleVideoResult}
      />
    );
  }

  if (screen === 'result' && lastResponse) {
    return (
      <ResultScreen
        command={activeCommand}
        nextCommand={nextCommand}
        progress={activeProgress}
        response={lastResponse}
        justUnlockedNext={justUnlockedNext}
        onTryAgain={() => setScreen('lesson')}
        onNextDay={() => {
          handleSelectDay(activeProgress.currentDay + 1);
          setScreen('lesson');
        }}
        onOpenNextCommand={() => {
          if (nextCommand) {
            setActiveCommandId(nextCommand.id);
            setJustUnlockedNext(false);
            setScreen('lesson');
          } else {
            setScreen('roadmap');
          }
        }}
        onBackToRoadmap={() => setScreen('roadmap')}
      />
    );
  }

  return (
    <RoadmapScreen
      appState={appState}
      onSelectCommand={handleSelectCommand}
      onToggleSession={handleToggleSessionForCommand}
      onUpdateDogProfile={handleUpdateDogProfile}
      onOpenGiftBox={handleOpenGiftBox}
      onMarkUnlockCelebrated={handleMarkUnlockCelebrated}
      onResetAll={handleResetAll}
    />
  );
}
