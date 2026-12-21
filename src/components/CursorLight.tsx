import { useEffect, useRef } from "react";

/**
 * Soft light that follows the cursor, plus a per-panel spotlight
 * (sets --mx/--my on the hovered .panel). Sits behind content (z -1),
 * very low opacity, so text legibility is never affected.
 * Disabled for touch devices and prefers-reduced-motion.
 */
export default function CursorLight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let raf = 0;
    let x = -1000;
    let y = -1000;
    let moved = false;

    // Aims the light and the panel spotlight at whatever is under the pointer right now.
    const update = () => {
      raf = 0;
      if (!moved) return;
      if (ref.current) {
        ref.current.style.transform = `translate(${x - 300}px, ${y - 300}px)`;
        ref.current.style.opacity = "1";
      }
      const panel = document.elementFromPoint(x, y)?.closest<HTMLElement>(".panel");
      if (panel) {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty("--mx", `${x - r.left}px`);
        panel.style.setProperty("--my", `${y - r.top}px`);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      moved = true;
      schedule();
    };
    // Scrolling moves content under a still pointer, so the spotlight must follow it too.
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("wheel", schedule, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("wheel", schedule);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 -z-10 h-[600px] w-[600px] opacity-0 transition-opacity duration-500"
      style={{
        background: "radial-gradient(circle, var(--glow) 0%, transparent 60%)",
        willChange: "transform",
      }}
    />
  );
}
