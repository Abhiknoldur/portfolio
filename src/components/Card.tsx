import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useSettings } from '../hooks/useSettings';

/** Glass card. With `tilt`, it leans towards the pointer. */
export function Card({ children, className = '', tilt = false }: { children: ReactNode; className?: string; tilt?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { mode } = useSettings();
  const move = (event: PointerEvent) => {
    if (!tilt || !ref.current || mode === 'calm' || event.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    ref.current.style.transform = `perspective(1000px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`glass glow h-full ${className}`}>
      {children}
    </div>
  );
}
