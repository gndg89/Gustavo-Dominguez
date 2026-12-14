# Junta directiva v3: PequePass / KidTap (Fase 1 recortada)

Los memos completos están en `founder/board/` (offers.md, monopoly.md, product.md). Las juntas anteriores están archivadas en `founder/board-v1/` y `founder/board-v2/`. La junta aplica marcos publicados; sus miembros no son los autores de esos marcos ni hablan por ellos.

## El voto

**2 FUND IF · 1 PASS. Puntaje promedio: 3.3 / 10.** Es el mismo resultado que en la v2.0, pero los votos se movieron.

| Lente | v1 | v2.0 | v3 |
| --- | --- | --- | --- |
| Ofertas | 4 · FUND IF | 3 · PASS | **3 · FUND IF** |
| Monopolio | 4 · FUND IF | 3 · FUND IF | **3 · PASS** |
| Producto | 5 · FUND IF | 4 · FUND IF | 4 · FUND IF |

- **Ofertas vuelve a FUND IF:** el esfuerzo que se le pide al comprador bajó (llave en mano, piloto sin costo, activación solo si el colegio continúa).
- **Monopolio pasa a PASS**, como anunció en la v2.0: sigue sin existir el compromiso escrito de un director.
- **Producto reconoce que el recorte es real**, pero el recorrido se diseñó sin haber visto una salida.

**Respuesta a lo que pidió el fundador: ninguna lente aprueba hoy escribir la Fase 1 completa.** Las tres aprueban, en cambio, **un primer paso más chico**: una prueba técnica o maqueta desechable para llevar a las visitas. Y las tres dicen exactamente qué destraba la Fase 1: **un director con nombre que acepte el piloto por escrito.**

## Riesgos que señaló más de un miembro (primero)

1. **El dolor no está demostrado y no hay dinero comprometido.** *(los tres)*
   - En el panel simulado, nadie acepta pagar, y "no ven el problema" subió al bajar el precio.
   - No hay ningún director real con compromiso escrito.
2. **El recorrido se diseñó sin haber visto una salida real.** *(Producto y Ofertas; Monopolio lo nombra como distribución no probada)*
   - No se sabe si la portera tiene una mano libre, cuántos carros llegan a la vez, ni si el teléfono se lee bajo el sol.
3. **El QR de padres en la Fase 1 rompe el foco.** *(Producto y Monopolio; Ofertas pide lo mismo salvo que un director lo pida)*
   - Trae un segundo usuario, cuentas, activación y claves rotativas.
   - El retiro manual ya cubre la tarjeta olvidada.
4. **SAE y los sistemas que ya están dentro del colegio.** *(Monopolio y Ofertas)*
   - SAE dice tener entre 700 y 900 instituciones, con carnet QR y control de acceso.
   - Un banner con foto le queda "a una actualización de distancia".
   - No hay una posición escrita frente a SAE.

Riesgos propios de un solo miembro:
- **Ofertas, economía frágil:** a $1.50 y con 3 h/mes de soporte, el margen no alcanza para una garantía fuerte ni para bonos.
- **Monopolio, no hay un producto 10x ni un secreto:** NFC con foto mejora el carnet QR, pero no es un salto.
- **Producto, costuras entre personas:**
  - El aviso al salón falla si la maestra no mira o el TV está apagado.
  - La jornada de registro "en mesa" nadie la ha probado.

## Plan por fases que sale de la junta

| Fase | Qué se hace | Qué la destraba |
| --- | --- | --- |
| **0a · Prueba técnica** (días, no semanas) | Web NFC en un Android barato lee una NTAG215 y muestra una foto en < 3 s, de día y en modo avión. Código desechable. | Aprobada ya por las tres lentes. |
| **0b · Calle** | 3 salidas observadas minuto a minuto; hasta 10 directores; la maqueta de la pantalla de portería probada con una portera; una frase sin "y"; zona elegida y kínderes de 60+ contados; una página sobre SAE. | Se hace en paralelo a la 0a. |
| **1 · Fase 1 recortada** | Los 7 pasos de `docs/fase1-recortada.md`, ajustados con lo visto en la calle, **sin el QR de padres** salvo que la calle o un director lo pidan. | **Un director con nombre que firme un piloto** (carta de intención con precio de salida, o prepago reembolsable de la activación). |
| **2** | QR de padres, portal, kiosco, importadores, planes y varias porterías. | Las metas del piloto cumplidas y horas de soporte medidas. |

## Condiciones (checklist para el resto del pack)

**Para destrabar la Fase 1** (las tres lentes):
- [ ] **Compromiso escrito de al menos 1 director real**, con colegio y fecha de piloto. *Con esto, Monopolio vuelve a FUND IF.*
- [ ] **Al menos 3 salidas reales observadas**, con el recorrido escrito minuto a minuto y dónde falla hoy (Producto, Ofertas).
- [ ] **Sacar el QR de padres de la Fase 1**, salvo que un director o la calle lo pidan (Producto y Monopolio; Ofertas coincide).

**Antes de fijar el diseño:**
- [ ] Maqueta de la pantalla de portería probada con una portera real (Producto).
- [ ] Una frase sin "y", probada con directores (Producto).
- [ ] Nicho contado: zona y número real de kínderes de 60+ alumnos (Monopolio, Ofertas) → `/founder-competitors`.

**Estrategia y números:**
- [ ] Una página sobre SAE: socio, canal o la razón por la que no importa (Monopolio).
- [ ] Una página sobre el foso del año 3 (Monopolio).
- [ ] Una garantía concreta que el CFO pueda pagar, y la oferta reforzada probada a $3 o más con directores reales (Ofertas) → `/founder-offer`, `/founder-cfo`.
- [ ] Margen confirmado con horas medidas en el piloto, incluidas las horas de venta (Ofertas, Monopolio) → `/founder-cfo`.

## Desacuerdos que se mantienen

- **Pasar o seguir.**
  - Monopolio pasa: el riesgo es de distribución y de competencia, y el código no lo responde.
  - Ofertas y Producto financian con condiciones: el ángulo de kínderes con doble aprobación no lo reclama nadie, y la prueba cuesta poco.
- **Qué se puede construir antes del director.**
  - Producto aprueba una prueba técnica real de NFC con foto, porque responde una pregunta que solo el código responde.
  - Monopolio aprueba solo un prototipo desechable para las visitas.
  - Ofertas se conforma con una maqueta de la pantalla.
- **El precio.** Ofertas quiere $3 o más con una garantía. Las otras dos lentes no lo discuten: les importan el nicho y la experiencia.

## La versión más fuerte que ve la junta

Es la misma que en la v2.0, y está más cerca. **El recorrido de la Fase 1 ya es el correcto.** Lo que falta no es diseño, sino la calle:

1. Una prueba de NFC de pocos días que demuestre los < 3 s en un Android barato, de día y sin señal.
2. Esa misma prueba en la mano en tres salidas y frente a diez directores.
3. El primero que firme un piloto con el precio de salida pactado destraba la Fase 1, construida para ese colegio y su fecha. Esa Fase 1 no lleva el QR de padres: la tarjeta olvidada se cubre con el retiro manual hasta que el piloto demuestre que es un problema real.

Con el director firmado, esta junta espera que Monopolio vuelva a FUND IF y que el promedio suba. Sin él, el diseño es bueno, pero para un cliente que todavía no existe.
