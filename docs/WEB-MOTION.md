# WEB-MOTION.md — cómo se construye y se mueve un sitio web (Next.js en Vercel)

Sale de un proyecto real en producción (Next.js 16, React 19, App Router, Vercel).
Úsalo junto con ANIMATIONS.md (la teoría). Esto es la práctica.

## 1. Cómo se publica (Vercel)

- Repo en GitHub. **Cada push a `main` se publica solo**; cada rama o PR recibe su URL de vista previa.
- Variables de entorno en Vercel (Settings → Environment Variables). Las `NEXT_PUBLIC_*` viajan dentro del
  código del navegador: cambiar una exige volver a publicar. Los secretos nunca llevan ese prefijo.
- Antes de subir: `npm run typecheck` y `npm run build`. Si el build falla en local, falla en Vercel.
- Tareas programadas: `vercel.json` › `crons`, que llaman a rutas `/api/cron/*` protegidas con un secreto.
- Dominio: uno oficial (`www`) y el otro redirige.
- Lo que no debe entrar al build va en `.vercelignore` (por ejemplo una app móvil en una subcarpeta).

## 2. Cómo está armada la web (App Router)

- `app/<ruta>/page.tsx` = una página. `app/layout.tsx` = lo que envuelve a todas (fuentes, tema, cascarón).
- **Por defecto todo es componente de servidor**: lee la base de datos y devuelve HTML. Solo lleva
  `"use client"` lo que necesita estado, eventos o APIs del navegador. Menos JavaScript = más rápido.
- Cambios de datos con **server actions** (`"use server"`), y después `revalidatePath` para refrescar.
- Trabajo que no debe frenar la respuesta: `after()` (corre al terminar de responder).
- Respuestas largas (IA): streaming desde un route handler (`app/api/...`).
- El middleware en Next 16 se llama `proxy.ts`: renueva la sesión y redirige a quien no la tiene.
- `app/error.tsx`: una línea y «Volver a intentar». Nunca una pantalla en blanco.
- Fuentes con `next/font/google` en el layout, expuestas como variables CSS (`--font-sans`, etc.).
- Enlaces con `<Link>`; a páginas caras (que llaman a un servicio externo) con `prefetch={false}`.

## 3. Cómo navega: pestañas, vistas y hojas

- **Las pestañas son la dirección, no estado**: `?tab=clientes`, `?vista=semana`, `?ver=horas`, `?id=…`.
  El servidor lee `searchParams` y pinta la pestaña. Ventajas: se puede compartir el enlace, funciona el
  botón Atrás, se recarga sin perder el lugar y no hace falta JavaScript.
- La pestaña activa se marca en el servidor (clase `active`, `aria-current="page"`).
- Un cuadro se abre a página completa con un parámetro (`?ver=<id>`) y su título se vuelve el botón de volver.
- Detalle en **hojas** (sheets) que suben desde abajo en el teléfono; en la computadora, una tarjeta al lado.
- Plegables con `<details>`: se abren sin JavaScript.
- En el teléfono las pestañas se deslizan de lado; nunca se cortan con «…».
- Preferencias de vista (tema, vista por defecto) en **cookies** que lee el servidor: así no hay parpadeo
  al cargar (`data-theme` se pone en `<html>` desde el servidor).

## 4. El sistema de movimiento (los tokens reales)

Un solo lugar, en el CSS global:

```css
:root {
  --ease: cubic-bezier(0.16, 1, 0.3, 1);         /* entra rápido y frena suave: la curva de toda la app */
  --ease-pop: cubic-bezier(0.34, 1.56, 0.64, 1); /* un rebote leve, solo para chips y marcas */
}
@keyframes soft-in   { from { opacity: 0; transform: translateY(14px); filter: blur(6px); } }
@keyframes soft-fade { from { opacity: 0; } }
@keyframes soft-pop  { from { opacity: 0; transform: scale(0.94); } }
@keyframes soft-shake { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
```

Notas:
- Los keyframes solo definen `from`: el final es el estado natural del elemento. Así no dejan un
  `transform` pegado (que rompe `position: fixed` y los z-index de los hijos).
- Siempre `animation-fill-mode: backwards` (o `both`) cuando hay delay, para que no parpadee antes.

## 5. Cómo entra cada pantalla

```css
.shell { animation: soft-fade 0.5s ease backwards; }                       /* el cascarón: solo fundido */
.main > .screen > * { animation: soft-in 0.7s var(--ease) backwards; }     /* cada bloque sube y se enfoca */
.main > .screen > *:nth-child(2) { animation-delay: 60ms; }                /* en cascada */
.main > .screen > *:nth-child(3) { animation-delay: 120ms; }
.deck > *, .kpis > * { animation: soft-in 0.7s var(--ease) backwards; }    /* tarjetas y cifras igual */
```

