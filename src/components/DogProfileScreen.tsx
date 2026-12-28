import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, ChevronLeft, Trash2 } from 'lucide-react';
import { processDogPhotoFile } from '../utils/image';

interface DogProfileScreenProps {
  initialName?: string;
  initialPhoto?: string | null;
  onBack: () => void;
  onComplete: (profile: { dogName: string; dogPhoto: string | null }) => void;
}

export function DogProfileScreen({
  initialName = '',
  initialPhoto = null,
  onBack,
  onComplete,
}: DogProfileScreenProps) {
  const [dogName, setDogName] = useState(initialName);
  const [dogPhoto, setDogPhoto] = useState<string | null>(initialPhoto);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorText(null);
    setIsProcessing(true);
    try {
      const dataUrl = await processDogPhotoFile(file);
      setDogPhoto(dataUrl);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not use that photo.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedName = dogName.trim().slice(0, 32);
    if (!cleanedName) {
      setErrorText("Please enter your dog's name.");
      return;
    }
    onComplete({ dogName: cleanedName, dogPhoto });
  }

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      <header className="w-full max-w-lg mx-auto px-5 pt-5 pb-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to quiz"
          className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-[#181A1D] hover:bg-black/5 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <span className="inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#181A1D]">
          <img
            src="/assets/aistudio/Main_38c1e5f5.png"
            alt="PawPath logo"
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          PawPath
        </span>
        <span className="w-10" />
      </header>

      <div className="w-full max-w-lg mx-auto px-5">
        <div className="h-1.5 w-full bg-[#E1E6E4] rounded-full overflow-hidden">
          <div className="h-full bg-[#0F5C52] rounded-full w-full" />
        </div>
      </div>

      <main className="flex-1 w-full max-w-lg mx-auto px-5 py-8 flex flex-col justify-center">
        <form onSubmit={handleSubmit} className="space-y-7">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1D] leading-tight">
              Meet your dog
            </h1>
            <p className="text-sm text-[#555C66]">
              Add a photo and name so your dog appears right on the park map.
            </p>
          </div>

          {/* Circular Photo Picker */}
          <div className="flex flex-col items-center gap-3">
            <label
              htmlFor="dog-photo-input"
              className="relative w-32 h-32 rounded-full border-4 border-white bg-[#E8F1EF] shadow-md overflow-hidden flex items-center justify-center cursor-pointer hover:brightness-95 transition-all"
            >
              {dogPhoto ? (
                <img
                  src={dogPhoto}
                  alt={dogName ? `${dogName}'s photo` : 'Your dog photo'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-[#0F5C52]">
                  <Camera className="w-8 h-8" aria-hidden="true" />
                  <span className="text-xs font-semibold">Add photo</span>
                </div>
              )}
              <input
                ref={fileInputRef}
                id="dog-photo-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-3">
              <label
                htmlFor="dog-photo-input"
                className="text-xs font-semibold text-[#0F5C52] hover:text-[#0B473F] cursor-pointer"
              >
                {isProcessing ? 'Loading photo...' : dogPhoto ? 'Change photo' : 'Upload or take photo'}
              </label>
              {dogPhoto && (
                <button
                  type="button"
                  onClick={() => setDogPhoto(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Dog Name Input */}
          <div className="space-y-2">
            <label htmlFor="dog-name-input" className="block text-sm font-medium text-[#181A1D]">
              Dog&apos;s name
            </label>
            <input
              id="dog-name-input"
              type="text"
              maxLength={32}
              value={dogName}
              onChange={(e) => {
                setDogName(e.target.value);
                if (errorText) setErrorText(null);
              }}
              placeholder="e.g. Buddy"
              autoComplete="off"
              className="w-full min-h-[54px] px-4 py-3 rounded-2xl bg-white border border-[#DCE1DF] text-base text-[#181A1D] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F5C52]"
            />
          </div>

          {errorText && (
            <p role="alert" className="text-xs text-[#DC2626] text-center">
              {errorText}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] disabled:opacity-60 text-white text-base font-medium transition-colors cursor-pointer active:scale-[0.99]"
            >
              Continue
            </button>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  dogName: dogName.trim().slice(0, 32),
                  dogPhoto,
                })
              }
              className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#555C66] hover:text-[#181A1D] transition-colors cursor-pointer"
            >
              Skip for now
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
