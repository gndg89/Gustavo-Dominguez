# 20 estilos de motion graphics — guía práctica para guiones

Cómo usar esta guía:
- Elige **1 estilo principal** por video. Como mucho, un **acento** de otro estilo en un beat concreto.
- Las paletas son **punto de partida**: si el cliente tiene marca, mandan sus HEX. Siempre **un solo acento dominante**.
- Los fps indican lo habitual; en Modo A manda el fps del `crudo.mp4`.
- "Nano Banana" indica si el estilo suele pedir assets generados (ver `nano-banana-assets.md`). Por defecto, todo es código.
- El sonido es procedural (Web Audio / síntesis en código) o SFX sincronizados al frame; BPM orientativo.

| # | Estilo | Úsalo cuando el guion… | BPM |
|---|--------|------------------------|-----|
| 1 | Particles | habla de tecnología, ciencia o ideas abstractas que convergen | 90-110 |
| 2 | Liquid morph | explica algo orgánico donde una idea fluye en otra | 80-100 |
| 3 | Holographic | revela un producto/servicio estrella premium | 95-110 |
| 4 | Neon glow | es una promo nocturna, evento o Reel enérgico | 120-128 |
| 5 | Wireframe 3D | explica cómo funciona un objeto o proceso técnico | 100-115 |
| 6 | Glassmorphism | muestra apps, interfaces o comparativas modernas | 100-120 |
| 7 | Kinetic typography | se apoya en frases potentes, gancho palabra a palabra | 110-130 |
| 8 | Isometric | describe un recorrido de punta a punta | 100-115 |
| 9 | Clay 3D | tiene tono cercano, amable, marca con mascota | 90-105 |
| 10 | ASCII art | trata de automatización, bots, código, herramientas tech | 110-125 |
| 11 | Gradient mesh | es una intro sobria, podcast o marca personal premium | 70-90 |
| 12 | Comic book | plantea problema → solución o anuncia una función | 110-125 |
| 13 | Split-flap | revela métricas, precios, hitos o datos duros | 100-120 |
| 14 | Retro VHS | juega con nostalgia o antes/después | 85-100 |
| 15 | Halftone | cuenta una historia editorial o una evolución | 85-100 |
| 16 | Bauhaus | visualiza datos, crecimiento, geometría limpia | 100-115 |
| 17 | Pixel art | habla de logros, rachas, gamificación | 120-140 |
| 18 | Blueprint | despieza un producto o tratamiento | 95-110 |
| 19 | Art deco | invita a un evento exclusivo o lujo clásico | 90-105 |
| 20 | Neo-brutalism | vende directo: oferta, anuncio, CTA agresivo | 115-130 |

---

## 1. Particles
- **Cuándo:** intros, tecnología, ciencia, IA, conceptos abstractos que se ordenan ("todo converge en…").
- **Paleta:** fondo `#05070D`, partículas `#E8EEF7`, acento `#3D8BFF` (o el de marca).
- **Movimiento:** nube dispersa → convergencia en forma/logo/palabra; deriva lenta con ruido; explosión controlada en el clímax. Canvas 2D, 2-6k partículas, respetar 60 fps.
- **Sonido:** pad granular ascendente + "shimmer" en la convergencia; sub-hit en el impacto.
- **Hilo conductor natural:** el enjambre que se reagrupa en cada beat.
- **Nano Banana:** no.

## 2. Liquid morph
- **Cuándo:** explainers orgánicos, salud, finanzas, bienestar: una idea fluye en otra sin cortes.
- **Paleta:** fondo `#F4F1EC`, texto `#1B1B1F`, acento `#00A88F`.
- **Movimiento:** blobs SVG con morph de paths (mismo nº de puntos), metaballs con filtro goo; easing `sine.inOut`, transiciones de 0.8-1.2 s.
- **Sonido:** "bloop" suave filtrado en cada morph, cama ambient con low-pass que se abre al CTA.
- **Hilo conductor natural:** la gota que muta de forma escena a escena.
- **Nano Banana:** opcional (objeto en vidrio/líquido para el producto).

## 3. Holographic
- **Cuándo:** revelación premium de producto o servicio estrella, fondo oscuro.
- **Paleta:** fondo `#07080C`, texto `#F5F7FA`, iridiscencia de 3 tonos fríos con **un** acento sólido (`#9B7BFF`).
- **Movimiento:** barridos de brillo (gradiente cónico animado en máscara), scanlines sutiles, rotación 3D lenta, aparición por capas de luz.
- **Sonido:** swell sintético + "glint" metálico en cada barrido; drop grave en el reveal.
- **Nano Banana:** sí, para el producto hero (objeto recortado con acabado cromo/vidrio).

## 4. Neon glow
- **Cuándo:** promos nocturnas, eventos, Reels enérgicos, fiestas, gimnasios.
- **Paleta:** fondo `#0A0612`, texto `#FFFFFF`, acento único `#FF2E88` (el glow sale del acento; no arcoíris).
- **Movimiento:** trazado de líneas con `stroke-dashoffset`, flicker de encendido (2-3 parpadeos, no más), glow con `drop-shadow` en capas, pulsos al beat.
- **Sonido:** zumbido de tubo al encender, synth bass a 120-128 BPM, clap en cada corte.
- **Nano Banana:** no.

