import { useEffect, useRef } from 'react';
import { useSettings } from '../hooks/useSettings';
import { startSky } from '../lib/sky';

/** Stars, shooting stars and rockets behind the whole page. In calm mode it is a still picture. */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme, scheme, mode } = useSettings();
  useEffect(() => {
    if (!ref.current) return;
    const sky = startSky(ref.current, mode === 'calm');
    window.addEventListener('warp', sky.warp);
    return () => {
      sky.stop();
      window.removeEventListener('warp', sky.warp);
    };
  }, [theme, scheme, mode]);
  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
