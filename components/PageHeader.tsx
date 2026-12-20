export default function PageHeader({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-8 pt-28 md:px-10 md:pb-12 md:pt-36">
      <p className="label text-gold">{label}</p>
      <h1 className="display mt-3 text-5xl md:text-7xl">{title}</h1>
      {children && <div className="mt-4 max-w-xl text-mute">{children}</div>}
    </div>
  );
}
