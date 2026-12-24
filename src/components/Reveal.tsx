import { m, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { useSettings } from '../hooks/useSettings';

const group: Variants = { show: { transition: { staggerChildren: 0.09 } } };
const item: Variants = { hide: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.2, 0.7, 0.2, 1] } } };

/** Fades its RevealItem children in, one after the other. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const calm = useSettings().mode === 'calm';
  return (
    <m.div className={className} variants={group} initial={calm ? 'show' : 'hide'} animate={calm ? 'show' : undefined} whileInView="show" viewport={{ once: true, margin: '0px 0px -10% 0px' }}>
      {children}
    </m.div>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} variants={item}>
      {children}
    </m.div>
  );
}
