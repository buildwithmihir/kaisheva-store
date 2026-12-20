/**
 * A soft studio backdrop for product photography: warm ivory with window light and a contact shadow.
 * The pack itself is never altered; the shadow sits BEHIND it so labels stay clean.
 */
export default function Scene({ accent = "#c9b27a", children, className = "", shadow = true }: { accent?: string; children: React.ReactNode; className?: string; shadow?: boolean }) {
  return (
    <div className={`relative isolate overflow-hidden bg-[#efe6d4] ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(80% 60% at 65% 8%, rgba(255,248,230,.95), transparent 70%), radial-gradient(55% 45% at 50% 70%, ${accent}40, transparent 72%), linear-gradient(180deg,#f1e9d8 0%,#e7dcc3 100%)` }}
      />
      {shadow && <div aria-hidden className="absolute bottom-[8%] left-1/2 -z-10 h-[5%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[#3a2a10]/30 blur-lg" />}
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(120,95,45,.14)]" />
    </div>
  );
}
