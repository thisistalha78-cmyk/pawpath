import { CheckCircle2 } from 'lucide-react';
import type { QuizAnswers } from '../types';

const READY_IMAGE = '/src/assets/images/sit_framing_guide_1798346369072.jpg';

interface ReadyScreenProps {
  answers: QuizAnswers;
  dogName?: string;
  dogPhoto?: string | null;
  onStart: () => void;
}

export function ReadyScreen({ answers, dogName, dogPhoto, onStart }: ReadyScreenProps) {
  const cleanName = dogName?.trim();
  const possessive = cleanName
    ? cleanName.endsWith('s')
      ? `${cleanName}'`
      : `${cleanName}'s`
    : "your dog's";

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      <header className="w-full max-w-lg mx-auto px-5 pt-6 pb-2 flex items-center justify-center">
        <span className="inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#181A1D]">
          <img
            src="/assets/aistudio/Main_38c1e5f5.png"
            alt="PawPath logo"
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          PawPath
        </span>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-5 py-8 flex flex-col justify-center">
        <div className="bg-white border border-[#E3E7E5] rounded-3xl p-6 sm:p-8 space-y-6 text-center">
          <div className="relative rounded-2xl overflow-hidden bg-[#EEF0F2] aspect-video">
            <img
              src={READY_IMAGE}
              alt="Happy dog sitting attentively while owner offers a gentle treat reward"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex justify-center -mt-12 relative z-10">
            {dogPhoto ? (
              <div className="w-20 h-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-[#E8F1EF]">
                <img
                  src={dogPhoto}
                  alt={cleanName ? `${cleanName}'s photo` : 'Your dog'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] border-4 border-white shadow-xs flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#16A34A]" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D] leading-snug">
              Congratulations! {possessive} training roadmap is ready.
            </h1>
            <p className="text-sm text-[#555C66]">
              {answers.age} · {answers.size} · Main goal: {answers.mainGoal}
            </p>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium transition-colors cursor-pointer active:scale-[0.99]"
          >
            Open my roadmap
          </button>
        </div>
      </main>
    </div>
  );
}
