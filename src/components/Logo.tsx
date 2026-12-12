import Image from "next/image";

// Logo de CC: el audífono en 1-bit (píxeles visibles, sin suavizar).
// tono "ocean" sobre fondos claros, "cream" sobre fondos oscuros.
export function Logo({ tono = "ocean", tamano = 40, conTexto = false, className = "" }: {
  tono?: "ocean" | "cream";
  tamano?: number;
  conTexto?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image
        src={tono === "ocean" ? "/logo-ocean.png" : "/logo-cream.png"}
        alt="CC"
        width={tamano}
        height={tamano}
        className="pixelado"
        priority
      />
      {conTexto && (
        <span className={`font-serif text-2xl italic leading-none ${tono === "ocean" ? "text-ocean" : "text-cream"}`}>cc.</span>
      )}
    </span>
  );
}
