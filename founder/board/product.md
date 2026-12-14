# Lente de Producto
Score: 4/10 | Vote: FUND IF

## Lo que es fuerte
- El momento central es claro y vale la pena: un adulto llega a la puerta, toca una tarjeta, la portería ve foto, vehículo y niños, y el salón recibe el aviso. Eso cabe en una frase y es el producto.
- El diseño de fallo es serio. Modo Apagón con indicador de antigüedad de la caché, validación visual obligatoria en cada escaneo y auditoría append-only muestran cuidado en las partes que nadie ve.
- La doble aprobación parental y la revocación unilateral son una regla de experiencia propia, no una función copiada. Según el brief, la investigación previa no encontró a nadie que la ofrezca.
- Los criterios del piloto (≥ 85% de familias activas, < 3 s en puerta, 0 entregas indebidas) son medibles y se acordaron de antemano.
- **Sobre la junta anterior:** en el papel, el rediseño responde a las preocupaciones de esta lente (plan de fallo y riesgo de que todo dependa del fundador). Pero las resolvió agregando piezas, no simplificando, y nada se ha probado en una portería real.

## Lo que lo mataría (los 3 principales, el más peligroso primero)
1. **Se diseñó desde el escritorio, no desde la puerta.** Nadie ha visitado una portería. La lente pide partir de la experiencia y trabajar hacia atrás. Aquí se especificaron 6 vías de retiro (NFC, QR rotativo, pase QR de un solo uso, retiro manual, PDF y vista de maestra) sin haber visto ni una sola hora pico de salida. Si el portero, con la fila de carros y el sol de frente, no usa el teléfono, todo lo demás sobra. Además, 6 de 20 directores simulados "no ven el problema", y una experiencia que no se ha observado no puede responder a eso.
2. **Falta de foco: la Fase 1 creció en vez de achicarse.** Importador con cuatro fuentes, kiosco, pool de tarjetas, modo apagón, PDF, vista de maestra, continuidad, borrado certificado, tablero y tres planes de precio, todo con un solo desarrollador y cero código. Cada pieza es razonable, pero juntas no lo son. Según el CFO, el margen depende de que el soporte no pase de ~1.5 h/mes, y cada pieza agrega superficie de soporte.
3. **Demasiadas costuras entre personas y sistemas.** Padres, operador vinculador, portero, maestra, TV, teléfono, caché, kiosco, SAE/Colegia/Excel. Cada traspaso es un punto donde la experiencia se rompe. Ejemplos: la TV sin señal, el padre sin tarjeta, la foto vieja o el importador que trae datos sucios. El fundador no controla la experiencia completa (la conectividad, el personal del colegio, los datos de origen), y la confianza, que fue la principal objeción, se pierde precisamente en esas costuras.

## Las preguntas que le haría al fundador
- ¿Cuál es la única cosa que PequePass debe hacer de forma brillante? Dígala en una frase, sin "y".
- ¿Cómo se ven los primeros cinco minutos de un portero el lunes del piloto, paso a paso y con cola de carros?
- Si solo pudiera entregar 3 de las piezas de la Fase 1, ¿cuáles serían y qué cortaría?
- ¿Por qué un director que "ya paga un sistema escolar" sentiría que esto es otra cosa? (Lo puede responder /founder-consumer con directores reales o con un panel ajustado).
- ¿Qué hacen hoy Carnet Plus y SAE en la puerta, concretamente? (Lo responde /founder-competitors leyendo sus páginas completas).
- ¿Cuántas horas reales de soporte requiere la versión recortada? (Lo responde /founder-cfo con datos del piloto).

## Si FUND IF: las condiciones
1. **Ir a la puerta antes de escribir código.** Observar al menos 3 salidas reales en kínderes distintos y redactar el recorrido del portero, del padre y de la maestra a partir de lo que se vio.
2. **Cortar la Fase 1 a un solo recorrido:** escaneo NFC con foto en la puerta, aviso al salón, retiro manual registrado como contingencia y caché local con su indicador de antigüedad. Importador múltiple, QR rotativo, kiosco, borrado certificado y planes PUERTA_SALON/RED pasan a la Fase 2, salvo que la observación en la puerta pruebe que alguno es indispensable.
3. **Un solo colegio piloto, con el fundador presente en la puerta** las primeras semanas, midiendo cada costura que falle y las horas de soporte reales.
4. **Un pitch de una frase** que un director entienda sin explicación, probado con directores reales antes de ampliar el alcance.
