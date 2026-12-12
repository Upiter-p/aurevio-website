"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Locale } from "./translations";

const copy = {
  en: { title: "AurevioPro around the world", play: "Watch the film" },
  ua: { title: "AurevioPro у світі", play: "Дивитися відео" },
  ru: { title: "AurevioPro в мире", play: "Смотреть видео" },
};

export function WorldFilm({ lang }: { lang: Locale }) {
  const player = useRef<HTMLVideoElement>(null);
  const [opened, setOpened] = useState(false);
  const { title, play } = copy[lang];

  function openFilm() {
    const video = player.current;
    if (!video) return;
    video.src = "/videos/all-around-the-world.mp4";
    setOpened(true);
    video.focus({ preventScroll: true });
    void video.play().catch(() => {
      // Native controls remain available if the browser requires another tap.
    });
  }

  return (
    <section id="world-film" aria-label={title} className="mx-auto mt-12 max-w-4xl">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_24px_52px_-36px_rgba(14,19,28,0.65)] sm:rounded-3xl">
        <video ref={player} controls={opened} preload="none" playsInline tabIndex={opened ? 0 : -1}
          aria-label={title} aria-hidden={!opened} className="block h-full w-full object-contain" />
        {!opened && (
          <button type="button" onClick={openFilm} aria-label={play + " — " + title}
            className="group absolute inset-0 w-full cursor-pointer text-left text-white focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white">
            <Image src="/images/home/world-film-poster.jpg" alt="" fill sizes="(max-width: 920px) 96vw, 896px" className="object-cover" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 sm:inset-x-8 sm:bottom-8">
              <span>
                <span className="block text-lg font-semibold leading-tight tracking-tight sm:text-4xl">{title}</span>
                <span className="mt-1 block text-xs font-medium text-white/90 sm:mt-2 sm:text-sm">{play} · 0:30</span>
              </span>
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-lg text-black shadow-lg motion-safe:transition-transform motion-safe:group-hover:scale-105 sm:h-14 sm:w-14">▶</span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
