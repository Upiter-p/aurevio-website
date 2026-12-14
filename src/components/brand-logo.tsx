import Image from "next/image";

export function BrandLogo() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-md bg-[#f6f2e9] px-2 py-1">
      <Image src="/images/home/aureviopro-gold.webp" alt="AurevioPro" width={320} height={164}
        loading="eager" unoptimized className="block h-9 w-auto sm:h-10" />
    </span>
  );
}
