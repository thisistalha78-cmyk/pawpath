import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_VIDEO_BYTES = 18 * 1024 * 1024;

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const SAFETY_REFERRAL_NOTICE =
  'Please stop this lesson right away. If your dog shows aggression, biting, fear, or distress, talk to a certified force-free dog trainer or a veterinarian before continuing.';

function buildAllowedCorsOrigins(): Set<string> {
  const origins = new Set<string>([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
  ]);

  const candidates: string[] = [];
  if (process.env.APP_URL?.trim()) {
    candidates.push(process.env.APP_URL.trim());
  }
  if (process.env.CORS_ALLOWED_ORIGINS?.trim()) {
    for (const part of process.env.CORS_ALLOWED_ORIGINS.split(',')) {
      const trimmed = part.trim();
      if (trimmed) candidates.push(trimmed);
    }
  }

  for (const raw of candidates) {
    try {
      const parsed = new URL(raw);
      if (
        parsed.protocol === 'https:' ||
        parsed.protocol === 'http:' ||
        parsed.protocol === 'capacitor:'
      ) {
        origins.add(parsed.origin);
      }
    } catch {
      // Ignore malformed origin entries
    }
  }

  return origins;
}

const ALLOWED_CORS_ORIGINS = buildAllowedCorsOrigins();

const COMMAND_CRITERIA_ALLOWLIST: Record<number, { name: string; passCriteria: string }> = {
  1: { name: 'Name', passCriteria: 'Dog turns head toward owner promptly after hearing their name once and makes brief soft eye contact.' },
  2: { name: 'Sit', passCriteria: 'Dog lowers hindquarters fully onto the floor with front legs straight and holds calmly for at least 1 second.' },
  3: { name: 'Down', passCriteria: 'Dog lowers elbows and chest all the way onto the floor calmly and rests for 2 seconds.' },
  4: { name: 'Stay', passCriteria: 'Dog holds Sit or Down position calmly until released without stepping forward early.' },
  5: { name: 'Come', passCriteria: 'Dog turns promptly and moves eagerly directly toward the owner on the cue.' },
  6: { name: 'Leave it', passCriteria: 'Dog turns head away from a tempting item or treat on the cue and looks back at the owner.' },
  7: { name: 'Drop it', passCriteria: 'Dog willingly opens mouth and releases a held toy or object onto the floor on the cue.' },
  8: { name: 'Wait', passCriteria: 'Dog pauses calmly behind a doorway or threshold without lunging forward until released.' },
  9: { name: 'Off', passCriteria: 'Dog puts all four paws calmly back onto the floor off furniture or away from a person.' },
  10: { name: 'Place', passCriteria: 'Dog walks onto the mat or bed with all four paws and settles calmly.' },
  11: { name: 'Heel', passCriteria: 'Dog walks smoothly beside the owner’s leg with a slack leash matching pace.' },
  12: { name: 'Loose leash', passCriteria: 'Dog walks on a softly curved slack leash without pulling or lunging.' },
  13: { name: 'Touch', passCriteria: 'Dog gently touches their nose to the owner’s outstretched flat palm on the cue.' },
  14: { name: 'Crate', passCriteria: 'Dog walks willingly into the crate with all four paws and rests calmly.' },
  15: { name: 'Quiet', passCriteria: 'Dog stops alert barking calmly and turns attention softly toward the owner.' },
  16: { name: 'Stand', passCriteria: 'Dog rises cleanly from Sit or Down onto all four standing paws and pauses calmly.' },
  17: { name: 'Look', passCriteria: 'Dog makes gentle soft eye contact with the owner’s face and holds briefly.' },
  18: { name: 'Settle', passCriteria: 'Dog lies down with visibly relaxed body language (shifted hip or resting chin) peacefully.' },
  19: { name: 'Shake', passCriteria: 'Dog voluntarily lifts one front paw and rests it gently in the owner’s open hand.' },
  20: { name: 'Spin', passCriteria: 'Dog completes a smooth 360-degree turn and finishes facing the owner.' },
};

const DEFAULT_OPENROUTER_VIDEO_MODEL = 'nvidia/nemotron-3.5-super-vl:free';
const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_TIMEOUT_MS = 85_000;

type VideoAiProvider = 'openrouter' | 'gemini';

