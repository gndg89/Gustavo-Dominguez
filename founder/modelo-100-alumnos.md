# Modelo de negocio: cuánto deja cada 100 alumnos

Basado en `pricing.md`, `offer.md` y `cfo.md`. Los precios no han sido probados con directores reales. Las cifras marcadas **(estimado)** son supuestos que hay que medir en el piloto.

## Cómo gana dinero PequePass

| Fuente | Quién paga | Precio | Costo nuestro |
| --- | --- | --- | --- |
| **Suscripción** | El colegio | $1.50 por alumno al mes (probar $2.00), mínimo $75 al mes por sede | Soporte, servidores, seguridad |
| **Activación** | El colegio, en 3 cuotas después del piloto | $5 por alumno, una vez | 2 tarjetas por familia (titulares) |
| **Tarjetas o llaveros adicionales** (abuelos, niñeras, choferes) y de reposición | Los padres, por medio del colegio | $8 cada uno; el llavero cuesta lo mismo que la tarjeta | La tarjeta o el llavero ($1.20–$2.50) |
| Teléfono de portería | El colegio | Al costo (~$110) | El mismo: no deja ganancia |

## Supuestos para 100 alumnos

- 85 familias, porque algunas tienen hermanos en el mismo kínder **(estimado)**.
- 11 meses cobrados al año, porque agosto son vacaciones **(estimado)**.
- Tarjeta a $1.85, el punto medio entre $1.20 y $2.50.
- El 20% de las familias pide una tarjeta adicional al año: 17 tarjetas **(estimado)**.
- Tu tiempo de soporte: 3 h al mes por cada 100 alumnos, pagado a $25/h **(estimado, el número que más importa)**.
- Servidores y seguridad: $75 al mes en total ($40 de infraestructura y $35 de seguridad, ver `docs/seguridad.md`), repartidos entre 10 kínderes de 100 alumnos.
- A partir del año 2 se renueva el 30% de los alumnos: los nuevos pagan su activación **(estimado)**.

## Resultado por cada 100 alumnos, al año

| | Precio $1.50 | Precio $2.00 |
| --- | ---: | ---: |
| Suscripción (11 meses) | $1,650 | $2,200 |
| Activación: $500 menos $315 de tarjetas | +$186 | +$186 |
| Tarjetas adicionales: $136 menos $31 de costo | +$105 | +$105 |
| Tu tiempo de soporte (36 h a $25/h) | −$900 | −$900 |
| Servidores y seguridad (tu parte) | −$90 | −$90 |
| **Ganancia del negocio, año 1** (después de pagarte $25/h) | **$950** | **$1,500** |
| **Ganancia del negocio, año 2 en adelante** | **$818** | **$1,368** |
| **Lo que te llevas en total, año 1** (ganancia + tu sueldo de soporte) | **$1,850** | **$2,400** |
| Lo que te llevas en total, año 2 en adelante | $1,718 | $2,268 |
| Al mes, en promedio (año 2) | **~$143** | **~$189** |

Si bajas tu soporte a **1.5 h al mes** por cada 100 alumnos, lo que te llevas en total no cambia. Lo que cambia es que la ganancia del negocio sube a **$1,400** al año (a $1.50) y te quedan libres 18 horas al año para vender más kínderes.

## Cómo crece

| Alumnos en total | Kínderes de ~100 | Te llevas al año (a $1.50) | Al mes | Tus horas de soporte al mes |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 1 | ~$1,720 | ~$143 | 3 h |
| 500 | 5 | ~$8,600 | ~$717 | 15 h |
| 1,000 | 10 | ~$17,200 | ~$1,430 | 30 h |
| 2,000 | 20 | ~$34,400 | ~$2,870 | 60 h |

A $2.00 cada fila sube alrededor de un 32%. Pasando de unos 1,000 alumnos conviene contratar soporte: a $25/h, ese sueldo ya está dentro del cálculo.

## Lo que falta y puede cambiar estos números

- **Nadie ha aceptado pagar todavía.** Estas cifras valen el día que un director firme.
- **Kínderes chicos:** con 40 alumnos se cobra el mínimo de $75, y aun así el margen es delgado (ver `cfo.md`).
- **Costos sin dato:** comisiones de cobro (Zelle, transferencias), transporte a los kínderes, reposición de teléfonos y la auditoría externa de seguridad (hay que cotizarla).
- **Impuestos:** los precios no incluyen IVA. Un contador tiene que revisar la facturación (SENIAT) antes de cobrar. Esto no es asesoría fiscal.
- **Tarjetas anticlonación (NTAG 424 DNA):** en tienda cuestan más ($2.50–$3), pero en China salen a $0.16–$0.30 y, puestas en Caracas, cerca de $0.50 (estimado). Comprando en China, el costo bajaría del $1.85 supuesto aquí y la ganancia del año 1 subiría unos $250 por cada 100 alumnos. Ver `founder/tarjetas-nfc-costos.md`.
