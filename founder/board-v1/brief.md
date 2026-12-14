# Brief para la junta: Pick-up Kid Card

Este brief es todo lo que la junta sabe. Lo escribió el presidente a partir de lo que dijo el fundador, sin opinar sobre la idea.

## La idea

Pick-up Kid Card (nombre de trabajo; candidatos KidTap y PequePass) es un sistema de control de retiro escolar para maternales, guarderías y kínderes privados. Cada adulto autorizado a retirar a un niño lleva una tarjeta NFC física vinculada a su foto de rostro y a su vehículo. En portería, un teléfono Android lee la tarjeta y muestra la foto para verificación; el aviso llega a un televisor en el salón del niño.

Mercado inicial: Caracas, Venezuela. La arquitectura es multi-tenant y se piensa escalar después a otras ciudades de Latinoamérica y a EE. UU.

## Cómo funciona (Fase 1, según la especificación del fundador)

- **Autorregistro de padres.** Cada alumno tiene un `family_invite_code`. Los padres se registran en `/registro-padres` desde el celular: nombre, correo, teléfono, contraseña, vehículo y foto del rostro obligatoria (guardada en almacenamiento privado). Máximo 2 padres titulares por alumno; un tercer registro con el mismo código se rechaza. Al registrarse se crea automáticamente una solicitud de tarjeta para el Super-Admin.
- **Terceros autorizados (abuelos, choferes, niñeras).** No tienen cuenta ni app; solo tarjeta NFC. Un padre titular los crea desde su celular (nombre, parentesco, foto obligatoria, vehículo).
- **Doble aprobación.** Por defecto, el tercero queda pendiente hasta que el otro padre titular lo apruebe. Un padre no puede aprobar su propia solicitud. Si el segundo padre rechaza, nunca se emite tarjeta y queda registro de auditoría. Solo el Super-Admin puede desactivar la doble aprobación (familias monoparentales). Si el segundo padre todavía no se registró, la solicitud queda en espera con un aviso al primero.
- **Revocación asimétrica.** Cualquiera de los dos padres puede revocar a un tercero en cualquier momento sin esperar al otro, y la tarjeta queda bloqueada al instante en portería (WebSocket).
- **Emisión centralizada.** Solo el Super-Admin (hoy, el propio fundador) codifica tarjetas, desde una vista web en Chrome Android con Web NFC: verifica la foto, genera un token firmado (`sp1.<uuid>.<hmac>`, del que solo se guarda el hash) y lo graba en un chip NTAG215. Hay un modo de simulación para pruebas.
- También mencionados: QR, modo offline y pantalla de TV en los salones (vista web `/tv` emparejada con un código de 6 dígitos).

## Precio y quién paga

- **Activación** (pago único del colegio): $250–$400 USD, o unos $8–$10 por alumno al arrancar. Incluye configuración, 1–2 teléfonos Android con NFC para portería, conexión a los TVs de los salones y las 2 tarjetas base por familia.
- **Suscripción** (paga el colegio): $2.50–$4.00 por alumno al mes. Alternativa por tramos: $150/mes hasta 60 alumnos, $280/mes hasta 150, $450/mes hasta 300. El fundador sugiere que el colegio la traslade a la mensualidad como servicio de seguridad.
- **Tarjetas adicionales y reposiciones** (pagan los padres): $10–$15 por tarjeta. Costo real de una NTAG215 en PVC impreso al mayor: unos $1.20–$2.50.

## Estado, equipo y presupuesto

- No hay colegio en producción ni en conversación todavía. El plan: terminar la Fase 1 en pruebas internas (NFC, QR, modo offline y pantalla de TV sin fallos) y ofrecer al primer kínder un piloto de 60 días sin cobro de software, cobrando solo el costo de las tarjetas, para grabar un caso de éxito en hora pico.
- Equipo: un solo fundador. Hace la arquitectura, el desarrollo (asistido por IA), la operación del Super-Admin y las ventas en la calle.
- Presupuesto: autofinanciado. Hosting en Railway de $5–$20/mes, lote de tarjetas de prueba de $30–$60, sin cuentas de Play Store ($25) ni App Store ($99/año) hasta validar el piloto. El presupuesto máximo del piloto y las horas semanales están sin definir.
- Tecnología decidida: Python 3.12, FastAPI, SQLAlchemy 2.0 y PostgreSQL en Railway. Vistas web (Jinja2 + HTMX + WebSockets) en la Fase 1; migración a Flutter (iOS + Android) en la Fase 2. Fotos en almacenamiento tipo S3/R2 con URLs firmadas. Teléfono Android con NFC para portería y codificación, sin lectores USB. Se reutilizan los TVs existentes de los salones (con un Fire TV Stick si alguno no es Smart).

## Lo que la junta no sabe (preguntas abiertas)

- Cuántos maternales, guarderías y kínderes privados hay en Caracas y cuántos alumnos tienen. No se ha medido.
- Qué usan hoy para controlar el retiro y quién más vende algo parecido. No se ha investigado (`/founder-competitors`).
- Si los directores pagarían y si los padres aceptarían, y a qué precio. No se ha probado (`/founder-consumer`).
- El costo real por colegio (teléfonos incluidos en la activación, soporte, tiempo del fundador) y el punto de equilibrio. No se ha calculado (`/founder-cfo`).
