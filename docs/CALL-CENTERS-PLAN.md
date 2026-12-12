# CC para call centers: investigación, salida al mercado e inversión

Borrador del 12 dic 2026. Decisión de Isai: CC deja bienes raíces y se dedica a call centers.

## 1. Por qué tiene sentido

- En un call center el agente ya habla **desde la computadora**: usa un softphone (un teléfono dentro de la compu) y audífonos USB. Por ejemplo, el TTEC pide a sus agentes en casa una PC con Windows y audífonos USB VoIP.
- O sea, el audio ya pasa por la compu. El modo «En la compu» que CC tiene hoy, que escucha el audio del sistema más el micrófono, es justo el que sirve aquí.
- Para el broker el problema era el celular. Para el call center ese problema no existe.

## 2. Lo que todavía no sabemos (y hay que averiguar)

No hay información pública sobre qué sistema usa Foundever en Panamá. Esto se averigua hablando con gente de adentro.

**Preguntas para tu amiga de Foundever.** Solo lo que ella pueda contar sin romper su contrato de confidencialidad. Que no comparta datos de clientes, guiones internos ni capturas de pantalla, y que no instale nada en la compu del trabajo.

1. ¿Con qué programa contestas las llamadas? (Genesys, Avaya, Cisco, NICE, Five9, Amazon Connect, uno propio u otro.)
2. ¿Contestas en la compu con audífonos, o con un teléfono de escritorio?
3. ¿Trabajas en la oficina, en casa o mixto? ¿La compu es tuya o de la empresa? ¿Puedes abrir otras páginas web?
4. ¿Las llamadas entran a una cola, o tú también llamas? ¿Son de un número 800, de un número local o de Estados Unidos?
5. ¿En qué idioma hablas? ¿Para qué tipo de cliente o de industria trabajas? (Solo el tipo, sin nombres.)
6. ¿Qué tienes abierto durante la llamada? (CRM, base de conocimiento, guion, ticket.)
7. ¿Qué te cuesta más en una llamada? ¿Buscar información, recordar el guion, el cliente enojado, llenar el ticket al final?
8. ¿Cómo te miden? (Tiempo por llamada, calidad, ventas, encuestas.) ¿Quién te evalúa y cómo?
9. ¿Cuánto dura el entrenamiento de un agente nuevo? ¿Cuántos se van en los primeros meses?
10. ¿Ya usan alguna inteligencia artificial que te ayude en vivo? ¿Te sirve?
11. ¿Quién decide qué programas se usan? ¿La empresa en Panamá, la casa matriz o el cliente final?

**La meta:** 10 conversaciones como esa en 3 semanas, con agentes, supervisores y gente de calidad o de entrenamiento de 3 o 4 call centers distintos.

## 3. El mercado y la competencia (la verdad)

- **Ya existen empresas grandes que hacen esto.** Cresta, Balto y Observe.AI, además de los asistentes propios de Google (Agent Assist), Genesys y NICE.
- **Precios públicos de referencia:**
  - Observe.AI cobra unos US$69 por agente al mes, con un mínimo de 100 agentes y contrato anual.
  - Cresta y Balto publican contratos de alrededor de US$150,000 al año en AWS Marketplace.
- **Cómo se conectan:** los grandes no le piden al agente que abra una página. Se conectan directo al sistema de llamadas. Por ejemplo, Genesys tiene «AudioHook», que envía el audio de cada llamada a un programa externo en tiempo real.
- **Dónde puede ganar CC:**
  1. **Español primero y Latinoamérica.** Los grandes están hechos para Estados Unidos.
  2. **Call centers medianos** (50 a 500 agentes), que no pueden pagar US$150,000.
  3. **Puesta en marcha en días, no meses.** El call center sube sus guiones, procesos y base de conocimiento, y CC los convierte en guiones vivos para cada tipo de llamada. Esto es el «onboarding de toda su información y su flujo de trabajo».
  4. **Precio por agente**, bajo y sin mínimos grandes.

## 4. Los obstáculos (para no llevarnos sorpresas)

1. **Las compus de los agentes están cerradas.** Muchas veces no dejan abrir páginas nuevas ni compartir audio. El piloto tiene que ir aprobado por el área de tecnología del call center.
2. **Los datos no son del call center, son de su cliente** (el banco, la aerolínea, la telefónica). El cliente final también tiene que aprobar.
3. **Tarjetas y datos sensibles.** En las llamadas se dictan números de tarjeta. CC no debe guardarlos. Hay que borrarlos de la transcripción y no grabar audio.
4. **Seguridad y contratos.** Las empresas grandes piden pruebas de seguridad, por ejemplo SOC 2, contratos de manejo de datos y que avisemos dónde se guardan los datos. Todo lo legal va con la abogada.
5. **Foundever es global.** Sus herramientas se deciden fuera de Panamá. Es mejor como cliente número 10 que como número 1.

## 5. Plan de salida al mercado (90 días)

**Recomendación:** empezar con un call center **mediano y local**, no con Foundever. Usar a tu amiga de Foundever para aprender, no para vender.

