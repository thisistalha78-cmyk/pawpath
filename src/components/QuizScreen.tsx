import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import type {
  DogAge,
  DogGender,
  DogSize,
  MainGoal,
  PastTraining,
  QuizAnswers,
  TimeTogether,
} from '../types';

interface QuizQuestion<K extends keyof QuizAnswers> {
  key: K;
  prompt: string;
  options: Array<{ value: QuizAnswers[K]; label: string }>;
}

const QUESTIONS: Array<
  | QuizQuestion<'age'>
  | QuizQuestion<'gender'>
  | QuizQuestion<'timeWithYou'>
  | QuizQuestion<'size'>
  | QuizQuestion<'pastTraining'>
  | QuizQuestion<'mainGoal'>
> = [
  {
    key: 'age',
    prompt: 'How old is your dog?',
    options: [
      { value: '2-4 months' as DogAge, label: '2–4 months' },
      { value: '4-6 months' as DogAge, label: '4–6 months' },
      { value: '6-12 months' as DogAge, label: '6–12 months' },
      { value: '1 year+' as DogAge, label: '1 year+' },
    ],
  },
  {
    key: 'gender',
    prompt: "What is your dog's gender?",
    options: [
      { value: 'Male' as DogGender, label: 'Male' },
      { value: 'Female' as DogGender, label: 'Female' },
    ],
  },
  {
    key: 'timeWithYou',
    prompt: 'How long has your dog been with you?',
    options: [
      { value: 'Under 1 month' as TimeTogether, label: 'Under 1 month' },
      { value: '1-6 months' as TimeTogether, label: '1–6 months' },
      { value: '6+ months' as TimeTogether, label: '6+ months' },
    ],
  },
  {
    key: 'size',
    prompt: 'What size is your dog?',
    options: [
      { value: 'Small' as DogSize, label: 'Small' },
      { value: 'Medium' as DogSize, label: 'Medium' },
      { value: 'Large' as DogSize, label: 'Large' },
    ],
  },
  {
    key: 'pastTraining',
    prompt: 'How much past training does your dog have?',
    options: [
      { value: 'None' as PastTraining, label: 'None' },
      { value: 'Some' as PastTraining, label: 'Some' },
      { value: 'A lot' as PastTraining, label: 'A lot' },
    ],
  },
  {
    key: 'mainGoal',
    prompt: 'What is your main goal?',
    options: [
      { value: 'Biting' as MainGoal, label: 'Biting' },
      { value: 'Potty' as MainGoal, label: 'Potty' },
      { value: 'Leash pulling' as MainGoal, label: 'Leash pulling' },
      { value: 'Barking' as MainGoal, label: 'Barking' },
      { value: 'Basics' as MainGoal, label: 'Basics' },
    ],
  },
];

interface QuizScreenProps {
  onComplete: (answers: QuizAnswers) => void;
}

export function QuizScreen({ onComplete }: QuizScreenProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [selectedFlash, setSelectedFlash] = useState<string | null>(null);

  const current = QUESTIONS[step];
  const progressPercent = ((step + 1) / QUESTIONS.length) * 100;

  function handleSelect(value: string) {
    if (selectedFlash !== null) return;
    setSelectedFlash(value);
    const updated = { ...answers, [current.key]: value };
    setAnswers(updated);

    window.setTimeout(() => {
      setSelectedFlash(null);
      if (step < QUESTIONS.length - 1) {
        setStep(step + 1);
      } else {
        onComplete(updated as QuizAnswers);
      }
    }, 170);
  }

  function handleBack() {
    if (step > 0 && selectedFlash === null) {
      setStep(step - 1);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      {/* Compact top navigation bar */}
      <header className="w-full max-w-lg mx-auto px-5 pt-5 pb-3 flex items-center justify-between gap-4">
        <div className="w-10">
          {step > 0 && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Previous question"
              className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-[#181A1D] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <span className="inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#181A1D]">
          <img
            src="/assets/aistudio/Main_38c1e5f5.png"
            alt="PawPath logo"
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          PawPath
        </span>
        <span className="text-xs font-medium text-[#555C66] tabular-nums w-10 text-right">
          {step + 1}/{QUESTIONS.length}
        </span>
      </header>

      {/* Progress line */}
      <div className="w-full max-w-lg mx-auto px-5">
        <div className="h-1.5 w-full bg-[#E1E6E4] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F5C52] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Centered single question + tap options */}
      <main className="flex-1 w-full max-w-lg mx-auto px-5 py-10 flex flex-col justify-center">
        <div className="space-y-8">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1D] leading-tight">
            {current.prompt}
          </h1>

          <div className="space-y-3">
            {current.options.map((opt) => {
              const isChosen =
                selectedFlash === opt.value || answers[current.key] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full min-h-[58px] px-5 py-4 rounded-2xl text-left text-base font-medium transition-all duration-150 border cursor-pointer active:scale-[0.99] ${
                    isChosen
                      ? 'bg-[#0F5C52] text-white border-[#0F5C52]'
                      : 'bg-white text-[#181A1D] border-[#DCE1DF] hover:border-[#0F5C52]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
