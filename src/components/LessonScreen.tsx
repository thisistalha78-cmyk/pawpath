import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Square,
  Upload,
  X,
} from 'lucide-react';
import type { AnalyzeCommandResponse, CommandDraft, CommandProgress } from '../types';
import { apiUrl } from '../config/api';
import { getLastTenPasses } from '../utils/storage';

const MAX_VIDEO_BYTES = 18 * 1024 * 1024;
const ALLOWED_MIMES = ['video/mp4', 'video/webm', 'video/quicktime'];
const LESSON_IMG_SIT = '/src/assets/images/sit_framing_guide_1798346369072.jpg';
const LESSON_IMG_GENERAL = '/src/assets/images/sit_camera_angle_1798346368321.jpg';

function resolveVideoMimeType(file: File): string {
  const reported = file.type.split(';')[0].trim().toLowerCase();
  if (ALLOWED_MIMES.includes(reported)) return reported;
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.mp4') || lowerName.endsWith('.m4v')) return 'video/mp4';
  if (lowerName.endsWith('.webm')) return 'video/webm';
  if (lowerName.endsWith('.mov')) return 'video/quicktime';
  return reported;
}

function pickSupportedRecorderMime(): string {
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

interface LessonScreenProps {
  command: CommandDraft;
  nextCommandName: string | null;
  progress: CommandProgress;
  consentGiven: boolean;
  onBack: () => void;
  onGrantConsent: () => void;
  onToggleSession: (sessionIndex: number) => void;
  onSelectDay: (day: number) => void;
  onResult: (response: AnalyzeCommandResponse) => void;
}

export function LessonScreen({
  command,
  nextCommandName,
  progress,
  consentGiven,
  onBack,
  onGrantConsent,
  onToggleSession,
  onSelectDay,
  onResult,
}: LessonScreenProps) {
  const [showConsentSheet, setShowConsentSheet] = useState(false);
  const [showCaptureSheet, setShowCaptureSheet] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkPhase, setCheckPhase] = useState<'idle' | 'waking' | 'checking'>('idle');
  const [timedOut, setTimedOut] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Camera recording state
  const [cameraOn, setCameraOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraCaptureInputRef = useRef<HTMLInputElement | null>(null);

  const dayIndex = Math.max(0, Math.min(9, progress.currentDay - 1));
  const dayPlan = command.days[dayIndex];
  const completedSessions = progress.sessionsDoneByDay[progress.currentDay] ?? [];
  const { passes, total } = getLastTenPasses(progress.recentTries);
  const lastTen = progress.recentTries.slice(-10);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCamera();
    };
  }, [previewUrl]);

  function stopCamera() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCameraOn(false);
    setIsRecording(false);
  }

  function closeCaptureSheet() {
    if (isChecking) return;
    stopCamera();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    setErrorText(null);
    setTimedOut(false);
    setCameraError(null);
    setShowCaptureSheet(false);
  }

  function handleRecordButtonClick() {
    if (!consentGiven) {
      setShowConsentSheet(true);
    } else {
      setErrorText(null);
      setCameraError(null);
      setShowCaptureSheet(true);
    }
  }

  function handleAcceptConsent() {
    onGrantConsent();
    setShowConsentSheet(false);
    setShowCaptureSheet(true);
  }

  function attachFile(file: File) {
    setErrorText(null);
    const resolvedMime = resolveVideoMimeType(file);
    if (!ALLOWED_MIMES.includes(resolvedMime)) {
      setErrorText('Please choose an MP4, WebM, or MOV video.');
      return;
    }
    if (file.size === 0) {
      setErrorText('That video file appears empty.');
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setErrorText('That video is too large. Please keep clips around 15–30 seconds.');
      return;
    }
    const normalizedFile =
      file.type.split(';')[0].trim().toLowerCase() === resolvedMime
        ? file
        : new File([file], file.name || `${command.slug}-${Date.now()}.mp4`, {
            type: resolvedMime,
          });
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(normalizedFile);
    setPreviewUrl(URL.createObjectURL(normalizedFile));
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) attachFile(file);
    e.target.value = '';
  }

  async function startCamera() {
    setCameraError(null);
    setErrorText(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera recording is not supported here. Please choose a video instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      window.setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          liveVideoRef.current.play().catch(() => {});
        }
      }, 30);
    } catch {
      setCameraError('Camera access was blocked. Allow camera permission or choose a video clip.');
    }
  }

  function startRecording() {
    if (!streamRef.current) return;
    setCameraError(null);
    chunksRef.current = [];
    const mime = pickSupportedRecorderMime();
    try {
      const recorder = mime
        ? new MediaRecorder(streamRef.current, { mimeType: mime, videoBitsPerSecond: 1_400_000 })
        : new MediaRecorder(streamRef.current);

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const type = (recorder.mimeType || 'video/webm').split(';')[0].trim();
        const ext = type.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunksRef.current, { type });
        const recorded = new File([blob], `${command.slug}-${Date.now()}.${ext}`, { type });
        stopCamera();
        attachFile(recorded);
      };

      recorderRef.current = recorder;
      recorder.start(500);
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          const next = prev + 1;
          if (next >= 30 && recorderRef.current?.state === 'recording') {
            recorderRef.current.stop();
          }
          return next;
        });
      }, 1000);
    } catch {
      setCameraError('Could not start recording. Please choose a video file instead.');
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
  }

  async function waitForServerReady(maxWaitMs = 90_000): Promise<void> {
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      const remaining = deadline - Date.now();
      const attemptTimeout = Math.min(10_000, remaining);
      if (attemptTimeout <= 0) break;

      const controller = new AbortController();
      const attemptTimer = window.setTimeout(() => controller.abort(), attemptTimeout);
      try {
        const res = await fetch(apiUrl('/api/health'), {
          method: 'GET',
          signal: controller.signal,
          cache: 'no-store',
        });
        if (res.ok) return;
      } catch {
        // Retry until the 90s deadline expires
      } finally {
        window.clearTimeout(attemptTimer);
      }

      const sleepMs = Math.min(2_000, Math.max(0, deadline - Date.now()));
      if (sleepMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, sleepMs));
      }
    }

    throw Object.assign(
      new Error('Coach took too long to wake up. Please tap Retry to try again.'),
      { isTimeout: true }
    );
  }

  async function submitVideoForCheck() {
    if (!selectedFile) return;
    setIsChecking(true);
    setCheckPhase('waking');
    setTimedOut(false);
    setErrorText(null);

    let uploadTimeoutId: number | null = null;

    try {
      // Step 1: Wait for /api/health to succeed (up to 90s, retrying on failure)
      await waitForServerReady(90_000);

      // Step 2: Upload video with a separate 120s client timeout
      setCheckPhase('checking');
      const controller = new AbortController();
      uploadTimeoutId = window.setTimeout(() => controller.abort(), 120_000);

      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('consent', 'true');
      formData.append('commandId', String(command.id));
      formData.append('day', String(progress.currentDay));

      const res = await fetch(apiUrl('/api/analyze-command'), {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const payload = (await res.json().catch(() => ({}))) as AnalyzeCommandResponse & {
        error?: string;
      };

      if (!res.ok) {
        throw new Error(payload.error || 'Could not check this video. Please try again.');
      }

      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setSelectedFile(null);
      setShowCaptureSheet(false);
      onResult(payload);
    } catch (err) {
      const flaggedTimeout =
        (err instanceof DOMException && err.name === 'AbortError') ||
        Boolean((err as { isTimeout?: boolean } | null)?.isTimeout);

      if (flaggedTimeout) {
        setTimedOut(true);
        setErrorText(
          err instanceof DOMException
            ? 'Checking your video took too long (over 120 seconds). Please tap Retry to try again.'
            : err instanceof Error
              ? err.message
              : 'The request timed out. Please tap Retry to try again.'
        );
      } else if (err instanceof TypeError) {
        setErrorText('Could not reach the PawPath server. Check your internet connection and try again.');
      } else {
        setErrorText(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      if (uploadTimeoutId !== null) window.clearTimeout(uploadTimeoutId);
      setCheckPhase('idle');
      setIsChecking(false);
    }
  }

  const stageDescription =
    progress.currentDay <= 3
      ? `Step ${progress.currentDay} of 3`
      : progress.currentDay === 4
        ? 'Full command'
        : progress.easierPracticeActive
          ? 'Easier practice'
          : 'Practice';

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      {/* Compact sticky top bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to roadmap"
            className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-[#181A1D] hover:bg-[#F3F4F6] transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="font-display text-base font-semibold text-[#181A1D] truncate">
            {command.name}
          </span>
          <span className="text-xs font-medium text-[#555C66] tabular-nums whitespace-nowrap shrink-0">
            Day {progress.currentDay}/10
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-5 pt-6 pb-28 space-y-6">
        {/* Heading + daily structure */}
        <section className="space-y-1">
          <p className="text-xs font-medium text-[#0F5C52]">
            Day {progress.currentDay} of 10 · 3 x 5 minutes · {stageDescription}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D]">
            {dayPlan.title}
          </h1>
        </section>

        {/* Visual demo card */}
        <div className="rounded-2xl overflow-hidden bg-[#E5E7EB] aspect-video">
          <img
            src={command.slug === 'sit' ? LESSON_IMG_SIT : LESSON_IMG_GENERAL}
            alt={`Reward-based ${command.name} training demonstration`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Core Instruction */}
        <section className="bg-white border border-[#E3E7E5] rounded-2xl p-5 space-y-3">
          <p className="text-base sm:text-[17px] leading-relaxed text-[#181A1D] font-medium">
            {progress.easierPracticeActive ? command.easierPracticeFallback : dayPlan.summary}
          </p>
          <p className="text-xs text-[#555C66] leading-relaxed">
            {progress.easierPracticeActive
              ? 'Take it slow and keep rewarding small wins until you hit 8 passes in 10 tries.'
              : dayPlan.tip}
          </p>
        </section>

        {/* Today's 3 x 5 minute sessions */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#555C66]">
            <span className="font-medium text-[#181A1D]">Today&apos;s practice</span>
            <span className="tabular-nums">{completedSessions.length} of 3 done</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((idx) => {
              const done = completedSessions.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onToggleSession(idx)}
                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                      : 'bg-white border-[#DDE2E0] text-[#181A1D] hover:border-[#0F5C52]'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />}
                  <span>5 min</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Unlock progress strip (visible from Day 4 onward) */}
        {progress.currentDay >= 4 && (
          <section className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#181A1D]">
                {nextCommandName ? `Unlock ${nextCommandName}` : 'Mastery progress'}
              </span>
              <span className="text-[#555C66] tabular-nums">
                {passes}/8 passes (last {Math.max(total, 10)})
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }).map((_, idx) => {
                const outcome = lastTen[idx];
                return (
                  <div
                    key={idx}
                    aria-label={
                      outcome === 'pass'
                        ? 'Pass'
                        : outcome === 'fail'
                          ? 'Not yet'
                          : outcome === 'unclear'
                            ? 'Unclear'
                            : 'Empty'
                    }
                    className={`h-7 rounded-md flex items-center justify-center border ${
                      outcome === 'pass'
                        ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#16A34A]'
                        : outcome === 'fail'
                          ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#DC2626]'
                          : outcome === 'unclear'
                            ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#B45309]'
                            : 'bg-white border-[#E5E7EB]'
                    }`}
                  >
                    {outcome === 'pass' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : outcome === 'fail' ? (
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Day navigation control */}
        <section className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
          <button
            type="button"
            disabled={progress.currentDay <= 1}
            onClick={() => onSelectDay(progress.currentDay - 1)}
            className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#555C66] hover:text-[#181A1D] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Day {Math.max(1, progress.currentDay - 1)}
          </button>
          <span className="text-xs text-[#6B7280] tabular-nums">
            Day {progress.currentDay} of 10
          </span>
          <button
            type="button"
            disabled={progress.currentDay >= 10}
            onClick={() => onSelectDay(progress.currentDay + 1)}
            className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#0F5C52] hover:text-[#0B473F] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
          >
            Next day
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>

        {/* Small safety note inside the lesson */}
        <p className="text-[11px] leading-relaxed text-[#6B7280] text-center px-2">
          Reward-based training only. If your dog has bitten someone or acts aggressively, stop and see a professional trainer or vet.
        </p>
      </main>

      {/* Fixed Bottom Primary Action */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-[#F5F7F6] via-[#F5F7F6] to-transparent pt-4 pb-5 px-5">
        <div className="max-w-lg mx-auto">
          <button
            type="button"
            onClick={handleRecordButtonClick}
            className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-base font-medium flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer active:scale-[0.99]"
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            Record video
          </button>
        </div>
      </div>

      {/* First-Time Video Upload Consent Sheet */}
      {showConsentSheet && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Video upload consent"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-semibold text-[#181A1D]">
              Before you upload a video
            </h2>
            <p className="text-sm text-[#555C66] leading-relaxed">
              Your short 15–30 second clip is sent once to check your dog&apos;s form and give reward-based feedback.
            </p>
            <p className="text-sm text-[#555C66] leading-relaxed">
              We do <span className="font-medium text-[#181A1D]">not</span> store your videos on our server. Processing runs privately through our video analysis provider and is not saved to your history.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConsentSheet(false)}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#EEF1F0] text-[#181A1D] text-sm font-medium hover:bg-[#E2E6E4] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAcceptConsent}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0F5C52] text-white text-sm font-medium hover:bg-[#0B473F] transition-colors cursor-pointer"
              >
                I agree, continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record or Choose Video Sheet */}
      {showCaptureSheet && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Record or upload video"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#181A1D]">
                Record {command.name}
              </h2>
              <button
                type="button"
                onClick={closeCaptureSheet}
                disabled={isChecking}
                aria-label="Close"
                className="w-9 h-9 -mr-1 flex items-center justify-center rounded-full text-[#555C66] hover:bg-[#F3F4F6] disabled:opacity-40 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {previewUrl && selectedFile ? (
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden bg-[#111315] aspect-video">
                  <video
                    src={previewUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
                {isChecking && checkPhase !== 'idle' && (
                  <p className="text-xs text-[#0F5C52] font-medium text-center leading-relaxed">
                    {checkPhase === 'waking'
                      ? 'Coach is waking up...'
                      : 'Checking your video...'}
                  </p>
                )}
                {errorText && (
                  <p className="text-xs text-[#DC2626] leading-relaxed">{errorText}</p>
                )}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isChecking}
                    onClick={() => {
                      if (previewUrl) URL.revokeObjectURL(previewUrl);
                      setPreviewUrl(null);
                      setSelectedFile(null);
                      setTimedOut(false);
                      setErrorText(null);
                    }}
                    className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#EEF1F0] text-[#181A1D] text-sm font-medium hover:bg-[#E2E6E4] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    Retake
                  </button>
                  <button
                    type="button"
                    disabled={isChecking}
                    onClick={submitVideoForCheck}
                    className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0F5C52] text-white text-sm font-medium hover:bg-[#0B473F] disabled:opacity-70 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isChecking ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        {checkPhase === 'waking' ? 'Waking up...' : 'Checking...'}
                      </>
                    ) : timedOut ? (
                      'Retry'
                    ) : (
                      'Check video'
                    )}
                  </button>
                </div>
              </div>
            ) : cameraOn ? (
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden bg-[#111315] aspect-video">
                  <video
                    ref={liveVideoRef}
                    muted
                    playsInline
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                  {isRecording && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-mono tabular-nums">
                      {recordSeconds}s / 30s
                    </div>
                  )}
                </div>
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    Start recording (15–30s)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#181A1D] hover:bg-[#2E3236] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Stop ({recordSeconds}s)
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#555C66] leading-relaxed">
                  Film from the side in bright light so your dog&apos;s whole body is easy to see. Aim for 15–30 seconds.
                </p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-[#0F5C52] hover:bg-[#0B473F] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  Use camera
                </button>
                <label className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-[#E8F1EF] hover:bg-[#DCE9E6] text-[#0F5C52] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  Record with phone camera
                  <input
                    ref={cameraCaptureInputRef}
                    type="file"
                    accept="video/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <label className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-[#EEF1F0] hover:bg-[#E2E6E4] text-[#181A1D] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  Choose a video
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {cameraError && (
                  <p className="text-xs text-[#DC2626] leading-relaxed">{cameraError}</p>
                )}
                {errorText && (
                  <p className="text-xs text-[#DC2626] leading-relaxed">{errorText}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
