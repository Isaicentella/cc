# MOBILE-WEBAPP.md — la versión de teléfono de una web app, y lo que necesita una startup

Parte 1: la web en el teléfono. Parte 2: PWA (instalable, avisos). Parte 3: lo necesario para que
una web app sea un producto de startup. Adáptalo a tu uso.

# PARTE 1 · LA WEB EN EL TELÉFONO

## 1. La regla de producto

- **En el teléfono, lo esencial; en la computadora, el detalle.** La persona usa el teléfono en el carro,
  caminando, entre dos cosas: quiere ver cómo va, qué le toca y hacerlo rápido.
- **Una web bien hecha, no una imitación de app.** Una columna, enlaces y botones normales, poco cromo
  fijo. Nada de barras flotantes, botones redondos flotantes ni carruseles como única vía.
- **Una pantalla = una cosa.** El detalle va en hojas desde abajo, plegables o «⋯ Más».
- **Divulgación progresiva:** 3 o 4 datos a la vista, lo demás a un toque.
- **UNA acción o dato fuerte por pantalla** (60 % aire, 30 % contenido neutro, 10 % acento).
- **Mismos datos, distinta presentación:** la lógica vive una vez en el servidor; el CSS decide qué se ve
  por tamaño. No dupliques lógica por dispositivo.

## 2. Breakpoints y layout

- Diseña primero para 360–390 px de ancho y luego agranda.
- Un corte principal (por ejemplo ≤ 860 px = teléfono) y algunos de ajuste fino, no diez.
- Prueba en: 360×740, 375×667, 390×844, 393×760 (con la barra del navegador), 1024×768, 1280×720, 1440×900.
- **Alto:** `100dvh`, no `100vh` (la barra del navegador lo rompe). En teléfonos bajos (≤ 700–760 px de
  alto) esconde lo secundario con media queries de alto.
- **Nada se corre de lado:** `html, body { overflow-x: clip; }`. Cuidado con márgenes negativos y
  elementos con `min-width` fijo: un carrusel con margen negativo movía toda la página en iPhone.
- Rejillas con `minmax(0, 1fr)` para que un texto largo no ensanche la columna; `min-width: 0` en hijos
  de flex/grid con texto.
- `env(safe-area-inset-*)` con `viewport-fit=cover` para el notch y la barra de inicio.

## 3. Viewport y comportamiento táctil

```tsx
// app/layout.tsx
export const viewport = {
  width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false,
  viewportFit: "cover", interactiveWidget: "resizes-content",
};
```
- `maximum-scale=1` evita el zoom al tocar; ojo, también bloquea el pellizco (decisión de accesibilidad:
  si tu público lo necesita, no lo bloquees).
- **Toda caja de texto a 16 px o más:** con menos, iOS hace zoom al enfocarla.
- `touch-action: manipulation` quita la espera del doble toque.
- `-webkit-tap-highlight-color: transparent` y un estado `:active` propio (`scale(0.97)`).

## 4. El teclado del iPhone

El teclado tapa lo que está fijo abajo. Solución:

```ts
const vv = window.visualViewport;
const sync = () => {
  const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  document.documentElement.style.setProperty("--kb", `${kb}px`);
  document.documentElement.style.setProperty("--vvh", `${vv.height}px`);
};
vv.addEventListener("resize", sync); vv.addEventListener("scroll", sync);
```
```css
.sheet { bottom: var(--kb, 0px); max-height: calc(var(--vvh, 100dvh) - 24px); }
```

## 5. Toques, tipografía, íconos

- Toques de **44 px mínimo**; el principal de 56 px.
- **Máximo 3 tamaños de letra por pantalla** (por ejemplo 28 / 17 / 15 px). Jerarquía con peso y color.
- Sin etiquetas chiquitas en mayúsculas en el teléfono: se leen mal.
- Cada ícono con su palabra («Menú», «Cerrar», «Más»).
- Sin etiquetas que sobran (si se ve un teléfono, no hace falta «Teléfono:»).
- **Nunca cortar texto con «…» de CSS a media palabra:** acórtalo en el servidor a una frase entera y deja
  el texto completo en `title`.

## 6. Navegación en el teléfono

- Arriba una línea limpia: la marca, una acción y «Menú». El menú abre a pantalla completa con filas de
  52 px y letra de 17 px; «Menú» pasa a «Cerrar». Tocar un enlace lo cierra siempre (aunque no cambie la ruta).
