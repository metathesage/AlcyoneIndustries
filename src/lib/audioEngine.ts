let audioCtx: AudioContext | null = null;
let previewTimer: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Synthesizes a subtle, glassy harmonic chord when morphing between marks.
 */
export function playMorphChime(toMark: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = toMark ? [329.63, 493.88, 659.25] : [261.63, 392.0, 587.33];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.045);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
    gain.gain.exponentialRampToValueAtTime(0.032 / (idx + 1), now + idx * 0.045 + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.045);
    osc.stop(now + idx * 0.045 + 0.95);
  });
}

/**
 * Synthesizes a soft resonant pulse when the user triggers a shockwave ripple.
 */
export function playPulseTone(normalizedX: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pentatonic = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  const idx = Math.min(
    pentatonic.length - 1,
    Math.max(0, Math.floor(normalizedX * pentatonic.length))
  );
  const freq = pentatonic[idx];

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.006, now + 0.45);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.038, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.6);
}

/**
 * Stops any active atmospheric synth preview loop.
 */
export function stopTrackPreview(): void {
  if (previewTimer !== null) {
    window.clearInterval(previewTimer);
    previewTimer = null;
  }
}

/**
 * Plays a restrained, atmospheric sub-bass & glass-arpeggio synth preview
 * tuned uniquely to each Trey Michaels single's BPM and root pitch.
 */
export function startTrackPreview(rootHz: number, bpm: number, seed: number): void {
  stopTrackPreview();
  const ctx = getAudioContext();
  if (!ctx) return;

  const intervals = [1, 1.1892, 1.4983, 1.7818, 2.0, 2.3784];
  const stepMs = Math.max(180, Math.round((60000 / bpm) * 0.5));
  let step = 0;

  const triggerStep = () => {
    const now = ctx.currentTime;
    // Deep future-garage sub pulse on beats 0 and 5
    if (step % 8 === 0 || step % 8 === 5) {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(rootHz * 0.25, now);
      sub.frequency.exponentialRampToValueAtTime(rootHz * 0.22, now + 0.36);
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.45);
    }

    // Glassy harmonic bell chime
    if (step % 2 === 0 || (step + seed) % 5 === 0) {
      const ratio = intervals[(step + seed) % intervals.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(rootHz * ratio, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    step += 1;
  };

  triggerStep();
  previewTimer = window.setInterval(triggerStep, stepMs);
}
