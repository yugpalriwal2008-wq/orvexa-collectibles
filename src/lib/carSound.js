// Rich Web Audio API sports-car exhaust & turbo sound synthesizer
// Zero external audio files — instant playback, master limiter prevents clipping
const STORAGE_KEY = 'orvexa_sfx_enabled';

let audioCtx = null;
let masterGain = null;
let exhaustDriveCurve = null;
let softDriveCurve = null;
let lastPlayMs = 0;
let blipIndex = 0;

function makeDistortionCurve(amount = 42) {
  const samples = 1024;
  const curve = new Float32Array(samples);
  const k = Math.max(1, amount);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

export function isSoundEnabled() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, String(Boolean(enabled)));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('orvexa:sound-change', { detail: Boolean(enabled) }));
  }
}

function getAudioNodes() {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtor();
    exhaustDriveCurve = makeDistortionCurve(52);
    softDriveCurve = makeDistortionCurve(28);

    // Punchy mastering compressor so GT-R exhaust stays loud & full without harsh clipping
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-9, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.002, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.09, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(1.15, audioCtx.currentTime);
    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
  }
  return { ctx: audioCtx, out: masterGain };
}

// Unlock AudioContext on first pointer/touch gesture so mobile Safari/Chrome play immediately
export function unlockAudio() {
  const nodes = getAudioNodes();
  if (!nodes) return;
  if (nodes.ctx.state === 'suspended') {
    nodes.ctx.resume().catch(() => {});
  }
}

function withReadyContext(fn) {
  if (!isSoundEnabled()) return;
  const nodes = getAudioNodes();
  if (!nodes) return;
  if (nodes.ctx.state === 'suspended') {
    nodes.ctx
      .resume()
      .then(() => fn(nodes.ctx, nodes.out))
      .catch(() => {});
  } else {
    fn(nodes.ctx, nodes.out);
  }
}

function createNoiseBurst(ctx, out, duration, volume, startTime, filterFreq = 850, q = 1.1, type = 'bandpass') {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.32));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  src.start(startTime);
  src.stop(startTime + duration);
}