- Pestañas que se deslizan de lado, sin cortarse.
- Botón Atrás del navegador funciona porque el estado vive en la URL.
- Lo que va abajo fijo, solo si es la acción principal de esa pantalla, y con fondo sólido hasta el borde
  seguro.

## 7. Hojas desde abajo (sheets)

- Se montan en `<body>` (portal), con su propio scroll interno.
- Se cierran con «Cerrar», tocando fuera o con Escape.
- Contenido arriba que baja por dentro; **botones pegados abajo, siempre visibles**.
- Si hay una línea que impide la acción («completa lo que está entre corchetes»), va encima de los botones,
  nunca tapada.
- Suben sobre el teclado (`--kb`).
- Fondo oscurecido detrás.

## 8. Listas y acciones

- Una fila por cosa, sin acciones repetidas en cada fila: un círculo de «Hecho» (44 px) y lo demás en su hoja.
- Deslizar: derecha = hecho, izquierda = después. Empieza solo si va 12 px más de lado que hacia abajo
  (no pelea con el scroll). **Nunca la única vía**: también hay botón.
- Marcar con **UI optimista + deshacer 5 s**; vibración corta (`navigator.vibrate(10)`, si existe).
- Al marcar, la siguiente se resalta y la página baja lo justo (`scroll-margin` para no quedar debajo de
  lo fijo).
- Estados vacíos con frase, ícono y una acción (el «momento de paz»: «Todo listo hasta las 4:00 p. m.»).

## 9. Enlaces a apps del teléfono

- Llamar: `tel:+50760000000`.
- WhatsApp: `https://wa.me/<número>?text=<texto codificado>` (los saltos de línea como `%0A`).
  En Android, para forzar WhatsApp Business:
  `intent://send/?phone=<n>&text=<t>#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=<wa.me…>;end`
  (sin `target="_blank"`). En iPhone no hay forma fiable de elegir Business: usa `wa.me`.
- Mapas: `https://www.google.com/maps/search/?api=1&query=<dirección>`.
- Copiar: `navigator.clipboard.writeText` dentro del toque, con respaldo de seleccionar el texto.

## 10. Voz y medios

- Dictado: `webkitSpeechRecognition` existe en Safari iOS, pero **no funciona en la app instalada en la
  pantalla de inicio** (bug conocido de WebKit). Respaldo: enfocar la caja para que salga el teclado y
  decir «usa el micrófono del teclado».
- En Safari, sin `continuous` (repite resultados); arma el texto de cero en cada resultado.
- No abras el micrófono dos veces (medir volumen + reconocer): iOS corta el reconocimiento.
- Fotos: `<input type="file" accept="image/*">`; comprime en el navegador (lado mayor 1280 px, JPEG 0.7)
  antes de subir.

## 11. Rendimiento en el teléfono

- Componentes de servidor por defecto: menos JavaScript.
- Imágenes con `next/image` (tamaños por ancho, lazy).
- No precargues enlaces a páginas caras (`prefetch={false}`).
- Anima solo `transform` y `opacity`; prueba con la CPU limitada 4×.
- Fuentes con `next/font` (sin saltos de diseño).
- Mide con Lighthouse en modo móvil y con un teléfono de gama media real.

# PARTE 2 · PWA (que se instale y avise)

## 12. Instalable

- `app/manifest.ts`: `name`, `short_name`, `start_url` (la pantalla principal, no la landing),
  `display: "standalone"`, `background_color`, `theme_color`, íconos 192, 512 y **maskable**.
- `app/apple-icon.png` (180×180, con fondo; iOS no usa transparencia).
- Un **service worker** mínimo (`public/sw.js`). No caches páginas con datos de la persona si no vas a
  manejar bien la invalidación: es fuente de bugs. Úsalo para avisos y, si quieres, una página sin conexión.
- El middleware no debe pedir sesión para `manifest.webmanifest`, `sw.js`, íconos ni `/brand/`.
- **Instalar:** Android dispara `beforeinstallprompt` → guárdalo y ofrece un botón «Instalar».
  iPhone no tiene evento: explica «Compartir › Agregar a inicio». Muestra la sugerencia solo en el
  teléfono, una vez, y con «×».
