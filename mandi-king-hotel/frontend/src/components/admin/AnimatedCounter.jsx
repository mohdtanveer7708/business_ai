import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';

export default function AnimatedCounter({ value = 0, prefix = '', suffix = '', duration = 0.65 }) {
  const target = Number(value || 0);
  const prevRef = useRef(0);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const start = prevRef.current;
    prevRef.current = target;
    const controls = animate(start, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, duration]);

  return (
    <span className="tabular-nums">
      {prefix}
      {Number(display).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
