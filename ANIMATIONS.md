# ANIMATIONS.md — guía de animación para interfaces

Guía para que un agente (o una persona) anime bien una interfaz web o móvil. Regla general: la animación explica un cambio; si no explica nada, sobra.

## 1. Para qué se anima (y cuándo no)

Anima solo si cumple una de estas funciones:
1. **Continuidad:** mostrar de dónde viene y a dónde va algo (abrir una hoja, pasar de lista a detalle).
2. **Respuesta:** confirmar que el toque se recibió (botón presionado, casilla marcada).
3. **Estado:** indicar que algo carga, se guardó o falló.
4. **Atención:** señalar lo único que importa ahora. Máximo uno por pantalla.
5. **Carácter:** un momento de marca. Uno por flujo, no en cada pantalla.

No animes:
- Acciones que el usuario repite cientos de veces al día (la animación empieza a estorbar).
- Atajos de teclado y cambios pedidos con el teclado: deben ser instantáneos.
- Texto largo que la persona está leyendo.
- Todo a la vez: si todo se mueve, nada destaca.

## 2. Duraciones

| Qué | Duración |
|---|---|
| Respuesta a un toque (hover, pressed, switch) | 100–150 ms |
| Elementos pequeños (tooltip, menú, chip) | 150–200 ms |
| Elementos medianos (modal, hoja, tarjeta que se expande) | 200–300 ms |
| Pantalla completa o transición de página | 300–450 ms |
| Salidas | ~20–30 % más cortas que la entrada |
| Límite práctico de UI | 500 ms (más largo solo para ilustración o marca) |

Reglas:
- Mientras más grande el recorrido o el elemento, más larga la duración.
- La salida es más rápida que la entrada: lo que se va ya no interesa.
- En móvil las distancias son cortas: usa el lado bajo de cada rango.
- Si dudas, hazla más corta. Una animación lenta se siente como una app lenta.

## 3. Easing (curvas)

- **Entradas:** `ease-out` (rápido al inicio, frena al final). Es la curva por defecto de UI.
- **Salidas:** `ease-in` (acelera hacia afuera) o un ease-out corto.
- **Movimiento dentro de la pantalla (de A a B):** `ease-in-out`.
- **`linear`:** solo para progreso continuo, rotación de un spinner o cambios de color/opacidad muy cortos.
- Evita los `ease` y `ease-in-out` por defecto del navegador para entradas: se ven flojos.

Curvas útiles:

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);      /* entrada suave, "expo out" */
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-in: cubic-bezier(0.5, 0, 0.75, 0);
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);    /* Material 3 "emphasized" aproximado */
}
```

**Springs (resortes):** mejores que una curva cuando el movimiento responde a un gesto o puede interrumpirse, porque conservan la velocidad. Parámetros: `stiffness` (rigidez), `damping` (amortiguación), `mass`. Para UI seria usa poco o ningún rebote; el rebote marcado es para momentos de juego.

## 4. Qué propiedades animar (rendimiento)

- **Baratas (compositor, 60 fps):** `transform` (translate, scale, rotate) y `opacity`. Usa estas casi siempre.
- **Caras (layout):** `width`, `height`, `top`, `left`, `margin`, `padding`. Provocan recálculo en cada frame.
- **Medias (paint):** `box-shadow`, `background`, `border-radius`, `filter`, `backdrop-filter`. Con cuidado, y nunca en muchos elementos a la vez.

Técnicas:
- Para "animar el tamaño", anima `transform: scale()` o usa la técnica FLIP (ver §8).
- Alto automático en CSS: `grid-template-rows: 0fr → 1fr` con el hijo en `overflow: hidden`, o `interpolate-size: allow-keywords` donde exista.
- `will-change: transform` solo justo antes de animar y quítalo después; usarlo en todo gasta memoria.
- Meta: 16.7 ms por frame (60 fps). Prueba con la CPU limitada 4× en DevTools y en un teléfono real de gama media.
- No animes `blur` grande ni sombras enormes en móvil.

## 5. CSS: transiciones y keyframes

```css
/* Transición: entre dos estados */
.button {
  transition: transform 120ms var(--ease-out), background-color 120ms linear;
}
.button:active { transform: scale(0.97); }

/* Keyframes: secuencias o entradas */
@keyframes fade-up {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: none; }
}
.card { animation: fade-up 240ms var(--ease-out) both; }

