@AGENTS.md

# CC (web)

CC = Common + Compliment: la técnica de encontrar algo en común con el cliente y hacerle un cumplido. También CC porque acompaña al broker en sus llamadas.

- Animaciones: sigue `ANIMATIONS.md`. Usa los tokens de movimiento de `src/app/globals.css` (`--dur-*`, `--ease-*`, `--distance-*`) y las clases `anim-*`; no crees curvas ni duraciones nuevas sin justificarlo.
- Estilo: paleta Cream `#eee8df`, Beige `#c4bcb0` y Deep Ocean `#2c365a` (clases `cream`, `beige`, `ocean`; los `zinc-*`, `black` y `white` ya están remapeados a la paleta en `globals.css`). Títulos en serif (`font-serif`, Instrument Serif). Logo: audífono en 1-bit dithering (`<Logo>`, imágenes con clase `pixelado`). Paneles `rounded-3xl`.
- Datos de prueba ficticios en `src/lib/demo.ts`. No usar datos reales de clientes sin permiso de Isai.
