"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "./translations";

const words = {
  en: {
    tag: "From idea to experience", title: "Good digital experiences start here.",
    description: "Structure, design, detail. We turn your idea into a website or app that feels effortless to use.",
    unmute: "Turn sound on", mute: "Turn sound off",
  },
  ua: {
    tag: "Від ідеї до результату", title: "Тут ідеї стають цифровим досвідом.",
    description: "Структура, дизайн, увага до деталей. Перетворюємо вашу ідею на сайт або додаток, яким зручно користуватися.",
    unmute: "Увімкнути звук", mute: "Вимкнути звук",
  },
  ru: {
    tag: "От идеи к результату", title: "Здесь идеи становятся цифровым опытом.",
    description: "Структура, дизайн, внимание к деталям. Превращаем вашу идею в сайт или приложение, которым удобно пользоваться.",
    unmute: "Включить звук", mute: "Выключить звук",
  },
};

export function BuildShowcase({ lang }: { lang: Locale }) {
  const t = words[lang];
  const player = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    function resume() {
      if (video?.paused && document.visibilityState === "visible") {
        void video.play().catch(() => {});
      }
    }
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) resume();
    });
    observer?.observe(video);
    document.addEventListener("visibilitychange", resume);
    resume();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);

  function toggleSound() {
    const video = player.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused) void video.play().catch(() => {});
  }

  return (
    <section id="world-film" className="build-showcase mt-12" aria-labelledby="world-film-title">
      <header className="founders-intro">
        <p className="founders-eyebrow">{t.tag}</p>
        <h2 id="world-film-title">{t.title}</h2>
        <p>{t.description}</p>
      </header>
      <div className="video-shell">
        <div className="relative">
          <video ref={player} className="design-video" src="/videos/all-around-the-world.mp4"
            poster="/images/home/world-film-poster.jpg" aria-label="AurevioPro — All Around the World"
            muted={muted} autoPlay loop playsInline disablePictureInPicture preload="metadata" />
          <button type="button" onClick={toggleSound}
            className="absolute right-3 bottom-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-black/80 px-4 text-sm font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:bottom-5">
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H3v6h3l5 4z" />
              {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}
            </svg>
            {muted ? t.unmute : t.mute}
          </button>
        </div>
      </div>
    </section>
  );
}
