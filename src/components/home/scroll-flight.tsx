"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function ScrollFlight({children}: {children: ReactNode}) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el || CSS.supports("animation-timeline: view()")) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!el) return;
      el.toggleAttribute("data-scroll-fallback", !reduced.matches);
      const distance = Math.max(1, el.offsetHeight - (el.firstElementChild?.clientHeight ?? innerHeight));
      const position = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / distance));
      el.style.setProperty("--flight-delay", -position + "s");
    }
    function queue() { if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue); reduced.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame); window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue); reduced.removeEventListener("change", queue);
    };
  }, []);
  return <div className="flight-track" ref={track}><div className="flight-sticky">{children}</div></div>;
}

export function FlightSpace() {
  return <div className="flight-space" aria-hidden="true" />;
}
