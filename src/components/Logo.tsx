// Logo de CC: el audífono en 1-bit (píxeles visibles). Toma el color del
// texto, así sirve en claro, en oscuro y sobre fondo azul.
export function Logo({ tamano = 40, conTexto = false, className = "" }: {
  tono?: "ocean" | "cream"; // se conserva por compatibilidad; el color sale del texto
  tamano?: number;
  conTexto?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span role="img" aria-label="CC" className="logo-tinta" style={{ width: tamano, height: tamano }} />
      {conTexto && <span className="font-serif text-2xl italic leading-none">cc.</span>}
    </span>
  );
}
