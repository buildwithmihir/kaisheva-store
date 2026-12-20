import { Wall } from "./Layers";
import { Ornament } from "./ThemeBits";

export default function PageHeader({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <Wall>
      <div className="mx-auto max-w-[1400px] px-5 pt-28 text-center md:px-10 md:pt-36">
        <p className="label text-[#6b5a2e]">{label}</p>
        <h1 className="display mt-3 text-5xl text-[#2e2517] md:text-7xl">
          {title}
        </h1>
        <Ornament className="mt-5" />
        {children && (
          <div className="mx-auto mt-5 max-w-xl text-lg text-[#4a3f2c]">
            {children}
          </div>
        )}
      </div>
    </Wall>
  );
}
