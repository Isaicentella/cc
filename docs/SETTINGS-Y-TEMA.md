# SETTINGS-Y-TEMA.md — cómo se diseña una página de configuración y cómo se hace el tema oscuro

Parte 1: Configuración (Ajustes). Parte 2: Tema claro, oscuro y automático.
Adáptalo a tu proyecto: los nombres de secciones son ejemplos de un producto real.

# PARTE 1 · CONFIGURACIÓN

## 1. Principios

1. **Lo mejor es no tener que configurar.** Cada ajuste es una decisión que el producto no tomó.
   Pon un buen valor por defecto y deja el ajuste para quien lo necesite.
2. **Separar Cuenta (la persona) de Ajustes (el negocio/espacio).** Son preguntas distintas:
   «¿quién soy?» y «¿cómo funciona mi espacio?».
3. **Agrupar por lo que la persona quiere hacer**, no por cómo está hecho el código.
4. **Cada ajuste dice qué cambia**, en una línea debajo, en palabras del usuario.
5. **Lo peligroso, al final y separado** (zona de peligro).
6. **Nada de un formulario gigante con un solo «Guardar» al fondo.**

## 2. Estructura que funciona

Pestañas (cada una con su ruta: `/ajustes`, `/ajustes/herramientas`…), no un scroll infinito:

| Sección | Qué va |
|---|---|
| **Tu negocio** | Nombre, a qué se dedica, datos que el producto usa (zonas, metas, comisión) |
| **Herramientas / Conexiones** | Cada integración con su estado, conectar, «Actualizar ahora», desconectar |
| **Procesos / Reglas** | Cómo trabaja el negocio (reglas de la casa, pasos), si el producto lo usa |
| **Acceso y pago** | Plan, precio, uso del mes con su barra, recibos, «Ya pagué» |
| **Cuenta** (menú del usuario) | Perfil, contraseña, este dispositivo, avisos, tema, privacidad, salir, eliminar |
| **Admin** (solo dueños) | Empresas, gastos, alertas del sistema; invisible para el resto |

- Las pestañas solo de admin no se esconden con CSS: el servidor no las pinta ni deja entrar a la ruta.
- En el teléfono las pestañas se deslizan de lado y cada campo va a todo lo ancho.

## 3. Cómo se guarda

- **Interruptores, selectores y chips: se guardan al instante**, con un aviso corto («Guardado»).
  Si es fácil de revertir, con «Deshacer».
- **Texto: botón «Guardar» por tarjeta**, arriba de la tarjeta (visible sin bajar), deshabilitado
  hasta que algo cambie. Nunca un único guardar para toda la página.
- **Validar en el servidor siempre**, aunque también valides en el navegador.
- **Edición en línea** para datos sueltos (tocar el valor, se vuelve campo, Enter guarda, Escape cancela).
- **Avisa al salir con cambios sin guardar** solo si de verdad hay riesgo de perder texto largo.

## 4. Dónde vive cada ajuste

| Tipo | Dónde | Por qué |
|---|---|---|
| De la persona en todos sus dispositivos (tono, trato, avisos) | Base de datos | La sigue a donde vaya |
| De este dispositivo (tema, vista por defecto, «recordar este dispositivo», tour visto) | Cookie | El servidor la lee: sin parpadeo |
| Del momento (pestaña abierta, filtro) | La URL (`?tab=`, `?filtro=`) | Se comparte, funciona Atrás |
| Conveniencias menores (un aviso cerrado) | localStorage | No importa si se pierde |
| Secretos (claves de API de integraciones) | Base de datos, **cifrados** (AES-256-GCM) | Nunca en texto plano, nunca de vuelta al navegador |

Truco útil: preferencias nuevas sin migración, como líneas «Etiqueta: valor» en una nota/JSON del
espacio, con valores por defecto en un solo lugar del código (`prefs()` devuelve todo ya resuelto).
Cuando se estabilizan, pasan a columnas.

## 5. Conexiones (integraciones)

Cada una en una tarjeta con:
- Nombre, para qué sirve en una línea y **estado en palabras**: Conectado · Por conectar · Necesita
  volver a conectar · Apagado.
- Cuándo se actualizó por última vez («hace 4 min»).
- Lo que trajo («Leí 61 conversaciones»), plegado.
- Acción principal (Conectar / Actualizar ahora) y lo demás en «⋯» (permisos extra, desconectar).
- **Pedir permisos por partes**: solo lo necesario al conectar; lo extra con «Activar …» cuando hace falta.
- Si el proveedor falla, una línea neutra al usuario y la alerta al equipo.
- **La fecha en que aceptó los términos**, visible.

## 6. Cuenta

