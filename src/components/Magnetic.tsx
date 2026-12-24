import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useSettings } from '../hooks/useSettings';

/** Pulls its content a little towards the pointer. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { mode } = useSettings();
  const move = (event: PointerEvent) => {
    if (!ref.current || mode === 'calm' || event.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * 0.22;
    const y = (event.clientY - box.top - box.height / 2) * 0.3;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={leave} className="inline-block transition-transform duration-200 ease-out">
      {children}
    </span>
  );
}
