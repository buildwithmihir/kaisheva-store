/** Small decorative pieces for the product-page theme: ornament divider, card corners, line icons. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 16"
      className={`mx-auto h-4 w-44 text-[#a1823f] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M0 8h86M134 8h86" />
      <path
        d="M110 1.5c4.5 3.2 4.5 9.8 0 13-4.5-3.2-4.5-9.8 0-13z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M96 8l4-3 4 3-4 3zM116 8l4-3 4 3-4 3z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/** Double-line frame with curled corners, like the reference card. */
export function OrnateFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const corner = (pos: string) => (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      className={`absolute h-9 w-9 text-[#a1823f] ${pos}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M2 36V10a8 8 0 0 1 8-8h26" />
      <path d="M8 30V13a5 5 0 0 1 5-5h17" />
      <circle cx="3" cy="3" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
  return (
    <div
      className={`relative border border-[#a1823f]/70 bg-[#efe5cf]/55 p-6 sm:p-9 ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[6px] border border-[#a1823f]/35"
      />
      {corner("-left-px -top-px")}
      {corner("-right-px -top-px rotate-90")}
      {corner("-bottom-px -right-px rotate-180")}
      {corner("-bottom-px -left-px -rotate-90")}
      <div className="relative">{children}</div>
    </div>
  );
}

const ICONS: Record<string, string> = {
  sprout:
    "M24 38V22 M24 27c0-6-4-10-11-10 0 6 4 10 11 10z M24 22c0-5 3-9 10-9 0 5-3 9-10 9z",
  shield: "M24 8l12 4v10c0 8-5 14-12 18-7-4-12-10-12-18V12z M18 24l5 5 8-9",
  leaf: "M12 36c0-14 8-22 24-22 0 14-8 22-24 22z M12 36l14-14",
  clipboard: "M16 12h-3v26h22V12h-3 M18 9h12v6H18z M18 27l4 4 8-9",
  factory: "M10 38V23l9 5v-5l9 5v-5l10 5v10z M34 19v-9h4v14",
  heart: "M24 38S10 29 10 19a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 10-14 19-14 19z",
  flask:
    "M20 10h8 M21 10v10L12 36a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4L27 20V10 M16 30h16",
  eye: "M6 24c5-9 12-13 18-13s13 4 18 13c-5 9-12 13-18 13S11 33 6 24z M24 29a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
};

export function BadgeIcon({
  name,
  size = "md",
}: {
  name: string;
  size?: "md" | "sm";
}) {
  const box =
    size === "md"
      ? "h-11 w-11 md:h-[76px] md:w-[76px]"
      : "h-10 w-10 md:h-12 md:w-12";
  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full border border-[#d9c79c]/70 bg-[#3a2f21]/70 text-[#e8d7a8] shadow-[inset_0_0_0_3px_rgba(58,47,33,.9),inset_0_0_0_4px_rgba(217,199,156,.35)] ${box}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className="h-3/5 w-3/5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ICONS[name] ?? ICONS.leaf} />
      </svg>
    </span>
  );
}