- Detecta si ya está instalada: `matchMedia("(display-mode: standalone)").matches` o
  `navigator.standalone` en iOS.

## 13. Avisos push (Web Push)

- Llaves **VAPID** (`npx web-push generate-vapid-keys`): la pública en el cliente, la privada solo en el
  servidor. Si cambian, cada teléfono tiene que volver a activarlos.
- **iPhone solo avisa si la web está instalada** en la pantalla de inicio (iOS 16.4+). Dilo en una línea.
- **El permiso se pide dentro del toque** («Activar avisos»), con el porqué, nunca al cargar.
- Guarda la suscripción en el servidor (solo de servicios push conocidos); un 404/410 al enviar = borrar
  ese dispositivo.
- Manda un aviso de prueba al activar («Listo: te avisaré aquí»).
- **Reglas de cortesía:** horas de silencio (nada de noche), freno por llave (la misma cosa no más de una
  vez cada X horas), juntar varios en uno, y solo lo que pide acción. Cada aviso abre su pantalla exacta
  (`url` en los datos) y puede poner la cifra en el ícono (`setAppBadge`).
- Los avisos dicen **quién, qué y qué hacer**, completos; no frases vagas.
- Un ajuste para apagarlos por tipo.

## 14. ¿Y una app nativa?

- La web es para todos y se publica al instante. Si un día necesitas tienda, avisos más fiables en iPhone
  o acceso nativo, la vía corta es **Expo (React Native) con un WebView** de la misma web + avisos de Expo +
  enlaces nativos (tel, WhatsApp, mapas) + Atrás de Android. Así cada cambio de la web ya está en la app.
- Si tocas la app nativa: `npx tsc --noEmit`, `npx expo-doctor`, y publica con `eas update`
  (o `eas build` si cambia algo nativo). Exclúyela del build de la web.
- Hasta que sea necesario: **quédate en web app**.

# PARTE 3 · LO NECESARIO PARA UNA WEB APP DE STARTUP

## 15. El stack mínimo

| Pieza | Elección típica | Nota |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Servidor y cliente en un repo |
| Hosting | Vercel | Push a `main` = publicado; vistas previas por rama |
| Base de datos | Postgres (Supabase) | Local: Postgres embebido (PGlite) sin instalar nada |
| Login | Supabase Auth (correo + Google) | `@supabase/ssr`, sesión en cookies |
| Migraciones | Archivos SQL numerados, una sola fuente | Primero la migración, después el código |
| Correo | Un proveedor transaccional | Recuperar contraseña, invitaciones |
| Pagos | Stripe (o manual al inicio) | Ver §19 |
| IA | API con presupuesto y topes | Ver §20 |
| Errores | Un servicio de reporte de errores + logs | Ver §22 |

## 16. Seguridad desde el día uno

- **Toda consulta parte del espacio/empresa de la sesión.** Nunca confíes en un id que manda el cliente.
- Si usas Supabase: **RLS activo** en todas las tablas. Si solo entra el servidor, RLS sin políticas
  bloquea la API pública.
- Secretos en variables de entorno del hosting; `.env.local` en `.gitignore`; nada secreto con
  `NEXT_PUBLIC_`.
- Secretos de usuarios (claves de integraciones) **cifrados** en la base.
- Valida y limita todo lo público: formularios con campo trampa y límite por IP.
- Webhooks firmados (HMAC) y validados.
- Escapa lo que viene de afuera; nunca HTML crudo de usuarios.
- **Falla cerrado:** si falta la configuración de login en producción, la app no abre.
- Admins por lista de correos en una variable de entorno, revisada en el servidor.

## 17. Cuentas y ciclo de vida

- Registro (con invitación o lista de espera en beta), login, recuperar contraseña, «recordar este
  dispositivo», Google.
- Onboarding (ver ONBOARDING.md).
- **Salir en orden:** desconectar integraciones, eliminar cuenta (borra datos en cascada y el usuario del
  sistema de login), página pública de confirmación.
- Términos y privacidad con **versión**; si cambian de fondo, se vuelven a aceptar. Que los revise un abogado.

## 18. Datos y operación

- Fechas guardadas en UTC, mostradas en la zona del usuario, con palabras («el 17 nov a las 3:37 p. m.»).
- Tareas programadas (cron) con un secreto y con **reclamo atómico** (`update … returning`) para que dos
  corridas no hagan lo mismo.
