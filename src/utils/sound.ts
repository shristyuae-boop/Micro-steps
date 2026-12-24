/**
 * Cozy 8-bit chiptune Web Audio API synthesizer for Project Evolve.
 * Uses warm lowpass-filtered square, triangle, sawtooth, and noise channels
 * so every SFX feels nostalgic, gentle, and tactile without harshness.
 */

let audioCtx: AudioContext | null = null;
let masterFilter: BiquadFilterNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let comboCount = 0;
let lastComboTime = 0;

function ensureAudio(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();

    // Warm cozy lowpass bus filter (softens raw 8-bit edges)
    masterFilter = audioCtx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.setValueAtTime(3400, audioCtx.currentTime);
    masterFilter.Q.setValueAtTime(0.6, audioCtx.currentTime);
    masterFilter.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, out: masterFilter || audioCtx.destination };
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Slightly stepped pseudo-NES noise
    data[i] = i % 2 === 0 ? Math.random() * 2 - 1 : data[i - 1] || 0;
  }
  noiseBuffer = buffer;
  return buffer;
}

interface ChipNoteOptions {
  freq: number;
  endFreq?: number;
  start?: number;
  duration?: number;
  wave?: OscillatorType;
  volume?: number;
  attack?: number;
  steppedSlide?: boolean;
}

/** Play a single retro 8-bit oscillator note with crisp ADSR-style envelope */
function playChipNote({
  freq,
  endFreq,
  start = 0,
  duration = 0.12,
  wave = 'square',
  volume = 0.05,
  attack = 0.008,
  steppedSlide = false,
}: ChipNoteOptions) {
  const audio = ensureAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const t0 = ctx.currentTime + start;
  const t1 = t0 + duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, t0);

  if (endFreq !== undefined) {
    if (steppedSlide) {
      // Classic 3-step retro pitch bend
      const mid1 = freq + (endFreq - freq) * 0.35;
      const mid2 = freq + (endFreq - freq) * 0.7;
      osc.frequency.setValueAtTime(mid1, t0 + duration * 0.33);
      osc.frequency.setValueAtTime(mid2, t0 + duration * 0.66);
      osc.frequency.setValueAtTime(endFreq, t0 + duration * 0.9);
    } else {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t1);
    }
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t1);

  osc.connect(gain);
  gain.connect(out);
  osc.start(t0);
  osc.stop(t1 + 0.02);
}

/** Play a soft 8-bit filtered noise burst (clicks, sparkles, chest rattle) */
function playNoiseTick(start = 0, duration = 0.04, volume = 0.035, centerFreq = 2200) {
  const audio = ensureAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const t0 = ctx.currentTime + start;
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, t0);
  filter.Q.setValueAtTime(1.4, t0);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  source.start(t0);
  source.stop(t0 + duration + 0.01);
}

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 14) {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported devices
  }
}

/** Cozy 8-bit menu button blip (soft square pop + tiny noise tap) */
export function playTap(enabled: boolean) {
  if (!enabled) return;
  playChipNote({
    freq: 520,
    endFreq: 380,
    duration: 0.055,
    wave: 'square',
    volume: 0.03,
    attack: 0.004,
  });
  playChipNote({
    freq: 260,
    duration: 0.04,
    wave: 'triangle',
    volume: 0.04,
    attack: 0.004,
  });
  playNoiseTick(0, 0.02, 0.016, 2600);
}

/** Cute retro equip/wardrobe pop when swapping hats, items, or backgrounds */
export function playEquip(enabled: boolean) {
  if (!enabled) return;
  playChipNote({ freq: 440, endFreq: 587.33, duration: 0.065, wave: 'square', volume: 0.032, steppedSlide: true });
  playChipNote({ freq: 659.25, start: 0.05, duration: 0.11, wave: 'triangle', volume: 0.055 });
  playChipNote({ freq: 880, start: 0.08, duration: 0.12, wave: 'square', volume: 0.022 });
}

/** Adorable chiptune chirp-purr when tapping/petting your companion */
export function playPetCreature(enabled: boolean) {
  if (!enabled) return;
  playChipNote({ freq: 587.33, endFreq: 783.99, start: 0, duration: 0.085, wave: 'triangle', volume: 0.065, steppedSlide: true });
  playChipNote({ freq: 783.99, endFreq: 1046.5, start: 0.075, duration: 0.11, wave: 'square', volume: 0.026, steppedSlide: true });
  playChipNote({ freq: 1174.66, start: 0.145, duration: 0.11, wave: 'triangle', volume: 0.04 });
}

/**
 * Cozy 8-bit coin/item completion chime.
 * Climbs smoothly in pitch when completing multiple quests in quick succession!
 */
export function playQuestComplete(enabled: boolean) {
  if (!enabled) return;
  const now = Date.now();
  if (now - lastComboTime < 9000) {
    comboCount = Math.min(comboCount + 1, 6);
  } else {
    comboCount = 0;
  }
  lastComboTime = now;
  const mult = Math.pow(2, comboCount / 12);

  // Classic cozy coin + sparkle lead
  playChipNote({ freq: 587.33 * mult, start: 0, duration: 0.08, wave: 'square', volume: 0.036 });
  playChipNote({ freq: 880 * mult, start: 0.065, duration: 0.18, wave: 'square', volume: 0.038 });
  // Warm triangle harmony underneath
  playChipNote({ freq: 440 * mult, start: 0, duration: 0.1, wave: 'triangle', volume: 0.055 });
  playChipNote({ freq: 659.25 * mult, start: 0.065, duration: 0.22, wave: 'triangle', volume: 0.06 });
  // Crisp tiny sparkle shimmer
  playChipNote({ freq: 1318.51 * mult, start: 0.125, duration: 0.16, wave: 'sine', volume: 0.032 });
  playNoiseTick(0.06, 0.03, 0.015, 3600);
}