- Como cada navegación trae HTML nuevo del servidor, la entrada se repite sola al cambiar de página:
  no hace falta una librería de transiciones.
- Cascada corta: 40–80 ms entre bloques, 5 o 6 como máximo.
- 14 px de recorrido y un desenfoque leve: se nota, pero no marea.

## 6. Micro-interacciones

```css
.btn { transition: background .25s var(--ease), border-color .25s var(--ease), color .25s var(--ease),
                   transform .2s var(--ease), box-shadow .25s var(--ease), opacity .25s ease; }
.btn:active { transform: scale(0.97); }
.btn svg { transition: transform .3s var(--ease); }        /* la flecha se corre al pasar el cursor */
```

- Nunca `transition: all`: se listan las propiedades.
- Opción elegida: `chip-pop` (escala 0.85 → 1) con `--ease-pop`.
- Marca de hecho: el check se dibuja; error: `soft-shake`.
- Chat: cada burbuja entra con `rise` (10 px, 0.35 s); «pensando» son tres puntos que suben por turnos.
- Algo que late para decir «en vivo»: un aro que crece y se desvanece (`scale(0.6 → 1.8)`, opacidad a 0, infinito).
- Barras de avance: `transform: scaleX()` con `transform-origin: left`, nunca `width`.
- Acordeón con alto automático: `grid-template-rows: 0fr → 1fr`.
- En el teléfono, además: `navigator.vibrate(10)` al marcar (si existe).

## 7. UI optimista con deshacer

Toda marca se ve hecha al instante y se guarda a los 5 segundos, con un aviso «Hecho · Deshacer».
Deshacer cancela el guardado: no hay que revertir nada en el servidor. Lo mismo para «Enviar»:
el envío real ocurre al terminar los 5 s. Si falla, la cosa vuelve a su lista con el error en una línea.

## 8. Transiciones entre pasos (View Transitions de React)

Para un flujo por pasos (onboarding):

```tsx
import { ViewTransition } from "react";
<ViewTransition enter={{ "nav-forward": "slide-left", "nav-back": "slide-right", default: "fade" }} ...>
  {paso}
</ViewTransition>
<Link href="?paso=2" transitionTypes={["nav-forward"]}>Seguir</Link>
<Link href="?paso=1" transitionTypes={["nav-back"]}>Atrás</Link>
```

- Avanzar desliza hacia un lado y volver hacia el otro: la dirección explica dónde estás.
- Requiere activar la opción experimental de view transitions en `next.config.ts`.
  **Verifica el nombre exacto del flag en la documentación de tu versión de Next** (está en
  `node_modules/next/dist/docs/`); cambia entre versiones.

## 9. La landing: la única página con scroll animado

**Scroll con inercia**
```ts
import Lenis from "lenis";
const lenis = new Lenis({ lerp: 0.08, autoRaf: true, anchors: { offset: -60 } });
// al desmontar: lenis.destroy()
```

**Animación ligada al scroll, solo CSS, con respaldo**
```css
@supports (animation-timeline: view()) {
  [data-lx="up"]   { animation: lx-up linear both; animation-timeline: view(); animation-range: entry 0% cover 28%; }
  [data-lx="side"] { animation: lx-side linear both; animation-timeline: view();
                     animation-range: entry calc(var(--i, 0) * 6%) cover calc(26% + var(--i, 0) * 4%); }
}
@supports not (animation-timeline: view()) {
  .lx-motion [data-lx] { transition: transform .9s cubic-bezier(.2,.7,.2,1), opacity .9s ease; }
}
@keyframes lx-up { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
```
- Con `animation-timeline: view()` la curva es `linear`: el avance lo pone el scroll.
- Respaldo: un `IntersectionObserver` agrega una clase al entrar al viewport y corre la transición.
- `--i` en cada elemento da la cascada sin escribir un delay por hijo.

**Recursos del héroe**
- Titular que sube por líneas: cada línea es un contenedor con `overflow: hidden` y el `span` de adentro
  entra desde `translateY(105%)`.
- Palabras que rotan: una columna de palabras con `translateY` por pasos en un keyframe infinito.
- Imagen que se destapa: `clip-path: inset(0 0 100% 0)` → `inset(0)`.
- Captura del producto: entra tarde (delay 0.35 s) y más lenta (1.2 s) que el texto.