| Semanas | Qué hacemos | Meta |
|---|---|---|
| 1 a 3 | Entrevistas (sección 2). Lista de 20 call centers medianos en Panamá y Centroamérica. | Saber qué programa usan y qué les duele más |
| 2 a 5 | Adaptar CC: modo agente (llamadas entrantes, base de conocimiento, guiones por tipo de llamada), borrar tarjetas de la transcripción, panel del supervisor. Landing nueva para call centers. | Una demo que se pueda mostrar |
| 4 a 8 | 2 pilotos **gratis** de 2 a 4 semanas, con 5 a 10 agentes cada uno, aprobados por el call center y en una campaña que lo permita. | Medir antes y después |
| 8 a 12 | Convertir un piloto en contrato pagado (aunque sea pequeño). Pedir carta de intención o testimonio. | Primer ingreso y caso de éxito |

**Qué medir en los pilotos:**
- tiempo promedio por llamada;
- llamadas resueltas a la primera;
- nota de calidad;
- ventas o citas (si es campaña de ventas);
- cuánto tarda un agente nuevo en rendir.

**Ruta técnica:**
1. **Piloto:** CC en el navegador con el modo «En la compu». Funciona hoy y no necesita integraciones.
2. **Después:** conexión directa al sistema de llamadas del cliente, por ejemplo Genesys AudioHook o Amazon Connect. Así el agente no comparte nada a mano y el área de tecnología queda tranquila.
3. **Después:** el CRM y la base de conocimiento del cliente, más un panel para supervisores.

## 6. Inversión (fundraising)

**Orden recomendado:** primero tracción, después dinero. Sin pilotos, un inversionista solo ve una idea.

1. **Antes de levantar** (los 90 días de arriba):
   - 2 pilotos con números;
   - 1 cliente que pague o 1 carta de intención;
   - entrevistas que muestren el dolor.
2. **Monto de referencia para una primera ronda (pre-semilla):**
   - lo que cueste 12 a 18 meses de trabajo tuyo de tiempo completo;
   - 1 o 2 personas técnicas;
   - servidores y modelos de IA;
   - seguridad.

   Lo calculamos juntos con el modelo financiero.
3. **Dónde buscar:**
   - **Panamá:**
     - Ciudad del Saber, que anunció US$4 millones para startups panameñas.
     - Convocatorias de SENACYT, cuyo presupuesto bajó a US$61.9 millones en 2026. Hay que revisar cada convocatoria.
     - Programas regionales como DINAMICA II (BCIE, Unión Europea).
     - Ojo: Ampyme eliminó su capital semilla.
   - **Aceleradoras internacionales** que invierten en Latinoamérica: Y Combinator, Platanus, 500 Global. Tengo que confirmar sus convocatorias actuales.
   - **Inversionistas ángeles:**
     - gente con experiencia en call centers o BPO;
     - dueños de call centers medianos, que además pueden ser clientes.
4. **Lo que necesitas tener listo:**
   - deck de 10 a 12 láminas;
   - modelo financiero;
   - tamaño del mercado;
   - lista de inversionistas;
   - data room (documentos ordenados).

   Tenemos instaladas las skills «seed» que hacen cada pieza (`seed-plan`, `seed-market`, `seed-model`, `seed-deck`, `seed-investors`, `seed-dataroom`).
5. **Legal:** el tipo de empresa (por ejemplo, una sociedad en Panamá o en Delaware para inversionistas de Estados Unidos), las acciones y los contratos de inversión los decide la abogada.

## 7. Qué pasa con lo que ya construimos

- Casi todo sirve igual:
  - escucha en vivo y transcripción;
  - tarjetas con guion y datos;
  - llamada entrante que identifica a quien llama;
  - resumen y tareas;
  - el modo «En la compu».
- Cambia esto:
  - los textos (de «broker» a «agente»);
  - los guiones (del embudo inmobiliario a tipos de llamada de servicio, soporte y ventas);
  - la base de conocimiento, que hoy son propiedades y mañana los documentos del call center;
  - el panel del supervisor, que es nuevo.
- La beta actual sigue cerrada. No se cambia la landing hasta que Isai lo apruebe.

## Fuentes

- Foundever en Panamá: https://foundever.com/locations/panama/
- Foundever trabajo en casa: https://join.foundever.com/at-home
- Requisitos de agentes en casa (TTEC): https://athome.ttecjobs.com/job-aid/requirements
- Precios Cresta: https://www.cloudtalk.io/blog/cresta-ai-pricing/
- Precios Observe.AI: https://www.cloudtalk.io/blog/observe-ai-pricing/
- Balto vs Cresta: https://www.balto.ai/compare/balto-vs-cresta/
- Genesys AudioHook (Google Agent Assist): https://docs.cloud.google.com/agent-assist/docs/genesys-cloud-voice
- Atento Panamá: https://atento.com/en/atentonomundo/panama/
- BPO en Ciudad de Panamá: https://clutch.co/pa/bpo/panama-city
- Presupuesto SENACYT 2026: https://www.prensa.com/sociedad/senacyt-consigue-1087-millones-para-reforzar-la-investigacion-cientifica/
- Ciudad del Saber invierte US$4 millones: https://www.contxto.com/en/panama-es/ciudad-del-saber-invests-4-million-in-panamanian-startups/
- Ampyme elimina capital semilla: https://www.laestrella.com.pa/economia/ampyme-elimina-capital-semilla-y-detalla-nuevas-opciones-de-financiamiento-para-emprendedores-EL25951577
- DINAMICA II en Panamá: https://www.laestrella.com.pa/economia/mas-de-50-emprendedores-panamenos-recibiran-687-mil-en-fondos-no-reembolsables-BD12220818