/** Gentle descending retro pluck when undoing a task */
export function playQuestUndo(enabled: boolean) {
  if (!enabled) return;
  comboCount = 0;
  playChipNote({
    freq: 440,
    endFreq: 293.66,
    duration: 0.11,
    wave: 'triangle',
    volume: 0.055,
    steppedSlide: true,
  });
  playChipNote({
    freq: 220,
    start: 0.02,
    duration: 0.08,
    wave: 'square',
    volume: 0.018,
  });
}

/** Cheerful 8-bit arpeggio fanfare when every daily quest is complete */
export function playAllComplete(enabled: boolean) {
  if (!enabled) return;
  const lead = [523.25, 659.25, 783.99, 1046.5];
  const bass = [261.63, 329.63, 392.0, 523.25];
  lead.forEach((freq, i) => {
    const start = i * 0.085;
    const isLast = i === lead.length - 1;
    playChipNote({ freq, start, duration: isLast ? 0.42 : 0.12, wave: 'square', volume: isLast ? 0.04 : 0.034 });
    playChipNote({ freq: bass[i], start, duration: isLast ? 0.44 : 0.13, wave: 'triangle', volume: 0.06 });
  });
  playChipNote({ freq: 1318.51, start: 0.28, duration: 0.36, wave: 'triangle', volume: 0.04 });
  playNoiseTick(0.25, 0.05, 0.02, 4200);
}

/** Classic dual-voice cozy RPG victory fanfare for Level Ups & Evolutions */
export function playLevelUp(enabled: boolean) {
  if (!enabled) return;
  // Iconic upbeat rising triplet -> held tonic chord
  const melody: { freq: number; start: number; dur: number; vol?: number }[] = [
    { freq: 523.25, start: 0.0, dur: 0.09 },
    { freq: 523.25, start: 0.1, dur: 0.09 },
    { freq: 523.25, start: 0.2, dur: 0.09 },
    { freq: 523.25, start: 0.3, dur: 0.16 },
    { freq: 415.3, start: 0.46, dur: 0.16 },
    { freq: 466.16, start: 0.62, dur: 0.16 },
    { freq: 523.25, start: 0.78, dur: 0.11 },
    { freq: 466.16, start: 0.9, dur: 0.09 },
    { freq: 523.25, start: 1.0, dur: 0.58, vol: 0.044 },
  ];

  melody.forEach((n) => {
    playChipNote({ freq: n.freq, start: n.start, duration: n.dur, wave: 'square', volume: n.vol ?? 0.036 });
  });

  // Warm triangle bass support
  playChipNote({ freq: 130.81, start: 0.0, duration: 0.42, wave: 'triangle', volume: 0.065 });
  playChipNote({ freq: 103.83, start: 0.46, duration: 0.16, wave: 'triangle', volume: 0.065 });
  playChipNote({ freq: 116.54, start: 0.62, duration: 0.16, wave: 'triangle', volume: 0.065 });
  playChipNote({ freq: 130.81, start: 0.78, duration: 0.8, wave: 'triangle', volume: 0.075 });

  // Shimmering fifth & octave harmony on the final chord
  playChipNote({ freq: 783.99, start: 1.0, duration: 0.55, wave: 'triangle', volume: 0.045 });
  playChipNote({ freq: 1046.5, start: 1.02, duration: 0.55, wave: 'sine', volume: 0.035 });
  playNoiseTick(1.0, 0.06, 0.02, 4000);
}

/** Soft rhythmic wooden latch rattle while the treasure chest shakes */
export function playChestRattle(enabled: boolean) {
  if (!enabled) return;
  [0, 0.12, 0.24, 0.36, 0.5, 0.64].forEach((offset, i) => {
    playChipNote({
      freq: 180 + i * 22,
      endFreq: 120 + i * 16,
      start: offset,
      duration: 0.048,
      wave: 'triangle',
      volume: 0.055,
    });
    playNoiseTick(offset, 0.035, 0.024, 1500 + i * 150);
  });
}

/** Magical 8-bit shimmering treasure chest reveal arpeggio */
export function playChestOpen(enabled: boolean) {
  if (!enabled) return;
  const run = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
  run.forEach((freq, i) => {
    playChipNote({
      freq,
      start: i * 0.06,
      duration: i === run.length - 1 ? 0.55 : 0.16,
      wave: i % 2 === 0 ? 'square' : 'triangle',
      volume: i % 2 === 0 ? 0.03 : 0.05,
    });
  });
  playChipNote({ freq: 261.63, start: 0, duration: 0.48, wave: 'triangle', volume: 0.06 });
  playChipNote({ freq: 392.0, start: 0.18, duration: 0.5, wave: 'triangle', volume: 0.055 });
  playNoiseTick(0.32, 0.08, 0.022, 4600);
}

export function formatMoney(amount: number | undefined, currency: string): string {
  if (amount === undefined || Number.isNaN(amount)) return '';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(0)}`;
  }
}