**Secciones por pasos («así funciona»)**
- Un reproductor avanza solo cada 3 s, arranca cuando la sección entra a la vista (IntersectionObserver),
  se detiene al salir, y un toque en un paso lo elige y reinicia el reloj.
- El paso activo se guarda en una variable CSS o un `data-step`; el CSS hace el resto.
- Líneas que unen un paso con su pieza: SVG calculado con `getBoundingClientRect` dentro de
  `requestAnimationFrame`, recalculado mientras algo se mueve.
- Scroll propio: un solo `requestAnimationFrame` por evento (`if (!frame) frame = rAF(update)`).

**Sin JavaScript todo se ve quieto y completo**: el estado oculto solo se aplica bajo una clase
(`.lx-motion`) que pone el script al montar. Si el script no carga, nada queda invisible.

## 10. Demos animadas sin JavaScript

Una «película» de 3 segundos del producto (llega un mensaje → la respuesta aparece → botón Enviar) se hace
con keyframes y delays encadenados, `animation-iteration-count: 1` y `fill-mode: both`. Para un bucle,
un keyframe largo con porcentajes (`0%, 26% {…} 33%, 59% {…}`) reparte las escenas.

## 11. Teléfono

- `100dvh` para el alto visible (no `100vh`: la barra del navegador lo rompe).
- Teclado del iPhone: leer `visualViewport` y guardar el alto en variables CSS (`--vvh`, `--kb`) para
  subir hojas y barras sobre el teclado.
- Toda caja de texto a 16 px o más: con menos, iOS hace zoom solo.
- `touch-action: manipulation`; toques de 44 px o más; `viewport-fit=cover` y `env(safe-area-inset-*)`.
- `overflow-x: clip` en `html, body`: nada se corre de lado.
- Deslizar una fila: empieza solo tras 12 px más de lado que hacia abajo (no pelea con el scroll).
- Los gestos nunca son la única vía: siempre hay un botón.

## 12. Tema claro y oscuro

- Todos los colores son tokens en `:root`; el oscuro redefine los mismos tokens
  (`:root[data-theme="dark"]` y la media query guardada con `:not([data-theme="light"])`).
- Tintes con `color-mix()` sobre los tokens; ningún color suelto.
- Las transiciones de color van en `background`/`color`, así el cambio de tema también es suave.

## 13. Errores que ya costaron

1. **Nombres de clase genéricos**: el CSS de una ruta sigue cargado al navegar a otra. Una clase `.money`
   de una pantalla tomó la regla de pantalla completa de otra y dejó la página en blanco. Usa prefijos
   por pantalla (`crm-`, `sx-`, `lx-`).
2. **Container queries + animación en los hijos**: Chrome reinicia la animación. Anima el contenedor.
3. **Un `transform` que queda pegado** tras la animación rompe `position: fixed` de los hijos. Usa
   keyframes solo con `from` y `fill-mode: backwards`.
4. **Carrusel con margen negativo**: corría toda la página de lado en el iPhone.
5. **`text-overflow: ellipsis` a media palabra**: se acorta el texto en el servidor a una frase entera.
6. **Abrir el micrófono dos veces en iOS** corta el reconocimiento de voz.
7. **Animar `width`, `height`, `top`, `left`**: tirones. Solo `transform` y `opacity` (y `clip-path`
   y `filter` con medida).

## 14. Cómo se prueba antes de publicar

- Playwright recorre cada pantalla en varios tamaños (1440×900, 1280×720, 1024×768, 390×844, 360×740) y
  falla si hay scroll de página donde no debe, algo fuera de la pantalla, texto cortado o un botón
  principal tapado.
- Un recorrido como usuario nuevo (landing → registro → flujo principal), con ✓ o ✗ por paso.
- Mirar la animación correr de verdad: captura de video o DevTools con la CPU limitada 4×.

## 15. Decisión pendiente en cada proyecto: `prefers-reduced-motion`

En este proyecto la app **no** tiene reglas de `prefers-reduced-motion` (decisión del dueño: siempre en
movimiento); solo la landing lo respeta. Es una decisión de producto, no un estándar: en un proyecto
nuevo, lo recomendable es respetarlo (cambiar desplazamientos por fundidos).

## 16. Reglas para el agente

- Tokens primero: una curva y cuatro keyframes cubren el 90 %. No inventes otra curva por componente.
- El servidor pinta; el cliente solo donde hay interacción.
- El estado de navegación vive en la URL.
- Cada animación con su respaldo y con la página legible sin JavaScript.
- Prefijo propio en las clases de cada pantalla.
- No des una animación por buena sin verla correr en un teléfono o con Playwright.
