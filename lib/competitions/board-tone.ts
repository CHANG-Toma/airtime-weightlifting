type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
  __airtimeBoardAudio?: AudioContext;
};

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

/** Prépare le contexte audio dès le chargement de la page. */
export function warmBoardAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  void ensureRunning(ctx);
}

/** Klaxon 30 s (final call). */
export function playBoardWarningTone() {
  const ctx = getAudioContext();
  if (!ctx) return;
  void ensureRunning(ctx).then(() => {
    const now = ctx.currentTime;
    beep(ctx, now, 0.18, 880);
    beep(ctx, now + 0.28, 0.22, 660);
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
