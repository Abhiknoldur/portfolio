/**
 * "Liftoff", an original piece of about 30 seconds, made in the browser. No audio file needed.
 * It plays when Spotify can't.
 */
const beat = 60 / 84;
const bar = beat * 4;

/** One entry per bar: the bass note and the chord above it. */
const harmony: [string, string][] = [
  ['D3', 'D3 A3 E4 F4'],
  ['Bb2', 'D3 A3 D4 F4'],
  ['A2', 'F3 A3 C4 F4'],
  ['C3', 'G3 C4 E4 G4'],
  ['D3', 'F3 A3 D4 F4'],
  ['Bb2', 'F3 Bb3 D4 F4'],
  ['G2', 'G3 Bb3 D4 F4'],
  ['A2', 'E3 A3 C#4 E4'],
  ['D3', 'F#3 A3 D4 F#4'],
  ['D3', 'F#3 A3 D4 A4'],
];

/** Notes and their length in beats. A dot is a rest. */
const melody =
  '. 7, A4 1, A4 1.5, C5 .5, F5 2, E5 1.5, D5 .5, C5 2, D5 1, E5 1, F5 1, A5 1, G5 1.5, F5 .5, D5 2, Bb4 1, D5 1, G5 1, F5 1, E5 3, C#5 1, D5 1, F#5 1, A5 5';

const semitones: Record<string, number> = { C: 0, 'C#': 1, D: 2, E: 4, F: 5, 'F#': 6, G: 7, A: 9, Bb: 10, B: 11 };

function hz(note: string) {
  const octave = Number(note.slice(-1));
  return 440 * 2 ** ((semitones[note.slice(0, -1)] - 9) / 12 + octave - 4);
}

/** A hall: noise that fades out. */
function hall(audio: BaseAudioContext) {
  const length = Math.round(audio.sampleRate * 2.6);
  const buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (const channel of [0, 1]) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2.8;
  }
  return new ConvolverNode(audio, { buffer });
}

/** Plays the piece once. Returns a function that stops it early. */
export function playPiece(audio: BaseAudioContext, onEnd: () => void) {
  const begin = audio.currentTime + 0.05;
  const master = new GainNode(audio, { gain: 0.5 });
  const limiter = new DynamicsCompressorNode(audio, { threshold: -14, ratio: 6 });
  const room = hall(audio);
  const dry = new GainNode(audio);
  dry.connect(limiter);
  dry.connect(room).connect(new GainNode(audio, { gain: 0.5 })).connect(limiter);
  limiter.connect(master).connect(audio.destination);

  const tone = (hertz: number, at: number, length: number, volume: number, options: { type: OscillatorType; attack: number; from?: number; to?: number; detune?: number }) => {
    const { type, attack, from = 900, to = from, detune = 0 } = options;
    const start = begin + at;
    const osc = new OscillatorNode(audio, { type, frequency: hertz, detune });
    const filter = new BiquadFilterNode(audio, { type: 'lowpass', frequency: from, Q: 0.4 });
    const gain = new GainNode(audio, { gain: 0 });
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.linearRampToValueAtTime(to, start + length * 0.6);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + attack);
    gain.gain.setValueAtTime(volume, start + Math.max(length - 0.08, attack));
    gain.gain.setTargetAtTime(0, start + Math.max(length - 0.08, attack), 0.16);
    osc.connect(filter).connect(gain).connect(dry);
    osc.start(start);
    osc.stop(start + length + 1);
    return osc;
  };

  const drum = (at: number, volume: number) => {
    const start = begin + at;
    const osc = new OscillatorNode(audio, { frequency: 120 });
    const gain = new GainNode(audio, { gain: volume });
    osc.frequency.setValueAtTime(120, start);
    osc.frequency.exponentialRampToValueAtTime(73.4, start + 0.12);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 1.3);
    osc.connect(gain).connect(dry);
    osc.start(start);
    osc.stop(start + 1.4);
  };

  // Strings and bass. They open up from bar to bar.
  harmony.forEach(([bass, chord], i) => {
    const strength = 0.55 + i * 0.05;
    const last = i === harmony.length - 1;
    for (const note of chord.split(' ')) {
      for (const detune of [-7, 7]) tone(hz(note), i * bar, bar, 0.045 * strength, { type: 'sawtooth', attack: i ? 0.35 : 1.6, from: 500 + i * 110, to: 700 + i * 170, detune });
    }
    tone(hz(bass), i * bar, bar, 0.2 * strength, { type: 'triangle', attack: 0.12, from: 600 });
    tone(hz(bass) / 2, i * bar, bar, 0.2 * strength, { type: 'sine', attack: 0.12 });
    // High notes that sparkle over the chord.
    const high = chord.split(' ').slice(1);
    for (let n = 0; n < 8 && !last; n++) tone(hz(high[n % 3]) * (n % 2 ? 4 : 2), (i + n / 8) * bar, 0.16, 0.03, { type: 'sine', attack: 0.01, from: 6000 });
  });

  // Horns.
  let at = 0;
  for (const [note, length] of melody.split(', ').map((entry) => entry.split(' '))) {
    const seconds = Number(length) * beat;
    if (note !== '.') {
      for (const detune of [-4, 5]) tone(hz(note), at, seconds, 0.062, { type: 'sawtooth', attack: 0.06, from: 700, to: 2300, detune });
      tone(hz(note) / 2, at, seconds, 0.06, { type: 'sawtooth', attack: 0.07, from: 500, to: 1200 });
    }
    at += seconds;
  }

  drum(2 * bar, 0.35);
  drum(4 * bar, 0.45);
  drum(6 * bar, 0.4);
  drum(6.5 * bar, 0.4);
  for (let i = 0; i < 8; i++) drum((7.5 + i / 16) * bar, 0.08 + i * 0.045);
  drum(8 * bar, 0.6);
  drum(9 * bar, 0.4);

  // A silent note marks the end, after the hall has faded.
  tone(100, harmony.length * bar + 1, 1.2, 0, { type: 'sine', attack: 0.1 }).addEventListener('ended', onEnd);

  return () => {
    master.gain.cancelScheduledValues(audio.currentTime);
    master.gain.setTargetAtTime(0, audio.currentTime, 0.08);
  };
}