- Perfil: nombre, teléfono, correo (solo lectura si es el login).
- Cambiar contraseña con la sesión abierta.
- **Este dispositivo**: «recordado» con «Olvidar».
- **Avisos**: qué recibe (resumen diario, recordatorios), con «Activar en este teléfono», «Probar» y
  «Desactivar». Los avisos se piden dentro del toque del usuario.
- **Cómo te habla el producto** (si hay IA o textos): breve/detallado, tú/usted, «lo que sabe de ti».
- **Tema** (ver parte 2).
- Ver el tour otra vez.
- Privacidad, exportar datos, términos.

## 7. Zona de peligro

- Separada visualmente, al final, color de advertencia (terroso, no rojo chillón).
- **Cerrar sesión** dice en una línea que no borra ni desconecta nada.
- **Desconectar una integración**: pantalla propia que explica qué pasa y deja elegir
  «borrar también lo leído» o «conservar».
- **Empezar de cero / Eliminar cuenta**: escribir el nombre exacto (o ELIMINAR) para confirmar, sin
  ventanas del navegador. Decir qué se borra y qué no. Terminar en una página pública que confirma, con
  los pasos que el usuario tenga que hacer afuera (por ejemplo, soltar el número en su teléfono).
- Si algo no se puede deshacer, dilo.

## 8. Errores comunes

- Ajustes que nadie usa (si nadie lo cambia en un mes, quítalo y deja el valor por defecto).
- Un guardar al fondo de una página larga.
- Mostrar un ajuste que no hace nada todavía (si existe pero no funciona, «Pronto», o no lo muestres).
- Pedir una clave secreta y mostrarla después.
- Mezclar lo de la persona con lo del negocio.
- Esconder cómo irse.

# PARTE 2 · TEMA OSCURO

## 9. Las tres opciones

**Claro · Oscuro · Automático** (Automático sigue al sistema y es el valor por defecto).
Un selector segmentado de tres en Cuenta y en el menú del usuario. Cambia al instante.

## 10. La arquitectura (sin parpadeo)

1. La elección se guarda en una **cookie** (`tema=light|dark|system`, un año).
2. El **layout del servidor la lee** y pone `data-theme="dark"` o `"light"` en `<html>`.
   Con «system» no pone nada: decide la media query.
3. Los colores son **tokens CSS**; el oscuro redefine los mismos tokens.

Así la primera pintura ya sale en el tema correcto (localStorage + script provoca un destello blanco).

```tsx
// app/layout.tsx (Next.js App Router)
import { cookies } from "next/headers";
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const t = (await cookies()).get("tema")?.value;
  const theme = t === "dark" || t === "light" ? t : undefined; // system → sin atributo
  return <html lang="es" data-theme={theme}><body>{children}</body></html>;
}
```

```tsx
// components/ThemeSwitch.tsx
"use client";
import { useState } from "react";
type T = "light" | "dark" | "system";
export function ThemeSwitch({ initial }: { initial: T }) {
  const [t, setT] = useState<T>(initial);
  const pick = (v: T) => {
    setT(v);
    document.cookie = `tema=${v}; path=/; max-age=31536000; samesite=lax`;
    const root = document.documentElement;
    if (v === "system") root.removeAttribute("data-theme"); else root.dataset.theme = v;
  };
  return (
    <div role="radiogroup" aria-label="Tema" className="seg">
      {(["light", "dark", "system"] as const).map((v) => (
        <button key={v} role="radio" aria-checked={t === v} onClick={() => pick(v)}>
          {v === "light" ? "Claro" : v === "dark" ? "Oscuro" : "Automático"}
        </button>
      ))}
    </div>
  );
}
```

## 11. Los tokens (la parte que importa)

```css
/* 1) Todos los tokens, en claro, en :root */
:root {
  --bg: #F5F5F5;        /* fondo general */
  --surface: #FFFFFF;   /* tarjetas */
  --ink: #0B0B0B;       /* texto principal */
  --muted: #6B6762;     /* texto secundario */
  --line: #D9D9D9;      /* bordes */
  --brand: #0B0B0B;     /* botón principal */
  --on-brand: #F4F2F0;  /* texto sobre el botón principal */
  --ok: #2E6544; --warn: #9C3D28; --attn: #5F4B00;
  --shadow: 11 11 11;   /* RGB sin comas para rgb(var(--shadow) / .2) */
  color-scheme: light;
}

/* 2) Oscuro por sistema, salvo que la persona eligió claro */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #111110; --surface: #1A1A19; --ink: #ECEAE6; --muted: #A8A49E;
    --line: #2E2D2B; --brand: #ECEAE6; --on-brand: #111110;
    --ok: #7CC79A; --warn: #F2A48C; --attn: #E6CF6E; --shadow: 0 0 0;
    color-scheme: dark;
  }
}

/* 3) Oscuro elegido a mano (mismos valores: así gana en los dos sentidos) */
:root[data-theme="dark"] {
  --bg: #111110; --surface: #1A1A19; --ink: #ECEAE6; --muted: #A8A49E;
  --line: #2E2D2B; --brand: #ECEAE6; --on-brand: #111110;
  --ok: #7CC79A; --warn: #F2A48C; --attn: #E6CF6E; --shadow: 0 0 0;
  color-scheme: dark;
}

body { background: var(--bg); color: var(--ink); }
```