// Helper: build a gritty VR38DETT twin-turbo V6 exhaust voice routed through waveshaper overdrive
function playGtrEngineVoice(ctx, out, startTime, pitchCurve, opts = {}) {
  const {
    peakGain = 0.48,
    duration = 0.5,
    filterLow = 340,
    filterHigh = 2500,
    filterEnd = 420,
    turboPeak = 0.085,
    turboStart = 1050,
    turboHigh = 3400,
    turboEnd = 1350,
    heavyDrive = true,
  } = opts;

  const t = startTime;
  const end = t + duration;

  // Waveshaper overdrive gives sawtooths the metallic raspy GT-R exhaust snarl
  const shaper = ctx.createWaveShaper();
  shaper.curve = heavyDrive ? exhaustDriveCurve : softDriveCurve;
  shaper.oversample = '2x';

  // Resonant exhaust pipe filter
  const pipeFilter = ctx.createBiquadFilter();
  pipeFilter.type = 'lowpass';
  pipeFilter.Q.setValueAtTime(4.2, t);

  // Mid-range trumpet resonance (~650Hz) characteristic of twin-turbo titanium exhausts
  const bodyPeak = ctx.createBiquadFilter();
  bodyPeak.type = 'peaking';
  bodyPeak.frequency.setValueAtTime(640, t);
  bodyPeak.Q.setValueAtTime(2.0, t);
  bodyPeak.gain.setValueAtTime(7.5, t);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, t);

  // 3 layered oscillators: deep sub-rumble, main V6 saw, slightly detuned metallic harmonic saw
  const oscSub = ctx.createOscillator();
  const oscMain = ctx.createOscillator();
  const oscHarm = ctx.createOscillator();
  const oscMixSub = ctx.createGain();
  const oscMixMain = ctx.createGain();
  const oscMixHarm = ctx.createGain();

  oscSub.type = 'triangle';
  oscMain.type = 'sawtooth';
  oscHarm.type = 'sawtooth';

  oscMixSub.gain.setValueAtTime(0.55, t);
  oscMixMain.gain.setValueAtTime(0.65, t);
  oscMixHarm.gain.setValueAtTime(0.38, t);

  // Apply frequency envelope points: [[timeOffset, hz], ...]
  const [firstOffset, firstHz] = pitchCurve[0];
  oscSub.frequency.setValueAtTime(firstHz * 0.5, t + firstOffset);
  oscMain.frequency.setValueAtTime(firstHz, t + firstOffset);
  oscHarm.frequency.setValueAtTime(firstHz * 1.503, t + firstOffset);

  for (let i = 1; i < pitchCurve.length; i++) {
    const [offset, hz] = pitchCurve[i];
    oscSub.frequency.exponentialRampToValueAtTime(Math.max(25, hz * 0.5), t + offset);
    oscMain.frequency.exponentialRampToValueAtTime(Math.max(40, hz), t + offset);
    oscHarm.frequency.exponentialRampToValueAtTime(Math.max(60, hz * 1.503), t + offset);
  }

  // Filter sweep synchronized to peak rev
  const peakOffset = pitchCurve.reduce(
    (best, pt) => (pt[1] > best[1] ? pt : best),
    pitchCurve[0]
  )[0];
  pipeFilter.frequency.setValueAtTime(filterLow, t);
  pipeFilter.frequency.exponentialRampToValueAtTime(filterHigh, t + Math.max(0.05, peakOffset));
  pipeFilter.frequency.exponentialRampToValueAtTime(filterEnd, end);

  // Punchy volume contour
  gain.gain.linearRampToValueAtTime(peakGain, t + 0.03);
  gain.gain.setValueAtTime(peakGain * 0.94, t + Math.max(0.06, peakOffset));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscSub.connect(oscMixSub);
  oscMain.connect(oscMixMain);
  oscHarm.connect(oscMixHarm);
  oscMixSub.connect(shaper);
  oscMixMain.connect(shaper);
  oscMixHarm.connect(shaper);

  shaper.connect(bodyPeak);
  bodyPeak.connect(pipeFilter);
  pipeFilter.connect(gain);
  gain.connect(out);

  oscSub.start(t);
  oscMain.start(t);
  oscHarm.start(t);
  oscSub.stop(end + 0.03);
  oscMain.stop(end + 0.03);
  oscHarm.stop(end + 0.03);

  // Twin-turbo spool whine
  if (turboPeak > 0) {
    const turbo = ctx.createOscillator();
    const turboGain = ctx.createGain();
    turbo.type = 'sine';
    turbo.frequency.setValueAtTime(turboStart, t);
    turbo.frequency.exponentialRampToValueAtTime(turboHigh, t + Math.max(0.06, peakOffset));
    turbo.frequency.exponentialRampToValueAtTime(turboEnd, end);

    turboGain.gain.setValueAtTime(0.0001, t);
    turboGain.gain.linearRampToValueAtTime(turboPeak, t + Math.max(0.04, peakOffset * 0.85));
    turboGain.gain.exponentialRampToValueAtTime(0.0001, end);

    turbo.connect(turboGain);
    turboGain.connect(out);
    turbo.start(t);
    turbo.stop(end + 0.02);
  }
}

// Loud, full Nissan GT-R exhaust rev + decel pops for EVERY standard button/link interaction
export function playExhaustBlip() {
  if (!isSoundEnabled()) return;
  const nowMs = Date.now();
  if (nowMs - lastPlayMs < 110) return;
  lastPlayMs = nowMs;

  const p = [1.0, 1.07, 0.95, 1.04][blipIndex % 4];
  blipIndex += 1;

  withReadyContext((ctx, out) => {
    const t = ctx.currentTime;

    playGtrEngineVoice(
      ctx,
      out,
      t,
      [
        [0, 82 * p],
        [0.14, 248 * p],
        [0.22, 212 * p],
        [0.46, 90 * p],
      ],
      {
        peakGain: 0.44,
        duration: 0.48,
        filterLow: 360,
        filterHigh: 2450,
        filterEnd: 410,
        turboPeak: 0.07,
        turboStart: 1050 * p,
        turboHigh: 3250 * p,
        turboEnd: 1300 * p,
        heavyDrive: true,
      }
    );

    // Subtle wastegate air release + dual GT-R lift-off exhaust pops
    createNoiseBurst(ctx, out, 0.085, 0.14, t + 0.155, 2200, 0.9, 'highpass');
    createNoiseBurst(ctx, out, 0.095, 0.28, t + 0.21, 740, 1.0);
    createNoiseBurst(ctx, out, 0.075, 0.22, t + 0.31, 590, 1.2);
  });
}

// Keep alias exported for backwards compatibility
export const playGearClick = playExhaustBlip;

