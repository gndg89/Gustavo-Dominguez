# Junta directiva v2.0: PequePass / KidTap

Memos completos en `founder/board/` (offers.md, monopoly.md, product.md). La junta v1 está archivada en `founder/board-v1/`. La junta aplica marcos publicados; sus miembros no son ni hablan por los autores de esos marcos.

## El voto

**2 FUND IF · 1 PASS. Puntaje promedio: 3.3 / 10** (v1: 3 FUND IF, 4.3 / 10).

| Lente | v1 | v2.0 |
| --- | --- | --- |
| Ofertas | 4 · FUND IF | **3 · PASS** |
| Monopolio | 4 · FUND IF | 3 · FUND IF |
| Producto | 5 · FUND IF | 4 · FUND IF |

**El rediseño mejoró el producto y bajó la nota.** Los tres reconocen que la v2.0 responde bien a lo operativo: plan de fallo, Modo Apagón, persona única, metas medibles. Pero la junta v1 pidió dos cosas antes de seguir programando, **visitar una portería real y conseguir el compromiso de un director**, y ninguna se hizo. Entre tanto, la Fase 1 creció en lugar de achicarse, y la segunda ronda del panel mostró que bajar el precio no hizo que nadie aceptara pagar.

## Riesgos que señaló más de un miembro (primero)

1. **El mercado no siente el dolor, y nadie ha ido a comprobarlo.** *(los tres)* "No ven el problema" subió de 5 a 6 de 20 con la mejor oferta, y ningún director simulado aceptó pagar. No hay porterías visitadas, ningún director real y ningún conteo de kínderes de 60+ alumnos.
2. **La Fase 1 creció en vez de enfocarse.** *(Producto y Monopolio; Ofertas lo menciona)* Importador con cuatro fuentes, kiosco, pool de tarjetas, Modo Apagón, PDF, vista de maestra, continuidad, borrado certificado, tablero y tres planes, con un solo desarrollador y sin código. Además, cada pieza agrega soporte, y el margen depende de que el soporte no pase de 1.5 h/mes, una cifra sin medir.
3. **SAE y los sistemas escolares ya están dentro del colegio.** *(Monopolio y Ofertas)* SAE tiene app de representantes, control de acceso y carnet QR. "Ya pago un sistema escolar" se repite en el panel, y el propio diseño trae un importador desde SAE. Una función como la doble aprobación se copia en meses.
4. **No hay distribución ni prueba.** *(Ofertas y Monopolio)* Cero colegios, cero casos, y las horas de venta no se cuentan. Un director no compra una especificación.

Riesgos propios de un solo miembro:
- **Ofertas: se compite por precio.** Se bajó de $3 a $1.50 y nadie aceptó pagar, mientras las objeciones de precio subieron de 3 a 5. Abaratar no lo volvió deseable. La lente pide probar **$3 o más con una oferta más fuerte**, no seguir bajando.
- **Producto: demasiadas costuras.** Padre, operador, portero, maestra, TV, teléfono, caché, kiosco e importador: la confianza se pierde en los traspasos.

## Condiciones (checklist para el resto del pack)

**Antes de escribir más código** (las tres lentes):
- [ ] **Visitar porterías reales**: al menos 3 salidas en kínderes distintos (Producto, Monopolio) y hasta 10 directores para documentar el dolor en sus propias palabras (Ofertas). Escribir el recorrido del portero, del padre y de la maestra a partir de lo que se vea.
- [ ] **Compromiso escrito de al menos 1 director real**: un piloto aceptado con el precio de salida ya pactado (Monopolio) o una carta de intención o prepago reembolsable de la activación (Ofertas). *Sin esto, Monopolio también pasa a PASS.*
- [ ] **Nicho escrito y contado**: una zona de Caracas y un tamaño mínimo de plantel, con el número real de kínderes (Monopolio, Ofertas) → `/founder-competitors`.

**Sobre el producto:**
- [ ] **Recortar la Fase 1 a un solo recorrido**: NFC con foto en la puerta, aviso al salón, retiro manual registrado y caché local con indicador de antigüedad (Producto, Monopolio). El QR rotativo, el kiosco, el importador múltiple, el borrado certificado y los planes PUERTA_SALON/RED pasan a la Fase 2, salvo que la portería pruebe que alguno es indispensable.
- [ ] **Un solo piloto, con el fundador en la puerta** las primeras semanas, midiendo las horas reales de soporte (Producto).
- [ ] **Un pitch de una frase, sin "y"**, probado con directores reales (Producto).

**Sobre la estrategia:**
- [ ] **Decidir la posición frente a SAE**: socio o canal, o una razón escrita de por qué un colegio con SAE pagaría además por esto (Monopolio).
- [ ] **Foso del año 3 en una página**, con la métrica que demuestre que se está construyendo (Monopolio).
- [ ] **Probar un precio de $3 o más con la oferta reforzada** antes de bajar más (Ofertas) → `/founder-pricing` con directores reales.
- [ ] **Margen confirmado con horas medidas**, incluidas las horas de venta (Ofertas, Monopolio) → `/founder-cfo`.

## Desacuerdos que se mantienen

- **Pasar o seguir.** Ofertas pasa: no ve un mercado que sienta el dolor. Monopolio y Producto financian con condiciones, porque el ángulo (doble aprobación, kínderes, contexto de apagones) no lo reclama nadie y el experimento cuesta poco en caja (~$305).
- **El precio.** Ofertas quiere subirlo ($3+) con una oferta más fuerte y dejar de competir por precio. El CFO y el panel empujaron hacia abajo. Monopolio no opina sobre el precio: le importa el nicho.
- **Qué tan valioso es lo construido en papel.** Monopolio ve en el Modo Apagón un know-how local que un competidor extranjero no trae. Producto ve esas mismas piezas como costuras de más mientras nadie haya visto una portería.

## La versión más fuerte que ve la junta

No es la v2.0 tal como se presentó. **La versión más fuerte es más chica, más cara y validada en la calle antes del código.** Un servicio de puerta para kínderes privados de 60+ alumnos en **una sola zona** de Caracas, con un solo recorrido impecable: tarjeta, cara en el teléfono, aviso al salón, contingencia manual registrada y una caché que avisa cuando está vieja. Ese recorrido se diseña después de observar tres salidas reales. Se vende a directores que ya sintieron el miedo, con garantías por escrito y a un precio que no compita con SAE en lo barato, sino que se justifique por lo que SAE no hace en la reja. El primer hito no es la Fase 1A con tests en verde: es **un director real que firme un piloto con el precio de salida ya pactado**. Con eso, la arquitectura v2.0 (pool de tarjetas, Modo Apagón, anti bus-factor) es el plan correcto para crecer después. Sin eso, es una muy buena especificación de un negocio que todavía no existe.