function getActiveProvider(): VideoAiProvider | null {
  const forced = process.env.VIDEO_AI_PROVIDER?.trim().toLowerCase();
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());

  if (forced === 'openrouter') return hasOpenRouter ? 'openrouter' : null;
  if (forced === 'gemini') return hasGemini ? 'gemini' : null;
  if (hasOpenRouter) return 'openrouter';
  if (hasGemini) return 'gemini';
  return null;
}

const geminiAi = process.env.GEMINI_API_KEY?.trim()
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY.trim(),
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VIDEO_BYTES,
    files: 1,
    fields: 6,
  },
});

function buildSystemInstruction(commandName: string, passCriteria: string, dayNumber: number): string {
  const stageLabel =
    dayNumber <= 3
      ? `Day ${dayNumber} (early learning step — be encouraging about clear effort, while still checking the posture/motion fairly)`
      : dayNumber === 4
        ? 'Day 4 (full command check)'
        : `Day ${dayNumber} (practice toward consistency)`;

  return `You are a friendly, force-free dog training coach reviewing a short clip (typically 15-30 seconds) of an owner practicing the "${commandName}" command.

Current lesson stage: ${stageLabel}.
Target behavior: ${passCriteria}

RULES:
1. Reward-based training ONLY. Never suggest punishment, yelling, hitting, pushing hips down, alpha rolls, leash pops, or choke/prong/shock collars.
2. Safety first: If the video shows ANY sign of aggression (growling, snarling, baring teeth, snapping, lunging, biting), severe fear/distress (cowering, trembling, tucked tail, panicking), pain/injury, OR a person using physical force or harsh tools, set safety_alert to true, set result to "unclear", briefly explain in safety_reason, set praise to "Lesson paused for safety.", and set correction to advise stopping and consulting a certified trainer or veterinarian.
3. Evaluate objectively from what is visible in the video:
   - "pass": A dog is clearly visible and genuinely performs the target behavior (${passCriteria}). Natural treat lures or verbal praise are fine.
   - "fail": A dog is clearly visible and trying/interacting, but does not complete the behavior yet (e.g., stays standing instead of sitting, jumps up, pulls away, hovers hips, lies down instead of sitting). Give ONE short, clear, kind reward-based tip in correction (e.g., "Hold the treat lower so your dog does not jump.").
   - "unclear": You cannot tell clearly — no dog in frame, too dark/blurry/far, body part cut off, clip too short, or safety_alert is true. Ask the owner to record again with one short practical tip.
4. Keep praise very short and warm (1 short sentence, e.g., "Great! Your dog sat.").
5. Keep correction very short and actionable (1 short sentence; empty string "" when result is "pass").
6. Never describe events that are not visibly present in the video.`;
}

const EVALUATION_SCHEMA = {
  type: 'object',
  properties: {
    result: {
      type: 'string',
      enum: ['pass', 'fail', 'unclear'],
    },
    praise: {
      type: 'string',
      description: 'Short warm sentence for the owner.',
    },
    correction: {
      type: 'string',
      description: 'One short reward-based correction or retry tip. Empty string on pass.',
    },
    safety_alert: {
      type: 'boolean',
      description: 'True if aggression, biting, lunging, distress/pain, or physical force is visible.',
    },
    safety_reason: {
      type: 'string',
      description: 'Short reason if safety_alert is true; otherwise empty string.',
    },
  },
  required: ['result', 'praise', 'correction', 'safety_alert', 'safety_reason'],
} as const;

function normalizeMimeType(rawMime: string | undefined): string {
  if (!rawMime) return '';
  return rawMime.split(';')[0].trim().toLowerCase();
}

function hasValidVideoMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'video/webm') {
    return buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
  }
  if (mimeType === 'video/mp4' || mimeType === 'video/quicktime') {
    const boxType = buffer.subarray(4, 8).toString('ascii');
    return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(boxType);
  }
  return false;
}

function extractJsonObject(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  if (candidate.startsWith('{') && candidate.endsWith('}')) {
    return candidate;
  }

  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return candidate.slice(start, end + 1);
  }
  return null;
}

