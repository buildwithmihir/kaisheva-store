import { Ornament } from "./ThemeBits";

/** Layer 1: tan wall that fades into dark brown at the bottom. Used for page banners. */
export function Wall({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`wall overflow-hidden pb-28 md:pb-32 ${className}`}>
      <div aria-hidden className="grain absolute inset-0 -z-10" />
      {children}
    </section>
  );
}

/** Short wall band that clears the fixed header on utility pages (cart, checkout, order, 404). */
export function WallStrip() {
  return (
    <Wall className="h-32 !pb-0 md:h-40">
      <span className="sr-only">KaiSHEVA</span>
    </Wall>
  );
}

/** Layer 2: torn parchment sheet that overlaps the layers above and below it. */
export function Parchment({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`parchment torn-both relative isolate z-10 -mb-3 -mt-3 pb-24 pt-16 text-[#3a2f1d] md:pb-28 md:pt-20 ${className}`}
    >
      {children}
    </section>
  );
}

/** Layer 3: dark stone band with light text. */
export function Stone({
  children,
  className = "",
  title,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`stone relative isolate -mt-3 pb-24 pt-20 text-[#f0e4c8] md:pb-28 md:pt-24 ${className}`}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/10 to-black/40"
      />
      {title && (
        <div className="mx-auto max-w-[1400px] px-5 text-center md:px-10">
          <h2 className="display text-3xl text-[#f3e7c9] md:text-5xl">
            {title}
          </h2>
          <Ornament className="mt-4 !text-[#c9b27a]" />
        </div>
      )}
      {children}
    </section>
  );
}
