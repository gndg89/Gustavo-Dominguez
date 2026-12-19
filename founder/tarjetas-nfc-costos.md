# Costo de las tarjetas y llaveros NFC

Fecha: 19-dic-2026. Los precios son de páginas públicas consultadas ese día. Cambian seguido, así que hay que **cotizar antes de comprar**. Lo marcado como **(estimado)** es un supuesto de trabajo, no un precio visto.

## La respuesta corta

- En Amazon pagas **US$3 por tarjeta NTAG 424 DNA** (10 por US$30). Es precio de tienda.
- En China, al por mayor, la misma tarjeta sale entre **US$0.16 y US$0.30**, pidiendo 500 o más.
- Con envío y aduana a Caracas, el costo real queda cerca de **US$0.50 por tarjeta (estimado)**. Es 6 veces menos que en Amazon.
- Para el piloto conviene comprar **pocas tarjetas en una tienda confiable** (o las de Amazon que ya viste) y **pedir muestras a China**. El pedido grande va después de comprobar que las muestras son chips NXP originales.

## 1. Precios de la tarjeta NTAG 424 DNA

| Dónde | Precio por tarjeta | Pedido mínimo | Fuente |
|---|---|---|---|
| Amazon (lo que viste) | US$3.00 | 10 | Tu búsqueda |
| Elechouse (tienda, EE. UU./China) | US$5.00 una; US$2.50 desde 100 | 1 | [elechouse.com](https://www.elechouse.com/product/ntag424-dna-13-56mhz-white-pvc-nfc-card-42x26mm/) |
| NFC.cards (tienda, Europa) | €1.59; €1.25 desde 1,000 | 1 | [nfc.cards](https://nfc.cards/en/white-cards/46-nfc-card-ntag424-dna.html) |
| Alibaba, fábrica A | US$0.30 (1,000–4,999); US$0.20 desde 5,000 | 1,000 | [alibaba.com](https://www.alibaba.com/product-detail/NXP-NTAG-424-DNA-NFC-Contactless-1600944594077.html) |
| Alibaba, varias fábricas | US$0.16–0.26 | 500 | [alibaba.com](https://www.alibaba.com/showroom/ntag-424-dna-pvc-card.html) |
| Alibaba, etiquetas y stickers 424 DNA | US$0.17–0.40; una muestra cuesta US$15.80 | 1,000–10,000 | [alibaba.com](https://www.alibaba.com/showroom/ntag-424-dna_4.html) |

Más tiendas para comparar: [shopnfc.com](https://www.shopnfc.com/en/70-ntag-dna) y [AliExpress](https://www.aliexpress.us/w/wholesale-nfc-tag-424.html). AliExpress permite pedir pocas unidades.

## 2. Comparación con la tarjeta común (NTAG215)

| | NTAG215 | NTAG 424 DNA |
|---|---|---|
| Precio en China | US$0.09–0.28 ([ABC RFID](https://abcrfid.com/?p=1339), [Alibaba](https://www.alibaba.com/showroom/ntag-424-dna_4.html)) | US$0.16–0.30 |
| ¿Se puede copiar? | **Sí**, con un teléfono, en segundos | **No.** Cada lectura lleva una firma AES y un contador que sube |
| Qué hace falta para grabarla | Un teléfono Android | Un lector USB para PC y un programa (ver sección 4) |

**En China la diferencia es de centavos.** Las dos son baratas. La 424 DNA es la que conviene, porque una tarjeta copiada es justamente el ataque que más daño hace en este negocio.

## 3. Llaveros NFC (opcional para los padres)

Los llaveros ya están en la demo. Dirección puede pedir **tarjeta o llavero** para cada adulto, y PequePass ve el formato en su pestaña.

- **Llavero NTAG215:** €0.39–0.47 ([idcolor.it](https://www.idcolor.it/en/slim-rfid-keyfob-nfc-ntag215.html)). El llavero plástico vacío (ABS) cuesta US$0.10–0.20 en China, con pedido mínimo de 100 ([made-in-china.com](https://www.made-in-china.com/products-search/hot-china-products/RFID_Tag.html)).
- **Llavero NTAG 424 DNA:** **no encontré un precio publicado.** Hay que pedir cotización a 3 fábricas de Alibaba con este texto: *"NTAG 424 DNA ABS keyfob, genuine NXP chip, 200 pcs, sample first"*. Si una fábrica hace la tarjeta, por lo general puede hacer el llavero.
- **Supuesto de trabajo:** el llavero cuesta entre US$0.30 y US$0.60 por unidad en China **(estimado)**.
- **Antes de ofrecerlo:** la antena del llavero es más chica, así que hay que acercarlo más al teléfono. Hay que probar que el teléfono de portería lo lee bien a la primera.

**Precio propuesto:** el llavero se cobra **igual que la tarjeta**. El de los titulares entra en el plan, y uno adicional cuesta US$8. Así el padre elige por comodidad, no por precio.

## 4. Lo que cuesta grabar las tarjetas 424 DNA

El teléfono puede **leer** una 424 DNA con Web NFC, pero **no puede configurarla**. Para poner las llaves y activar la firma de cada lectura (lo que NXP llama SUN/SDM) hace falta:

| Qué | Costo | Notas |
|---|---|---|
| Lector USB PC/SC (por ejemplo ACR1252U o ACR122U) | US$40–60, una vez **(estimado)** | Se conecta a la computadora de PequePass |
| Programa: NXP TagXplorer, o un script propio | Gratis | Lo hace PequePass, nunca el colegio |
| Tiempo por tarjeta, en lote | Unos segundos **(estimado; medirlo en la Fase 0a)** | 200 tarjetas caben en una tarde |

**Comprobar que el chip es original:** la app gratuita **NXP TagInfo** para Android hace la prueba de originalidad (firma de NXP). Hay que pasarla a cada muestra y a una parte de cada lote. Un chip falso, o una NTAG215 vendida como 424 DNA, no la pasa.

## 5. Lo que hay que saber antes de decidir

1. **La firma sirve si alguien la verifica.** Con internet, el servidor revisa la firma y el contador. Sin internet, la portería puede bloquear las lecturas repetidas (contador viejo), pero para revisar la firma necesitaría las llaves en el teléfono. Si se roban ese teléfono, se pierden las llaves. Por eso, en Modo Apagón la **foto sigue siendo obligatoria**.
2. **Nada de esto se ha probado con una tarjeta real.** Primero hay que comprar 10 tarjetas (las de Amazon sirven), configurar una con el lector USB y leerla con la página de la Fase 0a.
3. **Envío y aduana a Venezuela: hay que cotizarlos.** La cifra de US$0.50 por tarjeta puesta en Caracas es un **estimado**. Supone que 500 tarjetas (unos 3 kg) llegan por un casillero de Miami. Hay que pedir precio a 2 couriers.
4. **Pedido mínimo:** 500 tarjetas alcanzan para unos 2–3 colegios de 100 alumnos. Antes del primer colegio firmado, no hace falta comprar 500.

## 6. Cuánto cambia el modelo por cada 100 alumnos

El modelo (`founder/modelo-100-alumnos.md`) suponía **US$1.85 por tarjeta**. Por cada 100 alumnos se piden unas 170 tarjetas o llaveros de titulares y unos 17 adicionales.

| Compra | Costo por unidad | 187 unidades | Frente al modelo (US$346) |
|---|---|---|---|
| Amazon | US$3.00 | US$561 | US$215 más |
| Elechouse, desde 100 | US$2.50 | US$468 | US$122 más |
| China, puesta en Caracas **(estimado)** | US$0.50 | US$94 | **US$252 menos** |

Si se compra en China, la ganancia del primer año por cada 100 alumnos sube unos **US$250** sobre lo que dice el modelo. No se cambió el modelo porque el precio puesto en Caracas todavía no está cotizado. Cuando lo esté, hay que actualizar el supuesto de US$1.85.

## 7. Recomendación, paso a paso

1. **Ahora:** comprar las 10 tarjetas de Amazon (US$30) y un lector ACR1252U. Configurar una y probarla en la portería de la Fase 0a.
2. **Al mismo tiempo:** pedir muestras de tarjeta y de llavero 424 DNA a 3 fábricas de Alibaba (unos US$15–20 cada muestra) y pasarles **NXP TagInfo** al llegar.
3. **Con el primer colegio firmado:** pedir 500 tarjetas y 100 llaveros a la fábrica cuyas muestras pasaron la prueba, y cotizar el envío antes de pagar.
4. **Nunca** comprar un lote grande sin probar las muestras. Una tarjeta falsa se puede copiar, y eso borra la razón de pagar por la 424 DNA.
