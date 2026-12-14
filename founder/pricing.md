# Precio: Pick-up Kid Card

Fuentes: `founder/pricing-curve.md` (las 4 respuestas de precio de los 20 directores simulados), `founder/competitors.md` y el modelo de precios del fundador. **Todavía no hay `founder/numbers.json`**, así que los márgenes de abajo son aritmética con los costos conocidos, no la salida de la herramienta del CFO. `/founder-cfo` tiene que confirmarlos.

> Las respuestas de compradores simulados sirven para elegir **qué probar**. No son prueba. Esto lo confirman directores reales.

## Lo que dijo el panel

| | Por alumno al mes |
| --- | ---: |
| PMC (por debajo, parece demasiado barato) | $0.51 |
| IPP (tantos lo ven ganga como caro) | **$1.51** |
| PME (por encima, demasiados no compran) | **$2.99** |
| **Rango aceptable** | **$0.51 – $2.99** |
| Medianas: ganga / caro / demasiado caro | $1.00 / $2.00 / $3.00 |

- **Tu rango actual ($2.50–$4.00) está casi todo por encima del rango aceptable.** Hasta el piso de $2.50 pasa la mediana de "empieza a ser caro" ($2.00). 13 de los 20 dijeron que no compran a $3 o menos.
- **Tus tramos fijos implican precios por alumno distintos según el tamaño.** Para un kínder de 40 niños, $150/mes son $3.75 por alumno, muy por encima de lo aceptable. Al tope de cada tramo, $280 para 150 niños son $1.87 y $450 para 300 son $1.50. **El tramo más bajo castiga justo al segmento más grande (40% del perfil), los maternales pequeños**, donde el panel compró 0 de 8.
- **"El colegio lo traslada a la mensualidad y le sale gratis" no se sostuvo en el panel.** Lo rechazaron directores que no pueden subir la mensualidad sin perder familias (P008, P015, P020, entre otros). No vendas con ese argumento hasta que lo confirme un director real.

## Lo que cobran los competidores (de `competitors.md`)

