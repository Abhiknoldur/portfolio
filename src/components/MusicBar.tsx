import { useEffect, useRef } from 'react';
import { music } from '../data/portfolio';
import { playInstead, spotifyStarted, stopMusic, useMusic, waitForSpotify } from '../hooks/useMusic';
import { loadSpotify, type SpotifyPlayer } from '../lib/spotify';
import { Glyph } from './Icon';

function Player() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = box.current;
    if (!parent) return;
    let player: SpotifyPlayer | undefined;
    let gone = false;
    // Spotify swaps this element for its player.
    const slot = parent.appendChild(document.createElement('div'));
    loadSpotify().then((api) => {
      if (gone) return;
      api.createController(slot, { uri: `spotify:track:${music.spotify}`, width: '100%', height: 80 }, (created) => {
        player = created;
        parent.querySelector('iframe')?.setAttribute('title', `Spotify player: ${music.title}`);
        created.addListener('ready', () => {
          waitForSpotify();
          created.play();
        });
        created.addListener('error', playInstead);
        created.addListener('playback_update', ({ data }) => {
          if (gone) return;
          if (!data.position) {
            // Safari doesn't pass the click on to Spotify, so its player stays paused at the start.
            if (data.isPaused && !data.isBuffering && data.duration) playInstead();
            return;
          }
          if (!data.isPaused) spotifyStarted();
          const end = Math.min(data.duration, music.seconds * 1000);
          if (data.position > end - 100) stopMusic();
        });
      });
    }, playInstead);
    return () => {
      gone = true;
      player?.destroy();
      parent.replaceChildren();
    };
  }, []);

  return (
    <aside aria-label="Music" className="music-bar">
      <div className="relative h-20 min-w-0 flex-1 rounded-xl bg-bg2 shadow-lg">
        <p className="absolute inset-0 grid place-items-center text-base text-dim">Starting the music…</p>
        <div ref={box} className="relative h-full [&_iframe]:rounded-xl [&_iframe]:[color-scheme:light]" />
      </div>
      <button type="button" className="btn !min-h-11 !min-w-11 !rounded-full !bg-bg2 !p-0 shadow-lg" aria-label="Stop the music" title="Stop the music" onClick={stopMusic}>
        <Glyph name="close" />
      </button>
    </aside>
  );
}

/** Spotify's compact player, shown only while it plays. */
export function MusicBar() {
  return useMusic() === 'spotify' ? <Player /> : null;
}
