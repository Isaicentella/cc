@AGENTS.md

# CC (web)

CC = Common + Compliment: la técnica de encontrar algo en común con el cliente y hacerle un cumplido. También Closed Captions.

- Animaciones: sigue `ANIMATIONS.md`. Usa los tokens de movimiento de `src/app/globals.css` (`--dur-*`, `--ease-*`, `--distance-*`) y las clases `anim-*`; no crees curvas ni duraciones nuevas sin justificarlo.
- Estilo: paleta Cream `#eee8df`, Beige `#c4bcb0` y Deep Ocean `#2c365a` (clases `cream`, `beige`, `ocean`; los `zinc-*`, `black` y `white` ya están remapeados a la paleta en `globals.css`). Títulos en serif (`font-serif`, Instrument Serif). Logo: audífono en 1-bit dithering (`<Logo>`, imágenes con clase `pixelado`). Paneles `rounded-3xl`.
- Datos de prueba ficticios en `src/lib/demo.ts`. No usar datos reales de clientes sin permiso de Isai.

- Qué es CC (desde 12 dic 2026): un **Live AI Sales/Support Call Assistant**: asistente de IA en vivo para llamadas de ventas y soporte (no para llamadas en general). En español: «asistente de IA en vivo para llamadas de ventas y soporte». En textos públicos no escribir «call center». CC = Common + Compliment y Closed Captions. La app interna aún tiene textos de brokers por cambiar. Tres verbos: **escucha, ayuda y organiza**, todo en vivo. No decir «coach» ni «después de la llamada» en textos al usuario: las tareas son «tareas». Titular: «Resuelve mejor cada llamada.»
- Textos: sin nombres ni datos ficticios en la interfaz (placeholders genéricos: «Nombre», «Zona o barrio»). Subtítulos y etiquetas con mayúscula inicial. Lo que aún no existe se muestra con la etiqueta «Pronto».
- Perfil (menú): solo «Configuraciones» y «Cerrar sesión».
- Guías del dueño (léelas antes de tocar esas áreas): `docs/WEB-MOTION.md` (landing y movimiento, clases `lx-`), `docs/ONBOARDING.md`, `docs/SETTINGS-Y-TEMA.md` (tema por cookie `tema` + `data-theme`; tokens `--c-*` en `globals.css`; la landing y el login llevan `.tema-claro`), `docs/MOBILE-WEBAPP.md`.
- Plan de negocio: **beta privada y gratis** (desde 12 dic 2026). Sin precio ni registro abierto: la gente pide acceso en /beta e Isai aprueba en /solicitudes. La llamada de prueba sin cuenta está cerrada. Plan completo: `docs/BETA-Y-SALIDA-AL-MERCADO.md`.
