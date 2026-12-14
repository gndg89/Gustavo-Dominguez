# Brief para la junta: PequePass / KidTap (v3, Fase 1 recortada)

Este brief es todo lo que la junta sabe. Lo escribió el presidente con lo que dijo el fundador y lo que ya investigó el pack, sin opinar sobre la idea. Es la **tercera revisión**. La junta v1 votó 3 FUND IF (promedio 4.3/10). La junta v2.0 votó 2 FUND IF y 1 PASS (promedio 3.3/10): el diseño mejoró, pero no se había hecho lo que se pidió en la calle y la Fase 1 había crecido.

**El fundador pide aprobación para empezar a construir, por fases.**

## La idea

Un servicio llave en mano de retiro seguro escolar para maternales, guarderías y kínderes privados de Caracas, Venezuela. Cada adulto autorizado a retirar a un niño lleva una tarjeta NFC vinculada a su foto y su vehículo. En portería, un teléfono Android lee la tarjeta y muestra la foto, el vehículo y los niños que puede retirar; el salón recibe el aviso en una pantalla. Paga el colegio; los padres pagan las tarjetas extra. La arquitectura es multi-tenant, pensada para crecer después.

## Qué cambió desde la junta v2.0

**La Fase 1 se recortó a un solo recorrido**, que se construye y se prueba en un solo colegio:

1. La portera acerca la tarjeta al teléfono. En menos de 3 s aparecen la foto grande, el nombre, el parentesco, el vehículo y los niños autorizados, con un banner VERDE o ROJO. La comparación visual de la cara es obligatoria.
2. La portera anuncia, el salón recibe el aviso en su pantalla (un TV o el teléfono de la maestra) y la portera marca "Entregado". Todo queda en una bitácora que no se puede modificar.
3. **Plan B 1 (añadido por decisión del fundador):** si un padre titular olvida la tarjeta, muestra en su celular un QR que cambia cada 30 s y funciona sin datos. Para eso existe un acceso mínimo de padres (activar la cuenta y ver el QR); no hay autorregistro. La portería solo guarda las "claves del día", no los secretos permanentes.
4. **Plan B 2:** retiro manual con foto y cédula, registrado como contingencia.
5. **Sin internet:** la portería sigue funcionando con la lista descargada, muestra siempre qué tan vieja es y avisa a los 15 min sin señal.
6. Lista de emergencia como página HTML para imprimir.

**Decisiones tomadas:** la doble aprobación de terceros se registra **en mesa** durante la jornada de registro (ambos padres presentes o con firma), sin portal de padres. Hay **una sola portería** por colegio. Se mantienen el pool de tarjetas pre-codificadas (el colegio vincula, no genera tokens), el rol de administrador de respaldo, la medición del tiempo real de validación y un tablero mínimo del piloto (≥ 85% de familias activas, < 3 s, 0 entregas no autorizadas).

**Pasan a la Fase 2:** kiosco de registro, importador desde SAE/Colegia/Educasis (queda una plantilla CSV), portal de padres completo, autorregistro, pase QR de un uso para terceros, exportación ZIP y borrado certificado (queda una exportación CSV), planes PUERTA/PUERTA_SALON/RED, varias porterías y Flutter.

El diseño técnico de la Fase 1 está escrito: carpetas, esquema de base de datos, contratos de endpoints, 11 tests y un orden de construcción en 7 pasos. **No hay código todavía.**

## Condiciones de la junta v2.0: estado

| Condición | Estado |
| --- | --- |
| Visitar al menos 3 salidas reales y hablar con hasta 10 directores | **No hecho** |
| Compromiso escrito de al menos 1 director real (piloto con precio de salida pactado, carta de intención o prepago reembolsable) | **No hecho.** La lente de Monopolio dijo que sin esto pasa a PASS |
| Nicho escrito y contado (zona de Caracas y número real de kínderes de 60+ alumnos) | **No hecho** |
| Recortar la Fase 1 a un solo recorrido | **Hecho**, con una excepción: el fundador volvió a meter el QR de padres |
| Un solo piloto con el fundador en la puerta, midiendo horas de soporte | Planeado; no hay colegio |
| Pitch de una frase sin "y", probado con directores | **No hecho** |
| Posición frente a SAE (socio, canal o razón escrita) | **No hecho** |
| Foso del año 3 en una página | **No hecho** |
| Probar $3 o más con la oferta reforzada | **No hecho** |
| Margen confirmado con horas medidas | **No hecho** (requiere un piloto) |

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
- ¿Cuántas horas reales toma un colegio? (La meta de 1.5 h/mes no está medida.)
- ¿Pagará algún director real después del piloto? Nadie en las simulaciones aceptó el plan de pago.
- ¿Cuánto tarda construir la Fase 1 recortada con un solo desarrollador asistido por IA? (Sin estimar; son 7 pasos.)
- ¿Construir primero y validar después, o en paralelo? El fundador quiere construir por fases; las condiciones de calle de la junta siguen abiertas.