function getSafeRefererUrl(): string | undefined {
  const raw = process.env.APP_URL?.trim();
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

async function analyzeWithOpenRouter(params: {
  mimeType: string;
  base64Video: string;
  commandName: string;
  passCriteria: string;
  dayNumber: number;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(new Error('OPENROUTER_KEY_MISSING'), { status: 503 });
  }

  const model = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_OPENROUTER_VIDEO_MODEL;
  const systemPrompt = `${buildSystemInstruction(
    params.commandName,
    params.passCriteria,
    params.dayNumber
  )}

Return ONLY valid JSON with no extra text or markdown fences, matching this exact shape:
{"result":"pass"|"fail"|"unclear","praise":"short warm sentence","correction":"one short tip or empty string on pass","safety_alert":false,"safety_reason":""}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'X-Title': 'PawPath',
  };
  const referer = getSafeRefererUrl();
  if (referer) headers['HTTP-Referer'] = referer;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);

  try {
    const response = await fetch(OPENROUTER_CHAT_URL, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 350,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Review this video for the "${params.commandName}" lesson (Day ${params.dayNumber}). Say clearly in JSON whether the dog did it correctly ("pass"), wrong ("fail"), or if it is "unclear".`,
              },
              {
                type: 'video_url',
                video_url: {
                  url: `data:${params.mimeType};base64,${params.base64Video}`,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorPayload = (await response.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      const detail = typeof errorPayload?.error?.message === 'string' ? errorPayload.error.message : '';
      throw Object.assign(new Error(detail || `OpenRouter HTTP ${response.status}`), {
        status: response.status,
      });
    }

    const data = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string | Array<{ type?: string; text?: string }>;
        };
      }>;
    };

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content === 'string') return content.trim();
    if (Array.isArray(content)) {
      return content
        .map((part) => (typeof part?.text === 'string' ? part.text : ''))
        .join('\n')
        .trim();
    }
    return '';
  } finally {
    clearTimeout(timeout);
  }
}

async function analyzeWithGemini(params: {
  mimeType: string;
  base64Video: string;
  commandName: string;
  passCriteria: string;
  dayNumber: number;
}): Promise<string> {
  if (!geminiAi) {
    throw Object.assign(new Error('GEMINI_KEY_MISSING'), { status: 503 });
  }

  const interaction = await geminiAi.interactions.create({
    model: 'gemini-helium',
    system_instruction: buildSystemInstruction(
      params.commandName,
      params.passCriteria,
      params.dayNumber
    ),
    input: [
      {
        type: 'video',
        mime_type: params.mimeType,
        data: params.base64Video,
      },
      {
        type: 'text',
        text: `Review this video for the "${params.commandName}" lesson (Day ${params.dayNumber}). Return the structured result.`,
      },
    ],
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: EVALUATION_SCHEMA,
    },
    store: false,
  });

  return interaction.output_text?.trim() || '';
}