// Even louder full GT-R twin-turbo rev + upshift bark + blow-off valve + triple crackle for primary CTAs
export function playRevBlip() {
  if (!isSoundEnabled()) return;
  const nowMs = Date.now();
  if (nowMs - lastPlayMs < 110) return;
  lastPlayMs = nowMs;

  withReadyContext((ctx, out) => {
    const t = ctx.currentTime;

    playGtrEngineVoice(
      ctx,
      out,
      t,
      [
        [0, 74],
        [0.18, 268],
        [0.24, 198],
        [0.39, 305],
        [0.74, 88],
      ],
      {
        peakGain: 0.56,
        duration: 0.78,
        filterLow: 380,
        filterHigh: 2950,
        filterEnd: 420,
        turboPeak: 0.1,
        turboStart: 1100,
        turboHigh: 3900,
        turboEnd: 1450,
        heavyDrive: true,
      }
    );

    // Blow-off valve flutter + loud GT-R exhaust bangs & crackle tail
    createNoiseBurst(ctx, out, 0.11, 0.2, t + 0.4, 2400, 0.85, 'highpass');
    createNoiseBurst(ctx, out, 0.11, 0.34, t + 0.21, 690, 0.95);
    createNoiseBurst(ctx, out, 0.095, 0.3, t + 0.42, 820, 1.05);
    createNoiseBurst(ctx, out, 0.08, 0.24, t + 0.54, 620, 1.25);
    createNoiseBurst(ctx, out, 0.07, 0.18, t + 0.64, 520, 1.35);
  });
}

// Full GT-R launch control roar + twin upshift bangs for Order / Pre-Order confirmation
export function playExhaustLaunch() {
  withReadyContext((ctx, out) => {
    const t = ctx.currentTime;

    playGtrEngineVoice(
      ctx,
      out,
      t,
      [
        [0, 68],
        [0.28, 262],
        [0.36, 178],
        [0.64, 315],
        [0.73, 212],
        [0.98, 340],
        [1.34, 92],
      ],
      {
        peakGain: 0.62,
        duration: 1.38,
        filterLow: 400,
        filterHigh: 3200,
        filterEnd: 400,
        turboPeak: 0.12,
        turboStart: 1000,
        turboHigh: 4200,
        turboEnd: 1250,
        heavyDrive: true,
      }
    );

    // Twin-turbo blow-off valve + aggressive GT-R launch bangs & decel crackle
    createNoiseBurst(ctx, out, 0.13, 0.24, t + 0.99, 2450, 0.8, 'highpass');
    createNoiseBurst(ctx, out, 0.11, 0.36, t + 0.3, 720, 0.95);
    createNoiseBurst(ctx, out, 0.11, 0.38, t + 0.66, 860, 1.0);
    createNoiseBurst(ctx, out, 0.095, 0.32, t + 1.0, 680, 1.15);
    createNoiseBurst(ctx, out, 0.085, 0.26, t + 1.13, 560, 1.3);
    createNoiseBurst(ctx, out, 0.075, 0.2, t + 1.24, 490, 1.4);
  });
}

// Realistic dual-tone automotive horn "beep-beep" sound effect
export function playCarBeep() {
  withReadyContext((ctx, out) => {
    const t = ctx.currentTime;
    const beeps = [
      { start: 0, dur: 0.13 },
      { start: 0.2, dur: 0.18 },
    ];
    for (const b of beeps) {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      // Classic dual-tone car horn chord (~410 Hz + ~515 Hz major third)
      oscA.type = 'sawtooth';
      oscB.type = 'sawtooth';
      oscA.frequency.setValueAtTime(412, t + b.start);
      oscB.frequency.setValueAtTime(518, t + b.start);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(980, t + b.start);
      filter.Q.setValueAtTime(1.1, t + b.start);

      gain.gain.setValueAtTime(0.001, t + b.start);
      gain.gain.linearRampToValueAtTime(0.18, t + b.start + 0.015);
      gain.gain.setValueAtTime(0.16, t + b.start + b.dur - 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + b.start + b.dur);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      oscA.start(t + b.start);
      oscB.start(t + b.start);
      oscA.stop(t + b.start + b.dur + 0.02);
      oscB.stop(t + b.start + b.dur + 0.02);
    }
  });
}

// Fire rising F1 emojis celebration + car beep-beep + exhaust launch sound
export function triggerCarLaunchCelebration() {
  playCarBeep();
  setTimeout(() => playExhaustLaunch(), 390);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('orvexa:car-launch'));
  }
}
