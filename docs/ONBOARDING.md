# ONBOARDING.md — cómo se diseña y se construye una bienvenida

El onboarding no es un tour ni un formulario: es el camino más corto entre «me registré» y
«ya vi que esto me sirve». Todo lo que no acorta ese camino, sobra.

## 1. La meta: el primer momento de valor

- Define en una frase el momento en que la persona entiende el producto («veo mi WhatsApp ordenado
  como un CRM»). Ese es el destino del onboarding.
- Mide el tiempo hasta ese momento. Cada paso, campo o pantalla que lo alarga tiene que justificarse.
- Un solo hábito, un solo problema: el onboarding enseña UNA cosa, la función estrella.

## 2. Principios

1. **Mostrar antes de pedir.** Primero se ve el producto funcionando (una demo de 3 segundos), después
   se pide algo.
2. **Pedir solo lo que cambia lo que la persona ve.** Si un dato no cambia la primera pantalla, se pide
   después, dentro del producto.
3. **Chips de un toque, no formularios.** Preguntas con 3 o 4 opciones; cada respuesta dice en una línea
   qué arma («Alquileres → te armo el embudo de alquiler»).
4. **Una pantalla = una decisión.** Cabe sin bajar, en el teléfono primero.
5. **Se puede saltar y se puede volver.** «Saltar por ahora» discreto; cada paso tiene su dirección.
6. **La acción principal, grande y única.** Lo demás (alternativas, detalle) pequeño o plegado.
7. **Nunca un callejón sin salida.** Si la conexión falla o tarda, la persona igual entra al producto.
8. **Sin IA ni llamadas caras en la bienvenida** si se puede evitar: tiene que ser instantánea.

## 3. La estructura que funciona (4–5 pasos)

| Paso | Qué hace | Detalle |
|---|---|---|
| 1. Qué es | La función estrella en 3 s + el nombre | Demo animada en CSS, titular de una línea, 1–2 campos |
| 2. Tú / tu negocio | 1–2 preguntas con chips | La respuesta instala una plantilla: la app ya no está vacía |
| 3. Conectar | La integración que da el valor | Un botón grande; los pasos y avisos plegados |
| 4. Elegir | Qué entra y qué no (privacidad) | Un interruptor por elemento; control = confianza |
| 5. Listo | Cifras reales de lo que ya se armó | Una nota humana del fundador y «Entrar» |

- Una barra de avance fina arriba; se llena con `transform: scaleX()`.
- Los pasos viven en la URL (`?paso=2`): funciona Atrás, recargar y compartir el enlace a soporte.
- Avanzar desliza hacia un lado y volver hacia el otro (view transitions): la dirección orienta.
- La app real se ve desenfocada detrás de la tarjeta: promete lo que viene.

## 4. El paso de conectar (el más difícil)

Es donde más gente se cae. Lo que aprendimos con un usuario real:

- **Explica de quién es la pantalla a la que lo mandas.** El usuario no sabía que WhatsApp es de Meta y
  se asustó al salir de la app. Una pantalla de paso dice: «Vas a Meta. Vuelves solo aquí».
- **Di qué necesita ANTES de empezar** (la app correcta, la cuenta con permisos), destacado.
- **Adelanta las trampas del flujo ajeno.** Si el tercero muestra una opción equivocada o pide un método
  de pago que no hace falta, dilo antes y repítelo en la pantalla de paso: «toca Omitir», «si te pide un
  código por SMS, cierra: ese no es el camino».
- **Arriba solo lo necesario:** dos líneas, la casilla de términos y el botón (56 px). Los 4 pasos con
  su tiempo («4 pasos, 2 min») van plegados en «Ver cómo se hace».
- **Sellos de confianza en texto:** conexión oficial · tus datos siguen en tu teléfono · nada se envía
  sin tu toque · desconectas cuando quieras. Sin logos de terceros que no tengas permiso de usar, y sin
  sugerir una alianza que no existe.
- **Consentimiento explícito:** casilla sin marcar = botón deshabilitado, y el servidor lo vuelve a
  revisar. Guarda la versión de los términos y la fecha; si cambian, se piden otra vez.
- **Cada error del tercero, con su mensaje en palabras** y qué hacer. Nunca el código crudo.
- **Protege el retorno:** un valor de un solo uso en una cookie al salir, validado al volver.

## 5. La espera después de conectar

Los datos casi nunca llegan al instante. La espera es parte del onboarding:

- **Progreso con datos reales:** «Leí 23 de 61 conversaciones · 14 clientes y 5 propietarios hasta ahora».
  Nunca una barra falsa.
- **Estados en palabras:** «Recibiendo tu historial…» → «Tu espacio se está armando» → «Listo: está al día».
- **Deja entrar mientras tanto.** La barra de progreso sigue en una línea dentro del producto.
- **Se actualiza sola** (consulta cada 15 s con la pestaña visible); sin JavaScript se ve quieta pero cierta.
- **Si algo falla del lado del proveedor, el usuario ve un estado neutro** («Importando… lo nuevo ya entra
  solo») y el equipo recibe la alerta. El usuario no puede arreglarlo: no le pidas reconectar ni le
  muestres un error que no entiende.
