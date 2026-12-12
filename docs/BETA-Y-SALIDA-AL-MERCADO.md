# CC: beta privada y salida al mercado

Plan vivo. Última revisión: 12 dic 2026.

## La meta de la beta (30 días)

- **10 brokers** usando CC en llamadas reales cada semana.
- **5 testimonios** con permiso escrito: frases concretas y, si se puede, un video corto.
- Una **lista de problemas** arreglados, con aviso a quien los reportó.
- Saber **cuánto pagarían** antes de poner precio.

## Cómo funciona el acceso

1. La landing dice «Beta privada · Gratis». No hay precio ni registro abierto.
2. La persona llena «Solicitar acceso» (/beta). Queda guardada en Supabase (tabla `solicitudes`).
3. Isai la revisa en **Configuraciones → Ver solicitudes de la beta** (/solicitudes) y la aprueba o la rechaza.
   También puede dar acceso directo con nombre y correo, sin solicitud.
4. CC no le avisa a nadie solo: **Isai avisa en persona** y la persona entra con ese mismo correo.
5. La llamada de prueba sin cuenta está cerrada (`PRUEBA_ABIERTA = false` en `/api/live-token`).

## Orden de entrada

1. **Isabel Llovera** (jefa). Primera llamada juntos, en persona.
2. **Carolina.**
3. **5 corredores de AVM / IV Real Estate.** Los que más llaman.
4. **10 a 20 brokers de Panamá**, por referidos de los primeros.

Recomendación: no pasar al grupo siguiente hasta que el anterior use CC al menos 2 veces por semana.

## Cómo recoger opiniones

- **Después de cada llamada:** una pregunta, «¿Te ayudó CC en esta llamada?», con Sí/No y un comentario. Aún no existe: es lo próximo que conviene construir.
- **Cada semana:** 15 minutos con cada broker. Qué usó, qué le estorbó y qué le faltó.
- **Una sola hoja** con todo: fecha, broker, problema u opinión, gravedad y estado.
- **Lo malo se arregla** en ciclos de una semana, y se le avisa a quien lo reportó.
- **Lo bueno se convierte en testimonio**, siempre con permiso escrito de la persona.

## Testimonios

- Se piden cuando la persona ya tuvo un resultado: una visita agendada o una objeción resuelta.
- Mejor una frase con un hecho («agendé la visita en la primera llamada») que un elogio general.
- Sin datos de clientes reales ni grabaciones de llamadas sin permiso.

## Qué medir

| Métrica | Qué dice |
|---|---|
| Solicitudes por semana | Interés |
| Aprobados que hacen su primera llamada | Activación |
| Llamadas por broker por semana | Uso real |
| Brokers que siguen en la semana 2 y la 4 | Si de verdad sirve |
| «¿Te ayudó?» con Sí | Calidad de las respuestas |

## Antes de abrir la beta a más gente

- **Con la abogada:**
  - términos de uso y privacidad;
  - el aviso al cliente de que la llamada se transcribe;
  - el permiso para usar testimonios.
  No afirmar nada legal sin ella.
- **Medir la velocidad real** en llamadas. La landing hoy promete «medio segundo» y en la prueba fue 1,4 s.

## Lo que viene en el producto

1. Botón «¿Te ayudó?» después de cada llamada (opiniones).
2. Fichas de propiedades.
3. **Conectar el CRM** del broker.
4. **Conectar el WhatsApp** del broker. Va aparte del número de IV Real Estate, que está en Zernio y no se toca.

## Precio (después de la beta)

Decidirlo con lo que digan los brokers de la beta. Se pregunta al final de la semana 4:
«¿Pagarías por seguir usándolo? ¿Cuánto?»