Reglas:
- **Todo color existe primero en `:root`.** Un color definido solo dentro de `[data-theme]` no aplica
  con «Automático» (sin atributo): ahí nace el texto ilegible.
- **Los componentes solo usan tokens.** Cero hex sueltos en los componentes.
- **Tintes con `color-mix`** sobre los tokens, así cambian solos con el tema:
  `background: color-mix(in srgb, var(--ok) 14%, var(--surface));`
- **`color-scheme: dark`** hace que barras de scroll, campos y selectores nativos sigan el tema.
- Para generar los valores, una opción es Duplicar el bloque en un script de build; si no, mantén la
  copia del bloque 2 y 3 idéntica (un comentario «mantener igual» ayuda).

## 12. Cómo diseñar el oscuro (no es invertir)

- **Fondo casi negro, no negro puro** (#111 a #1A1A1A, con un leve tinte de la marca). Negro puro con
  texto blanco puro vibra y cansa.
- **Texto casi blanco** (#ECEAE6), no #FFF.
- **La profundidad se hace con superficies más claras, no con sombras.** Fondo < tarjeta < hoja/modal,
  cada nivel un poco más claro. Las sombras casi no se ven en oscuro.
- **Colores de estado más claros y menos saturados** que en claro (un verde de #2E6544 pasa a #7CC79A).
- **Acentos saturados se bajan** un poco: lo que brilla en claro grita en oscuro.
- **Si el botón principal es negro en claro, en oscuro se invierte** (claro con texto oscuro).
- **Contraste AA medido**: 4.5:1 para texto normal, 3:1 para texto grande y bordes de controles. Mídelo
  en los dos temas, no supongas.
- **Imágenes y logos:** ten dos versiones del logo (para fondo claro y oscuro) y muestra la que toca con
  CSS. Fotos: a veces conviene bajarles un poco el brillo en oscuro (`filter: brightness(.9)`).
- **Gráficas:** paleta propia por tema; las rejillas y vacíos salen de `--line`.
- **Texto sobre una superficie de marca fija** (una tarjeta destacada que es oscura en los dos temas):
  token propio que es claro en los dos (`--on-dark`).

## 13. Lo que se queda siempre en un tema

- Una landing o página de marca con diseño propio puede quedarse siempre clara: clase `.force-light`
  que redefine los tokens claros dentro de ese contenedor.
- Documentos para imprimir o PDF: siempre claros.
- Correos: siempre claros (los clientes de correo hacen lo suyo con el oscuro).

## 14. Transición al cambiar

```css
body, .card, .btn { transition: background-color .25s ease, color .25s ease, border-color .25s ease; }
```
Solo propiedades de color, cortas. No animes todo: el cambio de tema debe sentirse instantáneo.

## 15. Probar

- Las tres opciones × claro y oscuro del sistema = 6 combinaciones; las que importan:
  Automático con sistema oscuro, Claro con sistema oscuro, Oscuro con sistema claro.
- Playwright: `page.emulateMedia({ colorScheme: "dark" })` y poner la cookie, y captura cada pantalla.
- Busca en el CSS colores sueltos: `grep -nE "#[0-9a-fA-F]{3,6}|rgb\(" components/` fuera del archivo
  de tokens; cada uno es un bug potencial.
- Revisa campos, selects, scrollbars, el autocompletado del navegador y los focus rings.
- Recarga con cada tema: no debe haber destello.

## 16. Lista de revisión

1. ¿Cada ajuste tiene un buen valor por defecto y una línea que dice qué cambia?
2. ¿Cuenta separada de Ajustes del negocio?
3. ¿Se guarda al instante o por tarjeta, nunca al fondo de la página?
4. ¿Los secretos van cifrados y nunca vuelven al navegador?
5. ¿La zona de peligro está separada, explicada y con confirmación escrita?
6. ¿El tema se decide en el servidor (cookie → `data-theme`) sin destello?
7. ¿Todos los tokens nacen en `:root` y los componentes no tienen colores sueltos?
8. ¿Contraste AA medido en claro y en oscuro?
9. ¿Logo, gráficas y estados tienen su versión oscura?