- **Di plazos honestos:** «puede tardar hasta 24 h» es mejor que un spinner eterno.

## 6. Nunca una app vacía

- La respuesta del paso 2 instala una **plantilla** (listas, etapas, columnas) para su tipo de negocio.
- Cada estado vacío lleva una frase, un ícono y UNA acción.
- Lo que falta se junta en un solo lugar («Lo que falta (3)»), cada cosa con su arreglo de un toque.
  No se reparte en avisos por toda la app.

## 7. Onboarding progresivo (después de la bienvenida)

- **Primeros pasos:** lista corta (3–4) que **se marca sola** cuando la persona hace cada cosa, se puede
  cerrar con «×» y desaparece al completarse. Sin ventanas emergentes.
- **Tour:** máximo 5 pasos, señala lo REAL de la pantalla con un hueco sobre fondo oscurecido.
  Siguiente, Atrás, Saltar, Escape. Sale solo la primera vez por dispositivo (cookie) y se puede volver
  a ver desde el menú. Si no encuentra el elemento, la tarjeta va al centro; nunca se rompe. Texto
  distinto para teléfono cuando cambia el gesto. Va encima de todo para que siempre se pueda cerrar.
- **Lo que falta saber se pregunta en contexto**, cuando hace falta («Falta tu meta del mes · Dímela»),
  no en la bienvenida.
- **Avisos al teléfono:** se piden dentro del producto, con el porqué y en el momento en que sirven,
  dentro del toque del usuario (iOS lo exige). En iPhone la web solo avisa si está instalada en la
  pantalla de inicio: explícalo en una línea.

## 8. Acceso y registro

- Ofrece entrar con Google además de correo y contraseña.
- «Recordar este dispositivo»: al volver, «Hola de nuevo, Ana» y solo la contraseña.
- En beta privada: formulario corto de solicitud (nombre, correo, WhatsApp, a qué se dedica), con campo
  trampa para bots y límite por IP; el enlace de invitación llena el código solo.
- El precio, en una línea y en un solo lugar del código; todos los textos lo leen de ahí.
- Si exiges confirmar el correo, que no bloquee a quien ya invitaste.

## 9. Texto

- Titulares cortos y concretos: lo que la persona gana, no lo que la app «es».
- De tú (o de usted, pero uno solo), sin jerga: si usas un término propio, explícalo en un «?».
- Botones con verbo y destino: «Conectar con Meta», «Entrar a mi espacio». Nunca «Continuar» a secas
  cuando se puede decir a dónde.
- Una nota firmada por una persona real al final vale más que un párrafo de marketing.

## 10. Salir también es parte

La confianza para entrar depende de saber cómo se sale: desconectar, borrar lo leído y eliminar la cuenta
tienen su pantalla clara, y se dice desde el onboarding («desconectas cuando quieras»).

## 11. Qué medir

- % que termina cada paso (dónde se caen).
- Tiempo hasta el primer momento de valor.
- % que conecta la integración clave.
- % que vuelve al día siguiente y a la semana.
- Mira a 3–5 personas reales hacerlo, sin ayudar. Vale más que cualquier métrica.

## 12. Errores comunes

- Pedir todo al inicio (perfil completo, equipo, metas) antes de mostrar nada.
- Un tour de 12 pasos sobre una app vacía.
- Mandar al usuario a un tercero sin avisar qué va a ver.
- Mostrar errores técnicos que el usuario no puede resolver.
- Barra de progreso falsa o spinner sin plazo.
- No dejar saltar; no dejar volver.
- Pedir permisos (avisos, micrófono) al cargar, sin contexto.
- Onboarding que no se puede repetir para probarlo.

## 13. Cómo construirlo y probarlo

- Los pasos son la misma ruta con `?paso=`; cada paso es un componente de servidor con su acción.
- Cada acción guarda lo suyo al avanzar: si la persona abandona, no pierde lo hecho.
- Marca `onboarding_done` al final; quien no terminó vuelve a la bienvenida al entrar, quien terminó puede
  repetir cualquier paso.
- Un modo de prueba con datos inventados (cuenta falsa del proveedor, historial que «llega» por partes,
  variantes lentas y con fallo) para ver cada estado sin depender del tercero.
- Un recorrido automático (Playwright) de registro → bienvenida → primera pantalla, en teléfono y
  computadora, antes de cada publicación.
- Revisa que el botón principal de cada paso se vea sin bajar en 390×844 y 360×740.

## 14. Lista de revisión

1. ¿Cuál es el primer momento de valor y en cuántos toques se llega?
2. ¿Se ve el producto antes de pedir algo?
3. ¿Cada dato pedido cambia lo que se ve enseguida?
4. ¿Cada paso cabe sin bajar y tiene UNA acción principal?
5. ¿Se puede saltar, volver y retomar?
6. ¿El paso a un tercero está explicado, con sus trampas?
7. ¿La espera muestra progreso real y deja entrar?
8. ¿La app queda con contenido, no vacía?
9. ¿Los errores están en palabras y con salida?
10. ¿Se puede repetir y probar con datos falsos?
