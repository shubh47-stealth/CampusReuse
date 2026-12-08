import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

// Counts a whole number up from 0 the first time it scrolls into view.
// The digits are written straight to the element, so the page doesn't re-render every frame.
// Screen readers get the final value; with reduced motion the number just appears.
export default function CountUp({ value, duration = 1.1, className = "" }) {
  const ref = useRef(null);
  const digits = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = digits.current;
    if (!el) return;
    if (reduced || !inView) {
      el.textContent = reduced ? String(value) : "0";
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value, reduced, duration]);

  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      <span ref={digits} aria-hidden="true">
        {reduced ? value : 0}
      </span>
    </span>
  );
}
