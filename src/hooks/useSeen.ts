import { useEffect, useRef, useState } from 'react';

/** True once the element has been on screen. With `live`, it follows the element in and out. */
export function useSeen<T extends Element>(live = false, margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (entry.isIntersecting && !live) observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [live, margin]);
  return [ref, seen] as const;
}
