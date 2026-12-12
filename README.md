# CC

**CC** es un coach en vivo para llamadas de venta de bienes raíces.

El nombre tiene dos sentidos:

- **Common + Compliment:** la técnica de venta de encontrar algo en común con el cliente y hacerle un cumplido sincero.
- **CC** porque acompaña al broker en copia durante sus llamadas.

## Cómo funciona

1. El broker contesta la llamada en su celular, en altavoz, junto a la laptop.
2. La web escucha por el micrófono de la laptop, separa lo que dice el broker de lo que dice el cliente y transcribe en vivo.
3. Cuando el cliente habla, aparece una tarjeta con un título y el guion exacto para responder, según la etapa del embudo (Onboarding, Visita, Post visita, Oferta, Contrato, Firma, Entrega).
4. Al colgar, CC da un resumen, los datos del cliente, las tareas y una nota de coaching.
5. En **Estudio** se revisan las llamadas pasadas: transcripción por persona, capítulos y tarjetas. No se guarda audio.

## Stack

- **Next.js** (App Router) desplegado en **Vercel**.
- **Supabase**: base de datos (`public.llamadas`, con RLS: cada usuario ve solo sus llamadas) e inicio de sesión por enlace al correo.
- **Gemini**: transcripción en vivo (`gemini-transcribe-live-1`, con tokens efímeros: la clave nunca llega al navegador), tarjetas (`gemini-3.5-flash-lite`) y resumen (`gemini-3.5-flash`).

## Correr en local

```bash
npm install
cp .env.local.example .env.local   # y llena los valores
npm run dev
```

Variables:

| Variable | Qué es |
|---|---|
| `GEMINI_API_KEY` | Clave de Google AI Studio. Solo en el servidor. |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase. |
| `ALLOWED_EMAILS` | Correos con acceso, separados por coma. |

La tabla se crea con [`supabase/migrations/0001_llamadas.sql`](supabase/migrations/0001_llamadas.sql).

Los datos de prueba (`src/lib/demo.ts`) son ficticios.