| | Precio publicado | Por alumno al mes |
| --- | --- | ---: |
| [Smart Beep](https://smart-beep.com/) | "desde $19,99 USD por usuario al año" | **~$1.67** (si "usuario" es alumno) |
| [PikMyKid](https://www.capterra.com/p/165709/PikMyKid/) (EE. UU.) | $3,750/año por sede | $3.13 con 100 alumnos · $1.04 con 300 |
| Carnet Plus, Safe Pick Up, Gladiator, SAE | cotizan a pedido | sin dato |
| Guardia + WhatsApp (el sustituto real) | $0 | $0 |

Comparación justa: Smart Beep incluye llavero BLE, gateways, asistencia y notas, y PikMyKid es un producto estadounidense maduro. A $3, Pick-up Kid Card costaría casi el doble que Smart Beep sin tener todavía ni un colegio de referencia.

## Lo que necesita el negocio (costos conocidos)

| Costo | Dato | Fuente |
| --- | --- | --- |
| Tarjeta NTAG215 en PVC impreso | $1.20 – $2.50 | fundador |
| Tarjetas base por familia | 2 → **hasta $5 por familia** | fundador |
| Hosting en Railway | $5 – $20 al mes en total, no por colegio | fundador |
| Teléfono Android con NFC para portería | **sin dato** | falta: lo pide `/founder-cfo` |
| Horas del fundador por colegio (registro, emisión, soporte) | **sin dato** | falta: lo pide `/founder-cfo` |

**La activación fija de $250–$400 pierde plata en kínderes medianos.** Solo las tarjetas base cuestan entre $2.40 y $5 por familia. Con 120 alumnos, si cada alumno es una familia (sin contar hermanos), son 240 tarjetas: **$288 – $600**, antes del teléfono. Con 40 alumnos son $96 – $200 y el teléfono tiene que caber en lo que queda. La activación tiene que ser **por alumno**, no fija.

**Ingresos por colegio al precio recomendado** ($1.50 por alumno al mes):

| Kínder | Al mes | Al año | Al precio anterior ($3) |
| --- | ---: | ---: | ---: |
| 40 alumnos | $60 | $720 | $120/mes |
| 120 alumnos | $180 | $2,160 | $360/mes |
| 5 kínderes de 60 alumnos | $450 | $5,400 | $900/mes |

Bajar a $1.50 **reduce a la mitad el ingreso por colegio**: hacen falta el doble de colegios para el mismo resultado. Que eso alcance depende del costo del teléfono y de tus horas, y eso lo decide `/founder-cfo`.

## 1. El precio

**$1.50 por alumno al mes, con un mínimo de $45 al mes por plantel.**

- Queda en el IPP del panel ($1.51), en medio del rango aceptable y lejos de su techo ($2.99).
- Queda un poco por debajo de Smart Beep (~$1.67) y muy por debajo de PikMyKid.
- El mínimo de $45 equivale a 30 alumnos. Evita que un maternal de 15 niños cueste más en soporte de lo que paga. **El panel nunca vio este mínimo: no está probado.**
- Un solo precio por alumno, sin tramos fijos, para que un maternal pequeño no pague más por alumno que un kínder grande.

**Activación: $5 por alumno**, que cubre las 2 tarjetas base de cada familia al costo más alto. Se cobra **al final del piloto y solo si el colegio continúa** (lo que pidieron P008, P012 y P019). El teléfono de portería se cobra al costo o lo pone el colegio. Eso se decide cuando `/founder-cfo` tenga su precio.

**Tarjetas extra y de reposición (pagan los padres): $8**, en vez de $12. Los $12 aparecieron en **8 de 20** objeciones como "otro cobro más del colegio". A $8 el margen sigue siendo amplio frente a un costo de $1.20–$2.50. El panel no dio un precio para las tarjetas, así que $8 también es una cifra a probar.

## 2. La escalera (sin probar)

La doble aprobación y la revocación instantánea van en **todos** los niveles, porque son el hueco frente a la competencia y la razón para elegirte.

| Nivel | Por alumno/mes | Qué incluye | Por qué subir |
| --- | ---: | --- | --- |
| **Puerta** | $1.25 | Tarjeta + foto y vehículo en el teléfono de portería, **funciona sin internet**, doble aprobación, revocación instantánea, registro de cada retiro | El problema mínimo resuelto, al precio de una ganga |
| **Puerta + Salón** (recomendado) | $1.75 | Todo lo anterior + aviso al televisor del salón + reporte mensual de retiros para el director o la junta de padres | La maestra deja de gritar nombres en la reja, y el director puede demostrar control ante los padres |
| **Red** | $2.25 | Varias sedes en un panel, auditoría exportable, soporte prioritario en hora de salida | Para el dueño con 2 o más sedes, el único segmento que compró en el panel |

La escalera es una propuesta: el panel solo vio un precio. Si complica la venta, quédate con un solo nivel a $1.50.

## 3. La oferta de lanzamiento

**"Kínder fundador": para los primeros 5 kínderes de Caracas que firmen antes del 31 de marzo de 2027.**

- Piloto de 60 días **sin costo de software y sin costo para los padres**. El colegio paga las tarjetas al costo ($2.50 c/u) y se le **descuentan de la activación** si continúa.
- El precio por alumno queda **congelado 12 meses**.
- A cambio, el kínder acepta criterios de éxito medidos (los de la junta: % de familias registradas, tiempo por retiro y cero entregas incorrectas) y, si se cumplen, ser referencia para otros directores. La referencia de otros directores es lo que más pidió el panel para cambiar de opinión.

No es un descuento sobre un precio inflado. No existe un "antes $X". El incentivo es entrar primero y con el precio congelado, y termina en una fecha o al quinto kínder.

## 4. Qué probar con directores reales

Dos precios dentro del rango aceptable:

| | Precio A | Precio B |
| --- | --- | --- |
| Por alumno al mes | **$1.50** | **$2.00** |
| Activación | $5 por alumno, al final del piloto | $5 por alumno, al final del piloto |

**Cómo probarlo:** en las visitas a kínderes (las que pidieron la junta y la investigación de competidores), presenta la misma propuesta de una página con el precio A a la mitad de los directores y el B a la otra mitad, alternando. La meta es **una carta de intención firmada con fecha de conversión a pago**, no un "me interesa". Con 10 a 12 directores, mira cuántos firman con cada precio. Si nadie firma ni a $1.50, el problema no es el precio: es la confianza o la necesidad (`/founder-offer`).

## 5. Las objeciones de precio del panel, palabra por palabra

Son respuestas simuladas: sirven de material para marketing, nunca como testimonios.

1. *"Con 50 niños son $150 al mes más $300 de entrada, y eso es casi lo que le pago a una maestra auxiliar."* (P007)
2. *"No lo puedo pagar yo y tampoco lo puedo pasar a los padres; además me preocupa que se acaben los 60 días de piloto, ya tenga a todos registrados y me toque pagar los $300 y la mensualidad sin poder echar para atrás."* (P008)
3. *"Los $12 por tarjeta extra los van a ver los padres como otro cobro del colegio."* (P006)

## Cambios a tus números

- Precio: de **$2.50–$4.00** a **$1.50** por alumno al mes (probar $2.00), con un mínimo de $45 por plantel.
- Activación: de **$250–$400 fijos** a **$5 por alumno**, cobrada al final del piloto.
- Tarjeta extra: de **$12** a **$8**.

Todavía no existe `founder/numbers.json`. **Siguiente paso: `/founder-cfo`** con estos precios. Te va a pedir el costo del teléfono de portería, tus horas por colegio y cuántos kínderes esperas por mes, para decir si $1.50 alcanza.
