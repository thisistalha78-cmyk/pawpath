export type EvaluationResult = 'pass' | 'fail' | 'unclear';

export interface LessonEvaluation {
  result: EvaluationResult;
  praise: string;
  correction: string;
}

export interface SafetyAssessment {
  triggered: boolean;
  reason: string;
  notice: string;
}

export interface AnalyzeCommandResponse {
  evaluation: LessonEvaluation;
  safety: SafetyAssessment;
}

export type DogAge = '2-4 months' | '4-6 months' | '6-12 months' | '1 year+';
export type DogGender = 'Male' | 'Female';
export type TimeTogether = 'Under 1 month' | '1-6 months' | '6+ months';
export type DogSize = 'Small' | 'Medium' | 'Large';
export type PastTraining = 'None' | 'Some' | 'A lot';
export type MainGoal = 'Biting' | 'Potty' | 'Leash pulling' | 'Barking' | 'Basics';

export interface QuizAnswers {
  age: DogAge;
  gender: DogGender;
  timeWithYou: TimeTogether;
  size: DogSize;
  pastTraining: PastTraining;
  mainGoal: MainGoal;
}

export interface CommandProgress {
  commandId: number;
  currentDay: number; // 1 to 10 (continues at 10 in easier practice mode until unlocked)
  sessionsDoneByDay: Record<number, number[]>; // day -> list of completed session indexes [0,1,2]
  recentTries: EvaluationResult[]; // Rolling history of tries on Day 4+ (we evaluate last 10)
  unlockedNext: boolean; // True once >= 8 passes in last 10 tries after Day 4
  easierPracticeActive: boolean; // True if Day 10 reached without 8/10 passes
}

export interface AppState {
  quizCompleted: boolean;
  quizAnswers: QuizAnswers | null;
  dogName?: string;
  dogPhoto?: string | null;
  videoConsentGiven: boolean;
  progressByCommand: Record<number, CommandProgress>;
  streakCount?: number;
  lastActiveDate?: string | null;
  openedGiftBoxes?: number[];
  lastCelebratedUnlockId?: number;
}

export interface DailyPlan {
  day: number;
  phase: 'Step 1' | 'Step 2' | 'Step 3' | 'Full Command' | 'Practice';
  title: string;
  sessions: string;
  summary: string;
  tip: string;
}

export interface CommandDraft {
  id: number;
  slug: string;
  name: string;
  tier: 'Free' | 'Paid';
  category: 'Attention & Recall' | 'Core Positions' | 'Impulse Control' | 'Leash & Manners' | 'Calm & Tricks';
  reviewStatus: 'Pending trainer review';
  goal: string;
  prerequisites: string;
  equipment: string;
  passCriteria: string;
  commonMistake: string;
  easierPracticeFallback: string;
  safetyNote?: string;
  days: DailyPlan[];
}
