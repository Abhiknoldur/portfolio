import { useSyncExternalStore } from 'react';
import { playPiece } from '../lib/piece';

/**
 * Entrance music. It starts from a click, because browsers block sound before that, and plays once.
 * "spotify": Spotify's player is on screen (MusicBar) and plays the track named in data/portfolio.ts.
 * "piece": Spotify is blocked or didn't start in time, so a piece made in the browser plays instead.
 */
export type Music = 'off' | 'spotify' | 'piece';

/** Spotify gets this long to answer, and then this long to start playing. */
const patience = 7000;
const listeners = new Set<() => void>();
let state: Music = 'off';
let audio: AudioContext | undefined;
let stopPiece: (() => void) | undefined;
let timer = 0;

function set(next: Music) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Call this from a click or key press. */
export function playMusic() {
  if (state !== 'off') return;
  // Made during the click, so the browser still allows it if Spotify can't play.
  audio = new AudioContext();
  void audio.resume();
  waitForSpotify();
  set('spotify');
}

/** Called at the start, and again when Spotify's player has loaded. */
export function waitForSpotify() {
  clearTimeout(timer);
  timer = window.setTimeout(playInstead, patience);
}

/** Spotify is playing, so the other piece isn't needed. */
export function spotifyStarted() {
  clearTimeout(timer);
  void audio?.close();
  audio = undefined;
}

export function playInstead() {
  if (state !== 'spotify') return;
  // Spotify had already started, so the music is simply over. Or the browser allows no sound at all.
  if (audio?.state !== 'running') return stopMusic();
  clearTimeout(timer);
  stopPiece = playPiece(audio, stopMusic);
  set('piece');
}

export function stopMusic() {
  if (state === 'off') return;
  clearTimeout(timer);
  stopPiece?.();
  stopPiece = undefined;
  const old = audio;
  audio = undefined;
  if (old) setTimeout(() => void old.close(), 500);
  set('off');
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useMusic = () => useSyncExternalStore(subscribe, () => state);
