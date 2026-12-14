# Junta directiva: Pick-up Kid Card

Memos completos en `founder/board/` (offers.md, monopoly.md, product.md). La junta aplica marcos publicados; sus miembros no son ni hablan por los autores de esos marcos.

## El voto

**3 FUND IF · 0 FUND · 0 PASS. Puntaje promedio: 4.3 / 10.**

| Lente | Puntaje | Voto |
| --- | ---: | --- |
| Ofertas | 4 | FUND IF |
| Monopolio | 4 | FUND IF |
| Producto | 5 | FUND IF |

Los tres financian, pero con condiciones duras. Ninguno ve hoy un negocio, ven un buen diseño de producto sin un solo cliente.

## Riesgos que señaló más de un miembro (primero)

1. **No hay prueba de que alguien pague, y no hay distribución.** (Ofertas, Monopolio, y Producto de forma indirecta.) No hay ningún colegio en conversación, y no se conoce el tamaño del mercado ni si los directores tienen presupuesto en dólares para un pago mensual. El piloto gratis de 60 días, sin compromiso de conversión, alarga la venta sin probar nada.
2. **El fundador como cuello de botella y punto único de falla.** (Los tres.) Solo el Super-Admin emite tarjetas, y el Super-Admin es el fundador, que además programa y vende. Eso frena la puesta en marcha de cada colegio y, en un producto de seguridad infantil, convierte su ausencia en hora pico en un riesgo de confianza.
3. **Demasiado esfuerzo y demasiadas costuras antes del primer día.** (Ofertas y Producto.) Registro de cada padre con foto, aprobación del segundo padre, tarjetas, TVs emparejados y guardia capacitado. Si una parte de las familias no queda dentro, el colegio maneja dos sistemas a la vez y el producto queda como estorbo.
4. **Se construye desde la tecnología hacia la experiencia.** (Ofertas y Producto.) La Fase 1 incluye NFC, QR, modo offline, TV, autorregistro, terceros y codificación web sin haber observado una portería real. Se vende tecnología, no un resultado garantizado.

Riesgos propios de un solo miembro:
- **Monopolio:** no hay secreto ni una ventaja 10 veces mejor. Las piezas son comunes y un desarrollador local o un proveedor de software escolar que ya esté dentro del colegio podría copiarlo en meses.
- **Producto:** un solo fallo visible en hora pico borra la confianza del colegio. El plan de fallo del guardia (sin señal, sin tarjeta, cara dudosa) no está diseñado.

## Condiciones (checklist para el resto del pack)

- [ ] **Observar una salida real** completa en la portería de un kínder y escribir paso a paso el recorrido del guardia, el padre y la maestra, antes de seguir programando. *(Producto)*
- [ ] **Recortar la Fase 1 a un solo flujo impecable**: tarjeta, foto en el teléfono del guardia y aviso al salón. El resto queda fuera hasta que funcione sin fallos en hora pico. *(Producto)*
- [ ] **Compromiso escrito de un director**: una carta de intención o un precio aceptado, con conversión a pago al terminar el piloto si se cumplen criterios pactados. *(Ofertas, Monopolio)* → validar el precio y la aceptación de padres con `/founder-consumer`.
- [ ] **Criterios de éxito del piloto fijados de antemano**: porcentaje de familias registradas, tiempo por retiro frente al método actual y cero entregas incorrectas. *(Ofertas, Producto)* → `/founder-launch`.
- [ ] **Oferta llave en mano con garantía**: jornada de registro y fotos a cargo del fundador, tarjetas entregadas en mano, capacitación de portería, comunicados a los padres y devolución de la activación si no se cumplen los criterios. *(Ofertas)* → `/founder-offer`.
- [ ] **Plan de fallo diseñado y probado**: qué ve y qué hace el guardia sin señal, sin tarjeta o con una cara dudosa. *(Producto)*
- [ ] **Sacar al fundador del camino crítico** de emisión de tarjetas y soporte en hora pico, sin abrir un hueco de seguridad, con su costo calculado. *(los tres)* → `/founder-ops`, `/founder-cfo`.
- [ ] **Costo por colegio y punto de equilibrio**: teléfonos incluidos en la activación, soporte, reposiciones y horas del fundador, antes de fijar la activación y los tramos. *(Ofertas, Monopolio)* → `/founder-cfo`.
- [ ] **Elegir y contar un nicho a dominar** (una zona o un tipo de colegio) y quedarse con la mayoría antes de pensar en otras ciudades o en EE. UU. *(Monopolio)* → `/founder-competitors`.
- [ ] **Nombrar el foso por escrito**: qué tendrá el negocio en el año 3 que un competidor con el mismo stack no pueda tener. *(Monopolio)*

Preguntas abiertas sin dato todavía: cuántos kínderes privados hay en Caracas, qué usan hoy y quién más vende algo parecido (`/founder-competitors`); si los directores pagan y los padres aceptan el costo (`/founder-consumer`); costo y margen por colegio (`/founder-cfo`).

## Desacuerdos que se mantienen

- **Dónde está el valor.** Producto pone el valor en un solo momento bien ejecutado (la salida en hora pico). Monopolio dice que eso no basta: sin un foso, un buen momento se copia. Ofertas lo pone en el servicio y la garantía que rodean al producto.
- **Las tarjetas.** Ofertas y Monopolio ven en las tarjetas adicionales ($10–$15 contra un costo de $1.20–$2.50) un margen sano. Producto ve en esas mismas tarjetas el punto donde todo pasa por el fundador.
- **El alcance de la Fase 1.** Producto pide cortar a la mitad (¿hacen falta NFC y QR a la vez? ¿el TV desde el primer día?). Los otros dos no se pronuncian sobre funciones; les preocupa más que no haya comprador.

## La versión más fuerte que ve la junta

No es exactamente lo que se presentó. La versión más fuerte es un **servicio llave en mano de retiro verificado para una zona concreta de Caracas**, más que una plataforma multi-tenant pensada para Latinoamérica y EE. UU. El fundador se presenta en el kínder, registra a todas las familias en una jornada, entrega las tarjetas en mano, capacita al guardia y garantiza por escrito cero entregas incorrectas y una salida no más lenta que hoy. Si no lo cumple, devuelve la activación. El producto se reduce a un solo flujo (tarjeta, cara en el teléfono, aviso al salón) con un plan de fallo claro. El piloto se firma con una fecha de conversión a pago. Con 5 o 10 kínderes de la misma zona funcionando, la confianza local, los costos de cambio de las familias ya registradas y un caso de éxito medido (no solo grabado) son el comienzo del foso. La doble aprobación y la revocación instantánea, que ya están bien pensadas, pasan a ser el argumento de venta para los padres, no la primera tarea de programación.
