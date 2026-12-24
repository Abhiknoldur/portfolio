/**
 * Spotify's embedded player. Its script loads the first time someone asks for music, never before.
 * Guide: https://developer.spotify.com/documentation/embeds/references/iframe-api
 */
interface Playback {
  isPaused: boolean;
  isBuffering: boolean;
  /** Both in milliseconds. */
  position: number;
  duration: number;
}

export interface SpotifyPlayer {
  play: () => void;
  destroy: () => void;
  addListener: (event: 'ready' | 'playback_update' | 'error', listener: (event: { data: Playback }) => void) => void;
}

interface SpotifyApi {
  createController: (element: HTMLElement, options: { uri: string; width: string; height: number }, created: (player: SpotifyPlayer) => void) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
  }
}

let api: Promise<SpotifyApi> | undefined;

export function loadSpotify() {
  api ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => {
      api = undefined;
      script.remove();
      reject(new Error('Spotify is blocked'));
    };
    document.head.append(script);
  });
  return api;
}