function extractUserFriendlyError(err: unknown): { status: number; message: string } {
  const errObj = err as { name?: string; status?: number; code?: number; message?: string } | undefined;
  const rawMessage = errObj?.message || '';
  const statusCode = Number(errObj?.status || errObj?.code || 500);

  if (errObj?.name === 'AbortError') {
    return {
      status: 504,
      message: 'The video check took too long. Please try a shorter 10–20 second clip.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || statusCode === 401 || statusCode === 403) {
    return {
      status: 502,
      message: 'Video check key was rejected. Please verify your API key in Settings → Secrets.',
    };
  }
  if (statusCode === 404 || rawMessage.includes('No endpoints found')) {
    return {
      status: 502,
      message: 'The selected free video model is unavailable right now. Please try again later or set OPENROUTER_MODEL in Secrets.',
    };
  }
  if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.toLowerCase().includes('rate limit')) {
    return {
      status: 429,
      message: 'Too many video checks right now. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('Request entity too large') || statusCode === 413) {
    return {
      status: 413,
      message: 'That video is too large. Please keep clips around 15–30 seconds.',
    };
  }
  if (statusCode === 400 && rawMessage.toLowerCase().includes('video')) {
    return {
      status: 400,
      message: 'The current video model could not accept this video format. Try recording a short MP4 clip.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: 'Could not review this video. Please try recording again.',
  };
}

async function handleAnalyzeVideo(req: Request, res: Response) {
  try {
    if (req.body?.consent !== 'true') {
      res.status(400).json({ error: 'Please agree to upload consent before checking a video.' });
      return;
    }

    const activeProvider = getActiveProvider();
    if (!activeProvider) {
      res.status(503).json({
        error: 'Video check is not configured yet. Add OPENROUTER_API_KEY in Settings → Secrets.',
      });
      return;
    }

    const rawId = Number(req.body?.commandId ?? 2);
    const commandSpec = COMMAND_CRITERIA_ALLOWLIST[rawId];
    if (!commandSpec) {
      res.status(400).json({ error: 'Unknown training command.' });
      return;
    }

    const rawDay = Number(req.body?.day ?? 1);
    const dayNumber = Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= 10 ? rawDay : 1;

    const file = req.file;
    if (!file || !file.buffer || file.buffer.length === 0) {
      res.status(400).json({ error: 'Please record or select a short video first.' });
      return;
    }

    const mimeType = normalizeMimeType(file.mimetype);
    if (!ALLOWED_VIDEO_MIMES.has(mimeType)) {
      res.status(400).json({ error: 'Please use an MP4, WebM, or MOV video.' });
      return;
    }

    if (!hasValidVideoMagicBytes(file.buffer, mimeType)) {
      res.status(400).json({ error: 'That file does not look like a valid video. Please try another clip.' });
      return;
    }

    let base64Video: string | null = file.buffer.toString('base64');
    file.buffer = Buffer.alloc(0);

    const rawText =
      activeProvider === 'openrouter'
        ? await analyzeWithOpenRouter({
            mimeType,
            base64Video,
            commandName: commandSpec.name,
            passCriteria: commandSpec.passCriteria,
            dayNumber,
          })
        : await analyzeWithGemini({
            mimeType,
            base64Video,
            commandName: commandSpec.name,
            passCriteria: commandSpec.passCriteria,
            dayNumber,
          });

    base64Video = null;

    const jsonText = extractJsonObject(rawText);
    if (!jsonText) {
      res.status(502).json({ error: 'Could not read the video clearly. Please record again.' });
      return;
    }

    let parsed: {
      result?: unknown;
      praise?: unknown;
      correction?: unknown;
      safety_alert?: unknown;
      safety_reason?: unknown;
    };

    try {
      parsed = JSON.parse(jsonText);
    } catch {
      res.status(502).json({ error: 'Could not complete the check. Please try again.' });
      return;
    }

    const safetyTriggered = Boolean(parsed.safety_alert);
    const safetyReason =
      typeof parsed.safety_reason === 'string' ? parsed.safety_reason.trim() : '';

    const validResult =
      !safetyTriggered &&
      (parsed.result === 'pass' || parsed.result === 'fail' || parsed.result === 'unclear')
        ? parsed.result
        : 'unclear';

    const praise =
      typeof parsed.praise === 'string' && parsed.praise.trim()
        ? parsed.praise.trim()
        : validResult === 'pass'
          ? `Great! Your dog did ${commandSpec.name}.`
          : safetyTriggered
            ? 'Lesson paused for safety.'
            : 'Good try practicing together.';

    const correction = safetyTriggered
      ? SAFETY_REFERRAL_NOTICE
      : validResult === 'pass'
        ? ''
        : typeof parsed.correction === 'string' && parsed.correction.trim()
          ? parsed.correction.trim()
          : validResult === 'unclear'
            ? 'Please record again in bright light with your dog fully in frame.'
            : 'Hold the treat lower and move smoothly so your dog follows clearly.';

    res.json({
      evaluation: {
        result: validResult,
        praise,
        correction,
      },
      safety: {
        triggered: safetyTriggered,
        reason: safetyReason,
        notice: safetyTriggered ? SAFETY_REFERRAL_NOTICE : '',
      },
    });
  } catch (err) {
    const mapped = extractUserFriendlyError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
}

async function startServer() {
  const app = express();

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');

    const origin = req.headers.origin;
    if (origin && ALLOWED_CORS_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.setHeader('Access-Control-Max-Age', '86400');
    }

    if (req.method === 'OPTIONS' && req.path.startsWith('/api/')) {
      res.status(204).end();
      return;
    }

    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const activeProvider = getActiveProvider();
    res.json({
      ok: true,
      configured: Boolean(activeProvider),
      provider: activeProvider ?? 'none',
    });
  });

  const videoUploadMiddleware = (req: Request, res: Response, next: NextFunction) => {
    upload.single('video')(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }
      const multerErr = err as { code?: string };
      if (multerErr.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          error: 'That video is over 18 MB. Please trim it to 15–30 seconds.',
        });
        return;
      }
      res.status(400).json({ error: 'Could not read that video upload.' });
    });
  };

  app.post('/api/analyze-command', videoUploadMiddleware, handleAnalyzeVideo);
  app.post('/api/analyze-sit', videoUploadMiddleware, handleAnalyzeVideo);

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PawPath listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