## 5. Wireframe 3D
- **Cuándo:** explicar cómo funciona un objeto, una anatomía o un proceso técnico paso a paso.
- **Paleta:** fondo `#0B0F14`, líneas `#8FA3B8`, acento `#00E0B8` en la pieza que se explica.
- **Movimiento:** malla que se dibuja, órbita de cámara lenta, explosión de piezas con callouts, relleno sólido solo en la pieza activa.
- **Sonido:** ticks de precisión, whoosh corto por pieza, tono sostenido que sube por paso.
- **Nano Banana:** no (excepto un render final "sólido" opcional del objeto).

## 6. Glassmorphism
- **Cuándo:** mostrar interfaces, apps, dashboards, comparativas modernas.
- **Paleta:** fondo suave `#E9EEF5` con 2 manchas difusas de color, paneles `rgba(255,255,255,0.35)` + `backdrop-filter: blur(24px)`, texto `#0F172A`, acento `#4F46E5`.
- **Movimiento:** paneles que se deslizan en profundidad (z + blur), parallax entre capas, reflejos que barren el borde. Todo UI en HTML/CSS, nunca en imagen.
- **Sonido:** clicks UI limpios, "tap" suave en cada panel, cama lo-fi.
- **Nano Banana:** no (la UI siempre es código).

## 7. Kinetic typography
- **Cuándo:** Reels de frases potentes, ganchos hablados palabra por palabra al beat.
- **Paleta:** fondo `#0E0E0E` o `#F2EFE9`, texto en contraste máximo, **un** acento para la palabra clave (`#FFD400`).
- **Movimiento:** cada palabra entra en su timestamp de `words_clean.json`; escalas, rotaciones y máscaras distintas según peso semántico; la palabra clave rompe la retícula. Tipos pesados (Termina Heavy, Inter Tight Black).
- **Sonido:** percusión seca por palabra fuerte, riser antes del remate, silencio dramático de 2-4 frames antes del golpe.
- **Nano Banana:** no.

## 8. Isometric
- **Cuándo:** procesos de punta a punta: compra, logística, recorrido del paciente o cliente.
- **Paleta:** fondo `#F3F5F9`, superficies `#FFFFFF` / `#D9DEE8` / `#AEB7C6`, acento `#FF6B3D` para el "protagonista" que recorre.
- **Movimiento:** cámara que viaja por el mapa isométrico, piezas que suben desde el suelo con `back.out`, el protagonista avanza por un camino continuo.
- **Sonido:** pops por pieza, pasos rítmicos, "ding" al completar cada etapa.
- **Hilo conductor natural:** el camino/flecha que conecta todas las estaciones.
- **Nano Banana:** opcional (objetos isométricos con textura).

## 9. Clay 3D
- **Cuándo:** marcas amigables, tono cercano, mascotas, explicaciones cálidas, infantil.
- **Paleta:** fondo `#FBE9D7`, texto `#3A2A20`, acento `#FF7A59`; colores pastel saturados.
- **Movimiento:** squash & stretch, rebotes con `elastic.out` contenido, objetos que "respiran".
- **Sonido:** boings blandos, marimba, pops de goma.
- **Nano Banana:** sí, casi siempre (objetos/stickers clay recortados con el mismo Style Lock).

## 10. ASCII art
- **Cuándo:** herramientas tech, automatización, bots, código, ciberseguridad.
- **Paleta:** fondo `#000000`, caracteres `#C8FFD4` o `#E6E6E6`, acento `#00FF66`.
- **Movimiento:** imágenes/formas convertidas a rejilla de caracteres, decodificado tipo "scramble", cursor parpadeante, scroll de terminal.
- **Sonido:** tecleo mecánico, bips de terminal, bitcrush ligero.
- **Nano Banana:** no (si hace falta una figura, se genera la forma y se rasteriza a ASCII en código).

## 11. Gradient mesh
- **Cuándo:** intros sobrias, podcasts, marca personal premium, citas.
- **Paleta:** 3-4 tonos análogos (`#1E1B4B` → `#4338CA` → `#A5B4FC`), texto `#FFFFFF`; el acento es el tono más claro.
- **Movimiento:** malla de gradiente que deriva muy lento (shader o varios radial-gradients animados), tipografía que aparece con tracking que se cierra. Ritmo calmado.
- **Sonido:** pad cálido, piano suave, sin percusión agresiva.
- **Nano Banana:** no.

## 12. Comic book
- **Cuándo:** anuncios de funciones, situaciones problema → solución en viñetas.
- **Paleta:** fondo `#FFF7E0`, tinta `#111111`, acento `#E63946`; tramas de puntos.
- **Movimiento:** viñetas que se ensamblan, cámara que entra de una viñeta a la siguiente (la viñeta se convierte en la escena), onomatopeyas dibujadas en SVG (no fuente de sistema).
- **Sonido:** whooshes cartoon, impactos "pow", pasada de página.
- **Nano Banana:** opcional (ilustración de personaje en estilo cómic **sin bocadillos ni texto**).