- Trabajo largo fuera de la respuesta (`after()`, colas) con un «turno» para no procesar dos veces.
- **Archivar, no borrar:** estados (`descartado`, `archivado`) en vez de `DELETE`.
- Respaldos automáticos de la base.

## 19. Cobro

- Al inicio puede ser manual (transferencia, «Ya pagué» que confirma un admin). Cuando haya volumen,
  Stripe Checkout + webhooks.
- Estados claros: prueba · al día · por vencer · vencido (con días de gracia) · en pausa.
- En pausa: se ve todo, pero lo caro se detiene, y un aviso de una línea dice cómo resolverlo.
- **El precio vive en un solo lugar del código**; landing, onboarding, términos y facturación lo leen de ahí.
- Recibos imprimibles.

## 20. Si usas IA

- Registra cada llamada con su costo por cliente.
- **Topes por cliente** (día, semana, mes) y **tope global** de la plataforma.
- Modelos baratos para tareas masivas, el fuerte solo cuando hace falta.
- Caché de prompts: lo estable primero, lo que cambia al final.
- Si la API se cae o se queda sin saldo: una línea neutra al usuario, alerta al equipo, y los trabajos
  pendientes se quedan en cola (no se marcan hechos).
- Modo de prueba con respuestas falsas para desarrollar sin gastar.

## 21. Feedback de usuarios

- «Reportar un problema» en el menú: tipo (error, idea, confuso), texto, captura opcional, la página de
  donde vino. Sin IA.
- Confirmación honesta («El equipo lo revisa y te avisamos»), lista de «lo que has reportado» con estado,
  y aviso cuando se resuelve.
- Panel de admin para verlas y cambiar el estado.

## 22. Monitoreo

- Errores del servidor y del navegador reportados a un servicio.
- **Salud de integraciones:** revisa cada hora que el proveedor siga entregando datos; si no, alerta al
  equipo antes de que el usuario lo note.
- Panel de admin con: gasto, empresas, alertas («sin datos nuevos desde…»), pagos por confirmar.
- `app/error.tsx` nunca en blanco.

## 23. Calidad antes de publicar

- `typecheck` + `build` + un **recorrido automático** del usuario nuevo (Playwright) en teléfono y
  computadora.
- Auditoría de pantallas en varios tamaños: sin scroll de lado, nada cortado, botón principal visible.
- Prueba como usuario normal: mala señal, letra grande del sistema, doble toque en «Guardar», volver atrás
  a mitad de un flujo, nombres largos o con apóstrofo, girar el teléfono, otra zona horaria, una foto
  grande del iPhone, modo oscuro.

## 24. Landing, SEO y medición

- Landing: una promesa, el dolor, cómo funciona (con la app real), prueba, y UNA acción
  («Solicitar acceso» / «Empezar»). Sin cifras ni clientes inventados; sin logos de terceros sin permiso.
- `metadata` por página (título, descripción, Open Graph con imagen), `sitemap.ts`, `robots.ts`.
- Dominio propio, `www` oficial y el otro redirige.
- Analítica de producto (eventos clave: registro, paso del onboarding, primer valor, retención día 1 y 7).
  Respeta la privacidad: nada de datos personales en los eventos.

## 25. Cómo trabajar (startup)

- Publica pequeño y seguido; cada push es una versión.
- Un problema, un usuario, un hábito. Mira a usuarios reales usarla.
- Mide lo que hacen, no lo que dicen.
- Retención antes que crecimiento.
- Lo que nadie usa, se borra.
- Documenta las decisiones en el repo (un archivo de guía técnica que el agente lee al empezar).

## 26. Lista de revisión de la versión de teléfono

1. ¿Cabe en 360 px sin moverse de lado?
2. ¿Una cosa por pantalla y una acción principal visible sin bajar?
3. ¿Cajas de texto a 16 px+ y toques de 44 px+?
4. ¿Las hojas y barras suben sobre el teclado?
5. ¿Ningún texto cortado con «…» a media palabra?
6. ¿Gestos con su botón equivalente?
7. ¿Instalable (manifest, íconos, maskable) y con avisos pedidos en el toque?
8. ¿Funciona Atrás y recargar en cada pantalla?
9. ¿Probado en un teléfono real?
