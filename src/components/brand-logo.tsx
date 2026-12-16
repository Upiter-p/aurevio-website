import Image from "next/image";

export function BrandLogo() {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      {/* Retain the existing transparent artwork and exact contours. The dark
          lettering becomes ivory on the dark hero; the gold pixels are kept. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <filter id="aurevio-logo-on-dark" colorInterpolationFilters="sRGB">
            <feFlood floodColor="#f5f0e6" result="ivory" />
            <feComposite in="ivory" in2="SourceAlpha" operator="in" result="ivory-mark" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="
              0 0 0 0 0
              0 0 0 0 0
              0 0 0 0 0
              3 0 -3 0 -.10" result="gold-mask" />
            <feComposite in="SourceGraphic" in2="gold-mask" operator="in" result="gold-mark" />
            <feMerge>
              <feMergeNode in="ivory-mark" />
              <feMergeNode in="gold-mark" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <Image src="/images/home/aureviopro-gold.webp" alt="AurevioPro" width={320} height={164}
        loading="eager" unoptimized className="block h-11 w-auto sm:h-12"
        style={{filter:"url(#aurevio-logo-on-dark) drop-shadow(0 1px 2px #10110f60)"}} />
    </span>
  );
}
