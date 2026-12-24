import { useEffect, useState } from 'react';

export function useCountUp(target: number, run: boolean, instant: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || instant) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min((now - start) / 1400, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, run, instant]);
  return instant ? target : value;
}
