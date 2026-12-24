import { useCallback, useEffect, useRef, useState } from 'react';
import { music } from '../data/portfolio';

/** Four slow chords, in Hz. An original space ambience, made in the browser. */
const chords = [
  [73.4, 146.8, 220, 349.2],
  [58.3, 116.5, 233.1, 293.7],
  [87.3, 130.8, 261.6, 349.2],
  [65.4, 130.8, 196, 329.6],
];
const chordSeconds = 9;

function startSynth() {
  const audio = new AudioContext();
  const out = audio.createGain();
  out.gain.setValueAtTime(0, audio.currentTime);
  out.gain.linearRampToValueAtTime(0.16, audio.currentTime + 3);
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 750;
  const delay = audio.createDelay(2);
  delay.delayTime.value = 0.65;
  const feedback = audio.createGain();
  feedback.gain.value = 0.45;
  filter.connect(out);
  filter.connect(delay).connect(feedback).connect(delay);
  delay.connect(out).connect(audio.destination);

  const note = (hz: number, at: number, length: number, volume: number, type: OscillatorType, rise: number) => {
    for (const detune of [-6, 6]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.value = hz;
      osc.detune.value = detune;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + rise);
      gain.gain.linearRampToValueAtTime(0, at + length);
      osc.connect(gain).connect(filter);
      osc.start(at);
      osc.stop(at + length);
    }
  };

  let index = 0;
  let next = audio.currentTime + 0.1;
  const schedule = () => {
    while (next < audio.currentTime + 4) {
      const chord = chords[index % chords.length];
      for (const hz of chord) note(hz, next, chordSeconds + 3, 0.13, 'sawtooth', 3.5);
      for (let i = 0; i < 4; i++) note(chord[1 + ((i + index) % 3)] * 2, next + 1.5 + i * 1.9, 1.7, 0.14, 'sine', 0.05);
      index++;
      next += chordSeconds;
    }
  };
  schedule();
  const timer = setInterval(schedule, 1000);

  return () => {
    clearInterval(timer);
    out.gain.cancelScheduledValues(audio.currentTime);
    out.gain.setTargetAtTime(0, audio.currentTime, 0.25);
    setTimeout(() => void audio.close(), 1200);
  };
}

function startFile() {
  const player = new Audio(music.file);
  player.loop = true;
  player.volume = 0.35;
  void player.play().catch(() => undefined);
  return () => player.pause();
}

/** Sound is off until the visitor turns it on. Browsers block it before that anyway. */
export function useAmbience() {
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const toggle = useCallback(() => {
    if (stop.current) {
      stop.current();
      stop.current = null;
    } else {
      stop.current = music.file ? startFile() : startSynth();
    }
    setPlaying(stop.current !== null);
  }, []);
  useEffect(() => () => stop.current?.(), []);
  return [playing, toggle] as const;
}
