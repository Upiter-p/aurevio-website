"use client";

import { useEffect, useRef } from "react";

const totals = [300, 10, 25];
const countTime = 2400;
const holdTime = 2000;

export function HeroStats({ labels }: { labels: string[] }) {
  const list = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const numbers = element.querySelectorAll<HTMLElement>("[data-count]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    function paint(progress: number) {
      numbers.forEach((number, index) => {
        const value = String(Math.round(totals[index] * progress));
        if (number.textContent !== value) number.textContent = value;
      });
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || reduced.matches) {
        paint(1);
        return;
      }
      const start = performance.now();
      function tick(now: number) {
        const elapsed = (now - start) % (countTime + holdTime);
        paint(Math.min(elapsed / countTime, 1));
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, []);

  return (
    <dl className="studio-stats" ref={list}>
      {totals.map((total, index) => (
        <div key={total}>
          <dt>{labels[index]}</dt>
          <dd><span aria-hidden="true"><span data-count>{total}</span>+</span><span className="sr-only">{total}+</span></dd>
        </div>
      ))}
    </dl>
  );
}
