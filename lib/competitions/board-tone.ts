type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
  __airtimeBoardAudio?: AudioContext;
};

const WARNING_SOUND_URL = "/sounds/competition-warning.mp3";
let warningBuffer: AudioBuffer | null = null;
let warningBufferPromise: Promise<AudioBuffer | null> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as AudioWindow;
  const AudioCtx = window.AudioContext || w.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!w.__airtimeBoardAudio || w.__airtimeBoardAudio.state === "closed") {
    w.__airtimeBoardAudio = new AudioCtx();
  }
  return w.__airtimeBoardAudio;
}

async function ensureRunning(ctx: AudioContext) {
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      /* navigateur peut encore bloquer sans geste */
    }
  }
}

function beep(
  ctx: AudioContext,
  start: number,
  duration: number,
  frequency: number,
  peak = 0.22,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function loadWarningSound(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (warningBuffer) return Promise.resolve(warningBuffer);
  if (warningBufferPromise) return warningBufferPromise;
  warningBufferPromise = fetch(WARNING_SOUND_URL)
    .then((res) => res.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .then((decoded) => {
      warningBuffer = decoded;
      return decoded;
    })
    .catch(() => null);
  return warningBufferPromise;
}

function playWarningBuffer(ctx: AudioContext, buffer: AudioBuffer) {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = 0.9;
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

/** Bip de secours si le son reel n'est pas encore charge. */
function playFallbackWarning(ctx: AudioContext) {
  const now = ctx.currentTime;
  beep(ctx, now, 0.18, 880);
  beep(ctx, now + 0.28, 0.22, 660);
}

/** Prepare le contexte audio et precharge le son d'alerte des le chargement. */
export function warmBoardAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  void ensureRunning(ctx);
  void loadWarningSound(ctx);
}

/** Signal 30 s restantes : son reel de competition. */
export function playBoardWarningTone() {
  const ctx = getAudioContext();
  if (!ctx) return;
  void ensureRunning(ctx).then(() => {
    if (warningBuffer) {
      playWarningBuffer(ctx, warningBuffer);
      return;
    }
    void loadWarningSound(ctx).then((buffer) => {
      if (buffer) {
        playWarningBuffer(ctx, buffer);
      } else {
        playFallbackWarning(ctx);
      }
    });
  });
}

/** Signal fin de chrono. */
export function playBoardEndTone() {
  const ctx = getAudioContext();
  if (!ctx) return;
  void ensureRunning(ctx).then(() => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 420;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  });
}
