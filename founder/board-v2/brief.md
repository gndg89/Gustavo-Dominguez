# Brief para la junta: PequePass / KidTap (v2.0)

Este brief es todo lo que la junta sabe. Lo escribió el presidente con lo que dijo el fundador y lo que ya investigó el pack, sin opinar sobre la idea. Es una **segunda revisión**: la junta anterior votó 3 FUND IF (promedio 4.3/10) sobre la versión 1, y el fundador rediseñó el producto en respuesta.

## La idea

Un servicio llave en mano de retiro seguro escolar para maternales, guarderías y kínderes privados de Caracas, Venezuela. Cada adulto autorizado a retirar a un niño lleva una tarjeta NFC vinculada a su foto y su vehículo. En portería, un teléfono Android lee la tarjeta y muestra foto, vehículo y los niños que puede retirar; el salón recibe el aviso en un televisor. Paga el colegio; los padres pagan las tarjetas extra. Arquitectura multi-tenant pensada para escalar luego a Latinoamérica y EE. UU.

## Lo que la junta anterior pidió y lo que hizo el fundador

| Condición de la junta v1 | Respuesta en v2.0 |
| --- | --- |
| Sacar al fundador del camino crítico de emisión y soporte | Pool de tarjetas pre-codificadas por la plataforma; un operador del colegio (`CARD_BINDER_OPERATOR`) las vincula en ~5 s a personas aprobadas, pero no puede generar tokens ni crear inventario. Importador desde SAE, Colegia, Educasis o Excel. Kiosco de registro en sitio (< 45 s por adulto, meta > 85% de familias en 1–2 jornadas). Meta operativa: < 1.5 h/mes de soporte por colegio |
| Plan de fallo diseñado (sin señal, sin tarjeta, cara dudosa) | "Modo Apagón": portería en batería con caché cifrada local, reloj de frescura y alerta obligatoria a los 15 min sin señal; heartbeat de TVs con aviso y vista móvil para la maestra; PDF de emergencia imprimible diario con autorizados y revocados recientes. Plan B: QR que cambia cada 30 s para padres, pase QR de un solo uso para terceros, retiro manual con foto y cédula registrado como contingencia |
| Riesgo de depender de una sola persona | Rol `BACKUP_SUPER_ADMIN`, contacto de respaldo con nombre en cada colegio, exportación total del colegio en 1 clic, borrado certificado con constancia |
| Criterios de éxito del piloto fijados de antemano | Tablero automático: % de familias con foto y tarjeta activa (meta ≥ 85%), tiempo medio de validación medido en puerta (meta < 3 s), entregas a adultos no autorizados (meta 0). Si se cumplen, se cobra la activación en 3 cuotas |
| Oferta llave en mano con garantía | Garantías por escrito: sin internet, datos del colegio, Plan B y continuidad del servicio. Salida del piloto sin penalidad si no se cumplen las metas |
| Honestidad en las promesas | Latencia real medida, validación visual obligatoria en cada escaneo, auditoría append-only, indicador explícito de antigüedad de la caché |

Se mantienen: doble aprobación parental para terceros (máximo 2 padres titulares; uno no puede aprobarse a sí mismo; familias monoparentales configurables) y revocación unilateral por cualquiera de los dos padres.

**No se hizo todavía:** no hay código construido (la v2.0 es una especificación con dos bloques de construcción y tests), no se ha visitado ninguna portería real y no hay ningún colegio en conversación. No se eligió un nicho geográfico concreto ni se escribió qué foso tendrá el negocio en el año 3. El alcance de la Fase 1 creció: además de lo anterior, incluye importador, kiosco, pool de tarjetas, modo apagón, PDF, vista de maestra, continuidad, borrado certificado y tablero del piloto.

## Precio (después de la revisión de precios y del CFO)

- $1.50 por alumno al mes, con piso mensual configurable (propuesto $75, en revisión). Planes PUERTA / PUERTA_SALON / RED.
- Activación: $5 por alumno más teléfono de portería al costo ($110), en 3 cuotas, solo si el colegio continúa tras el piloto.
- Tarjetas extra o reposición: $8, que pagan los padres, agrupadas en lotes semanales.
- Lote "Kínder Fundador": primeros 5 kínderes antes del 31-mar-2027; piloto de 6 semanas sin costo de software; precio congelado 12 meses.

## Lo que ya se sabe (investigación previa del pack)

- **Competidores** (por búsqueda web, sin leer páginas completas): Carnet Plus opera en Venezuela con carnet QR y "pickup"; Sistemas SAE dice tener 700–900 instituciones en Venezuela con app de representantes, control de acceso y carnet QR; Smart Beep (llavero BLE del alumno, "desde $19,99 por usuario al año"); Safe Pick Up (GPS, República Dominicana); Gladiator Control (torniquetes, Chile y Perú); PikMyKid (EE. UU., $3,750/año por sede). No se encontró nadie con doble aprobación parental ni foco en kínderes. No se encontraron reseñas de competidores latinoamericanos.
- **Panel simulado de 20 directores** (simulación, no clientes; tiende a ser optimista):
  - Con el pitch v1 a $3 por alumno: 2 de 20 aceptan, solo el piloto. Objeciones: confianza (8), no ven el problema (5), precio (3). Muchos: "ya pago un sistema escolar".
  - Con la oferta llave en mano a $1.50: 4 de 20 aceptan, solo el piloto; nadie acepta pagar. Confianza bajó a 3; "no ven el problema" subió a 6; precio subió a 5 (el piso de $75 castiga a planteles de menos de 60 niños).
- **CFO** (con estimaciones): a $1.50 y 3 h/mes de soporte por kínder de 60 alumnos valoradas a $25/h, cada alumno-mes deja $0.25 y el margen con 20 kínderes es 14%. Con 1.5 h/mes el margen sube a 56%. Con más de ~3.6 h/mes por kínder de 60, cada alumno pierde plata. Kínderes de 40 alumnos pierden con 3 h; los de 100 dejan $0.75 por alumno. Caja necesaria antes de pagarse solo: ~$305 si la activación cubre teléfono y tarjetas. No se cuentan las horas de venta.

## Equipo, presupuesto, tecnología

- Un solo fundador: arquitectura, desarrollo asistido por IA, operación y ventas. Autofinanciado. Hosting $20–$60/mes. Presupuesto máximo del piloto y horas semanales: sin definir.
- Stack: Python 3.12, FastAPI, SQLAlchemy 2.0, PostgreSQL en Railway; Jinja2 + HTMX + WebSockets; Web NFC en Chrome Android con tarjetas NTAG215; caché local IndexedDB; fotos en almacenamiento privado tipo S3/R2; Flutter en Fase 2.

## Preguntas abiertas

- ¿Cuántos kínderes de 60+ alumnos hay en Caracas y en qué zona conviene empezar?
- ¿Cuántas horas reales toma un colegio? (La meta de 1.5 h no está medida.)
- ¿Pagará algún director real después del piloto? Nadie en las simulaciones aceptó el plan de pago.
- ¿Cuánto tarda construir la Fase 1 completa con un solo desarrollador?