## 13. Split-flap
- **Cuándo:** revelar métricas, estadísticas, hitos, precios o datos duros.
- **Paleta:** fondo `#101010`, fichas `#1C1C1C` con texto `#F2F2F2`, acento `#FFB000` en el dato final.
- **Movimiento:** fichas que giran en `rotateX` con stagger por carácter, desaceleración al aterrizar en el número correcto.
- **Sonido:** clac-clac mecánico sincronizado a cada flip, "thunk" final más grave.
- **Nano Banana:** no.

## 14. Retro VHS
- **Cuándo:** nostalgia, antes/después, anuncios llamativos. Trabajar a **30 fps**.
- **Paleta:** negros levantados `#141414`, texto `#F0F0F0`, acento `#FF3B3B`; aberración cromática RGB.
- **Movimiento:** tracking lines, jitter vertical, glitch en transiciones, timestamp REC (en HTML).
- **Sonido:** hiss de cinta, rebobinado, wow & flutter en la música.
- **Nano Banana:** opcional (B-roll "foto de época", luego degradado en código).

## 15. Halftone
- **Cuándo:** storytelling editorial, historia, evolución de un tema estilo revista impresa.
- **Paleta:** papel `#F1EADB`, tinta `#1A1A1A`, acento `#D7263D` (tinta spot).
- **Movimiento:** imágenes que se revelan por trama de puntos, recortes de papel, desplazamientos de layout tipo maqueta.
- **Sonido:** papel, imprenta, máquina de escribir, cama acústica.
- **Nano Banana:** sí (fotos/ilustraciones editoriales que luego se tratan con halftone en código).

## 16. Bauhaus
- **Cuándo:** visualización de datos, gráficos de crecimiento, geometría limpia.
- **Paleta:** fondo `#EFE9DD`, negro `#111111`, acento único `#D62828` (amarillo/azul solo como apoyo mínimo).
- **Movimiento:** círculos, cuadrados y barras que se transforman en el gráfico; retícula estricta; movimientos lineales con aterrizaje preciso.
- **Sonido:** percusión minimal, woodblock, notas que suben con la gráfica.
- **Hilo conductor natural:** el círculo que se convierte en dato, barra y CTA.
- **Nano Banana:** no.

## 17. Pixel art
- **Cuándo:** logros, gamificación, rachas, anuncios divertidos.
- **Paleta:** paleta limitada de 8-16 colores, fondo `#1D1B2F`, acento `#FFD23F`. `image-rendering: pixelated`.
- **Movimiento:** animación por pasos (`steps()`), saltos, barras de vida/XP, monedas.
- **Sonido:** chiptune, coin, power-up, 8-bit jingle al CTA.
- **Nano Banana:** no (sprites en código o SVG de rejilla).

## 18. Blueprint
- **Cuándo:** despiece técnico, anatomía de un tratamiento o producto en cuadrícula azul.
- **Paleta:** fondo `#0B3D91`, líneas `#CFE3FF`, acento `#FFFFFF` o `#FFD166` para cotas clave.
- **Movimiento:** cuadrícula que se dibuja, cotas y flechas que se trazan, piezas que se separan con etiquetas HTML.
- **Sonido:** lápiz técnico, regla, ticks de medición.
- **Nano Banana:** opcional (ilustración técnica de línea blanca **sin cotas ni texto**).

## 19. Art deco
- **Cuándo:** invitaciones, eventos exclusivos, lujo clásico, gala.
- **Paleta:** fondo `#0D0D0D`, oro `#C9A227` como único acento, crema `#F3E9D2`.
- **Movimiento:** simetría radial, abanicos y marcos que se despliegan, líneas doradas que se trazan; ritmo elegante.
- **Sonido:** swing/jazz de big band suave, campanillas, brillo metálico.
- **Nano Banana:** opcional (textura dorada u objeto de lujo recortado).

## 20. Neo-brutalism
- **Cuándo:** anuncios directos en redes, ofertas, descuentos, CTA agresivo.
- **Paleta:** fondo `#FFF4D6`, negro `#000000` para bordes de 4-6 px y sombra dura desplazada, acento `#FF5C00`.
- **Movimiento:** bloques que caen con golpe seco, sombra dura que se desplaza, botones que se "presionan" (sombra → 0).
- **Sonido:** golpes secos, clicks gruesos, beat directo.
- **Nano Banana:** opcional (stickers de producto recortados).

---

## Combinaciones recomendadas (base + acento)
- **Clínica / salud:** Liquid morph base + Blueprint en el beat del tratamiento.
- **SaaS / app:** Glassmorphism base + Kinetic typography en el gancho.
- **Resultados / caso de éxito:** Bauhaus base + Split-flap en la cifra final.
- **Marca personal:** Gradient mesh base + Halftone en la anécdota.
- **Oferta flash:** Neo-brutalism base + Kinetic typography en el precio.