/* Cascada (stagger) */
.card:nth-child(1) { animation-delay: 0ms; }
.card:nth-child(2) { animation-delay: 40ms; }
.card:nth-child(3) { animation-delay: 80ms; }
```

Reglas:
- Nunca `transition: all`: lista las propiedades.
- `animation-fill-mode: both` (o `backwards`) para que el elemento no parpadee antes del delay.
- Distancias pequeñas: 4–16 px de desplazamiento y escalas de 0.95–0.98. Entradas desde `scale(0)` se ven baratas.
- Stagger: 20–50 ms entre elementos, y limita el total (que la lista entera entre en menos de ~400 ms).
- Anima la entrada con `@starting-style` y `transition-behavior: allow-discrete` para elementos que pasan de `display: none` (popover, dialog) en navegadores que lo soportan.

Otras piezas modernas:
- **View Transitions API:** `document.startViewTransition(() => actualizarDOM())` hace un fundido entre estados; `view-transition-name` en un elemento lo "transporta" entre vistas.
- **Animaciones ligadas al scroll:** `animation-timeline: scroll()` o `view()`, sin JavaScript. Da siempre un respaldo.
- **`linear()`:** permite aproximar un spring en CSS puro.

## 6. JavaScript: Web Animations API

```js
const anim = el.animate(
  [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
  { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
);
await anim.finished;   // encadenar
anim.cancel();         // interrumpir
anim.reverse();        // devolver
```

- Usa `requestAnimationFrame` solo para lo que no se puede declarar (canvas, física propia). Nunca `setInterval` para animar.
- Lee el layout (getBoundingClientRect) antes de escribir estilos; no mezcles lecturas y escrituras en un bucle (layout thrashing).
- Pausa lo que no se ve: `IntersectionObserver` y `document.visibilitychange`.

## 7. React

- **Motion (antes Framer Motion):**

```jsx
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: 4 }}
  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
