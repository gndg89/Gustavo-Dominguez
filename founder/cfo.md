# Nota del CFO: Pick-up Kid Card

**Resumen:** a $1.50 por alumno al mes el negocio **cierra solo si tus horas por kínder son pocas y el kínder no es pequeño**. El precio aguanta. Lo que decide si es un negocio o un trabajo mal pagado son tus horas de soporte. El modelo cobra tu tiempo a $25/h como costo por alumno, así que "ganancia" aquí significa **lo que queda después de pagarte $25/h**.

Unidad: **alumno-mes** (un alumno activo durante un mes). En las tablas de abajo, la herramienta escribe "a day": léelo como "al mes", porque el modelo usa `days_per_month: 1`.

### El margen
- **Contribución por alumno-mes: $0.25 (17%)**: $1.50 de precio menos $1.25 de tu tiempo (estimado: 3 h/mes por kínder de 60 alumnos a $25/h).
- **Punto de equilibrio: 160 alumnos** (unos 3 kínderes de 60) para cubrir los $40/mes de infraestructura.
- **Margen con el plan** (20 kínderes, 1,200 alumnos): **14%**.
- **Año 1**: $3,510 de ingresos con 8 kínderes al cierre (la rampa de abajo). Te pagas $2,925 por unas 117 horas de soporte y quedan **$105** de ganancia operativa. Después de los $155 iniciales: **-$50**. Ojo: **las horas de venta en la calle no están contadas.**

### La línea a vigilar: tus horas por kínder
| Horas al mes por kínder de 60 | Contribución por alumno | Margen con el plan | Caja necesaria |
| --- | ---: | ---: | ---: |
| 1.5 h | $0.88 | 56% | $235 |
| **3 h (base)** | **$0.25** | **14%** | **$305** |
| 4.5 h | **-$0.38** | -27% | $1,513 |
| 6 h | **-$1.00** | -69% | $2,975 |

Con más de ~3.6 h al mes por kínder de 60 alumnos, cada alumno te cuesta más de lo que paga. Confirma el tope de 3.4 h que calculaste para 60 alumnos. **El tamaño del kínder pesa igual:** con las mismas 3 h, uno de **100 alumnos** deja $0.75 por alumno (margen del 49%) y uno de **40 alumnos** pierde **-$0.38** por alumno.

### Caja
Necesitas **$305** antes de que se pague solo: teléfono del primer piloto ($110), tarjetas de prueba ($45) y las pérdidas de los primeros meses. Eso supone que **la activación cubre el teléfono y las tarjetas base de cada kínder**, como en `pricing.md` ($5 por alumno, más el teléfono al costo). Sin activación, cada kínder nuevo te cuesta $254–$410 (60 alumnos) o $350–$610 (100 alumnos) de tu bolsillo, y crecer rápido te vacía la caja.

### Tres formas de mejorar el margen (corridas con la herramienta)
1. **Bajar tus horas a 1.5 h por kínder.** Contribución de $0.25 → **$0.88**, margen de 14% → **56%** y recuperación de la inversión en el mes 7. Cómo: emisión de tarjetas en una sola jornada, que el kínder resuelva solo las tarjetas olvidadas y nada de visitas por cada problema. Es la misma condición de la junta: sacarte del camino crítico.
2. **Cobrar un mínimo de $75 al mes por sede.** A $25/h, $75 son tus 3 h. Un kínder de 40 alumnos pasa de pagar $60 (pérdida) a pagar lo que te cuesta. $75 para 40 alumnos son $1.88 por alumno, **dentro** del rango aceptable del panel (hasta $2.99). El piso de $150 que propusiste no: para 40 alumnos son $3.75 por alumno, por encima de lo que el panel acepta.
3. **Subir el precio a $2.00 si las cartas de intención lo aguantan.** Contribución de $0.25 → **$0.75**, margen de 14% → **36%** y ganancia del año 1 de $105 → **$1,275**. A $1.75: margen 27% y $690. Es el precio B que hay que probar según `pricing.md`.

Lo más sensible es el precio: **bajarlo un 10% deja el año 1 en -$246**, y que el tiempo por alumno suba un 15% lo deja en -$334.

