import { useEffect, useRef } from 'react';
import { useSettings } from '../hooks/useSettings';

/** A soft glow that follows the mouse. The normal cursor stays visible. */
export function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { mode, theme } = useSettings();
  const on = mode === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!on || !canvas || !ctx) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue('--a').trim();
    const points: { x: number; y: number; life: number }[] = [];
    let frame = 0;
    const size = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    };
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of points) p.life -= 0.035;
      while (points.length && points[0].life <= 0) points.shift();
      ctx.fillStyle = color;
      for (const p of points) {
        ctx.globalAlpha = p.life * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 + p.life * 7, 0, 7);
        ctx.fill();
      }
      frame = points.length ? requestAnimationFrame(draw) : 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (!frame) frame = requestAnimationFrame(draw);
    };
    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', move);
    };
  }, [on, theme]);

  return on ? <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" /> : null;
}