/>
```
  - `AnimatePresence` para animar la salida de lo que se desmonta.
  - `layout` / `layoutId` para animar cambios de posición y tamaño y transiciones compartidas.
  - `whileTap={{ scale: 0.97 }}` para la respuesta al toque.
  - Springs: `transition={{ type: 'spring', stiffness: 400, damping: 30 }}`.
- Sin librería: clases CSS + `data-state` (así lo hacen Radix y shadcn).
- No guardes en estado de React valores que cambian en cada frame: usa motion values o refs.
- Componentes que ya resuelven bien su animación: Sonner (toasts), Vaul (hojas inferiores), cmdk (paleta de comandos), NumberFlow (números).

## 8. Patrones que funcionan

- **Botón:** `scale(0.97)` al presionar, 100–150 ms. Estado de carga dentro del mismo botón, sin cambiarle el ancho.
- **Modal / diálogo:** fondo con fundido (150–200 ms); el panel entra con opacidad + `scale(0.96 → 1)` o sube 8–16 px. Sale más rápido.
- **Hoja inferior (móvil):** sube desde abajo con spring, sigue el dedo, se puede soltar a medio camino y respeta la velocidad del gesto.
- **Menú / popover / tooltip:** nace desde su disparador (`transform-origin` hacia el botón), 120–180 ms. Tooltip con retraso al aparecer (~300–500 ms) y sin retraso entre tooltips vecinos.
- **Listas:** entrada en cascada solo la primera vez; al agregar o quitar un elemento, los demás se reacomodan (FLIP o `layout`).
- **FLIP (First, Last, Invert, Play):** mide la posición inicial, aplica el cambio, mide la final, invierte con `transform` y anima a cero. Así un cambio de layout se anima solo con `transform`.
- **Lista → detalle:** el elemento tocado se convierte en la cabecera del detalle (elemento compartido).
- **Acordeón:** alto con `grid-template-rows`, contenido con fundido leve; el ícono rota 180°.
- **Toasts:** entran desde el borde más cercano, se apilan, se pueden deslizar para cerrar y se pausan al pasar el cursor.
- **Carga:** esqueletos (skeleton) con un brillo suave en vez de spinners para contenido; spinner solo para acciones cortas. Si algo tarda menos de ~300 ms, no muestres indicador.
- **Números:** cuenta o rueda de dígitos al cambiar (con `font-variant-numeric: tabular-nums` para que no bailen).
- **Éxito:** check que se dibuja (`stroke-dashoffset`) + vibración corta en móvil.
- **Error:** sacudida horizontal corta (3–4 oscilaciones, ~300 ms) + mensaje. No solo color.
- **Scroll:** revelar una vez al entrar al viewport; nada de parallax pesado ni secuestrar el scroll.
- **Deshacer:** la acción se ve hecha al instante (UI optimista) y un toast con "Deshacer" durante unos segundos.

## 9. Gestos e interrupción

- Toda animación debe poder **interrumpirse**: si el usuario toca a mitad de camino, responde desde donde está, no esperes a que termine.
- Lo que se arrastra sigue al dedo 1:1; al soltar, continúa con la velocidad del gesto (spring).
- Resistencia elástica en los límites (rubber band) en vez de un tope seco.
- No bloquees la entrada mientras algo se anima.
- Los gestos nunca son la única vía: siempre hay un botón equivalente.

## 10. Accesibilidad

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- Mejor que apagar todo: cambia movimiento por fundido (quita desplazamientos, zoom y parallax; conserva opacidad).
- Nada parpadea más de 3 veces por segundo.
- Lo que se mueve solo por más de 5 segundos necesita pausa.
- La animación nunca es el único portador de información: acompáñala de texto o ícono.
- El foco del teclado se mueve al contenido nuevo (modal, hoja) y vuelve al cerrar.
- En iOS respeta "Reducir movimiento" (`UIAccessibility.isReduceMotionEnabled` / `@Environment(\.accessibilityReduceMotion)`).

## 11. Móvil nativo

**SwiftUI**
```swift
withAnimation(.spring(response: 0.35, dampingFraction: 0.85)) { isOpen.toggle() }
Text("Hola").transition(.move(edge: .bottom).combined(with: .opacity))
.matchedGeometryEffect(id: "card", in: namespace)   // elemento compartido
.sensoryFeedback(.success, trigger: saved)          // háptica
.contentTransition(.numericText())                  // números
```
- Prefiere springs (`.snappy`, `.smooth`, `.bouncy`) a curvas fijas.
- `PhaseAnimator` y `KeyframeAnimator` para secuencias.
- Live Activities y Dynamic Island: transiciones cortas y contenido que cambia con `contentTransition`.

**React Native / Expo**
- Reanimated (corre en el hilo de UI) + Gesture Handler. No animes con `setState`.
- `useSharedValue`, `useAnimatedStyle`, `withSpring`, `withTiming`; `entering`/`exiting` y `layout` para listas.

**Háptica:** acompaña los momentos clave (éxito, error, selección, límite alcanzado). Corta y escasa.

## 12. Lottie, Rive y video

- **Lottie:** animaciones vectoriales exportadas de After Effects. Buenas para ilustración y estados vacíos; pesan y no son interactivas por sí solas.
- **Rive:** animación interactiva con máquina de estados; más liviana en ejecución.
- **Video/GIF:** último recurso para UI; usa `<video muted playsinline>` en bucle en vez de GIF.
- Úsalos para carácter (onboarding, éxito, vacío), no para la mecánica de la interfaz.

## 13. Errores comunes

- Animar todo, o animar al cargar cada pantalla.
- Duraciones largas (> 500 ms) en acciones frecuentes.
- `transition: all` y animar `width/height/top/left`.
- Rebote exagerado en una app seria.
- Entradas desde muy lejos o desde `scale(0)`.
- Misma duración para entrar y salir.
- Animaciones que bloquean la interacción o no se pueden interrumpir.
- Spinners para cargas de 100 ms (parpadeo).
- Ignorar `prefers-reduced-motion`.
- Diferentes curvas y duraciones en cada componente: define tokens y úsalos.
- Layout que salta al terminar la animación (reserva el espacio).

## 14. Sistema de tokens sugerido

```css
:root {
  --dur-instant: 100ms;
  --dur-fast: 150ms;
  --dur-base: 220ms;
  --dur-slow: 320ms;
  --dur-page: 420ms;
  --ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-exit: cubic-bezier(0.5, 0, 0.75, 0);
  --ease-move: cubic-bezier(0.65, 0, 0.35, 1);
  --distance-sm: 4px;
  --distance-md: 8px;
  --distance-lg: 16px;
  --press-scale: 0.97;
}
```

Un solo juego de tokens para toda la app. Si un componente necesita algo distinto, justifícalo.

## 15. Lista de revisión antes de dar por buena una animación

1. ¿Qué explica? (continuidad, respuesta, estado, atención o carácter)
2. ¿Dura lo mínimo necesario? Prueba a la mitad de la duración.
3. ¿Usa solo `transform` y `opacity`?
4. ¿La salida es más corta que la entrada?
5. ¿Se puede interrumpir y no bloquea toques?
6. ¿Va a 60 fps en un teléfono de gama media, con la CPU limitada?
7. ¿Funciona con "reducir movimiento"?
8. ¿Usa los tokens del sistema?
9. Vista 20 veces seguidas, ¿sigue sin molestar?
10. ¿Hay más de un elemento llamando la atención a la vez? Quita uno.

## 16. Cómo debe trabajar el agente con esto

- Antes de animar, di en una línea qué función cumple la animación.
- Empieza sin animación; agrégala donde un cambio se sienta brusco.
- Propón primero la versión más sobria; lo llamativo solo en un momento del flujo.
- Prueba en el dispositivo o en el navegador con captura de video o throttling; no des por buena una animación sin verla correr.
- Si el proyecto ya tiene tokens o una librería de movimiento, úsalos antes de crear otros.