### Tus números revisados
De lo que me pasaste, comprobé y **están bien**: los desembolsos por tamaño de kínder ($254–$410, $350–$610 y $470–$860), los plazos de recuperación (2.1 a 5.8 meses), los topes de horas (3.4 h, 5.8 h y 8.8 h para mantener $25/h), los 20 colegios de 100 alumnos para llegar a $3,000/mes y el margen de $7.50–$13.80 por tarjeta extra a $10–$15.

**No pude reproducir el hueco de caja** (-$580 a -$2,040 sumando 2 colegios al mes). Depende de cuándo empieza a cobrar cada colegio. Con mis supuestos (2 colegios de 100 alumnos al mes, sin activación, cobrando desde el mes siguiente) el hueco más hondo es de **-$1,200 a -$3,100**. Es peor que tu cifra y es una razón más para cobrar la activación.

Las tarjetas extra (a $8 según `pricing.md`, o a $10–$15 como propones) no están en el modelo porque no hay dato de cuántas se venden. Son ganancia adicional, no la base del negocio.

### Condiciones de dinero de la junta (`board.md`)
- [~] **Costo por colegio y punto de equilibrio**: calculados, pero con tus horas **estimadas**. Mide las horas reales en el piloto y vuelve a correr esto.
- [ ] **Sacar al fundador del camino crítico**: los números dicen que es la condición que más importa (ver la tabla de horas).

### Lo que falta y es estimado
- **Tus horas por kínder** (3 h es estimado) y **la rampa** (un kínder nuevo cada uno o dos meses, empezando a cobrar en el mes 3, también es estimado). El panel solo aceptó el piloto (2 de 20) y nadie aceptó pagar, así que la rampa es optimista hasta que haya cartas de intención firmadas.
- **Meses sin cobro**: si los kínderes no pagan en agosto (vacaciones), un año tiene 10 u 11 meses de cobro, no 12.
- **Costos sin dato**: transporte a los kínderes, plan de datos del teléfono de portería, reposición de teléfonos rotos y comisiones por cobrar en Venezuela (Zelle, efectivo, transferencia).
- **Impuestos**: los precios son sin impuestos. En Venezuela los servicios suelen llevar IVA. Un contador tiene que revisar la estructura, la facturación (SENIAT) y los impuestos antes de cobrar. Esto no es asesoría financiera, legal ni fiscal.

---

# Unit economics: Pick-up Kid Card (kínderes privados de Caracas)

Every number below comes from the input file. Nothing is looked up or guessed.

## One alumno-mes

| line | per alumno-mes |
| --- | ---: |
| Price | $1.50 |
| Tiempo del fundador: soporte, emisión y visitas (ESTIMADO 3 h/mes por kínder de 60 alumnos a $25/h) | -$1.25 |
| **Contribution** (what each alumno-mes leaves to pay the fixed costs) | **$0.25** (17%) |

## The margin that matters

Fixed costs: $40 a month (Infraestructura compartida: Railway, base de datos, almacenamiento de fotos (punto medio de $20-$60) $40).

- **Break-even: 160 alumno-mess a day.** Below that you lose money every month.
- **Profit margin at your plan** (1,200 a day): **14%** of every sale, after every cost.

## Year 1, month by month

| month | alumno-mess a day | revenue | profit | cumulative (after $155 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $0 | -$40 | -$195 |
| 2 | 0 | $0 | -$40 | -$235 |
| 3 | 60 | $90 | -$25 | -$260 |
| 4 | 60 | $90 | -$25 | -$285 |
| 5 | 120 | $180 | -$10 | -$295 |
| 6 | 120 | $180 | -$10 | -$305 |
| 7 | 180 | $270 | $5 | -$300 |
| 8 | 240 | $360 | $20 | -$280 |
| 9 | 300 | $450 | $35 | -$245 |
| 10 | 360 | $540 | $50 | -$195 |
| 11 | 420 | $630 | $65 | -$130 |
| 12 | 480 | $720 | $80 | -$50 |

- **Year 1 operating profit: $105** on $3,510 of revenue.
- After the $155 startup spend: -$50.
- Startup money earned back: not within year 1.
- Cash you need before it pays for itself: **$305**.

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | 14% | 160 | $105 |
| Price -10% | 5% | 400 | -$246 |
| Volume -20% | 14% | 160 | -$12 |
| Unit costs +15% | 2% | 640 | -$334 |

## Red flags

- The startup spend is not earned back within year 1.
