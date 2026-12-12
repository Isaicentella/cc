import { BarraNavegacion, type Seccion } from "@/components/BarraNavegacion";

// Pantalla de una sección que todavía no está lista: dice qué va a tener.
export function Pronto({ activa, titulo, texto, items }: { activa: Seccion; titulo: string; texto: string; items: string[] }) {
  return (
    <main className="min-h-dvh bg-zinc-200/70 p-3 text-zinc-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        <BarraNavegacion activa={activa} />
        <section className="anim-tarjeta flex min-h-[70dvh] flex-1 flex-col items-center justify-center rounded-3xl bg-white p-8 text-center">
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500">Pronto</span>
          <h1 className="mt-4 font-serif text-5xl">{titulo}</h1>
          <p className="mt-3 max-w-md text-sm text-zinc-500">{texto}</p>
          <ul className="mt-8 grid w-full max-w-xl gap-2 text-left sm:grid-cols-2">
            {items.map((i) => (
              <li key={i} className="rounded-2xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">{i}</li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
