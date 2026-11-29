# Nano Banana — dirección de arte y pipeline de assets para HyperFrames

Nano Banana es el **motor nativo de imagen** del entorno local
(`/Users/gustavodominguez/Desktop/Editor Videos`, ver `entorno-y-calidad.md` §4). Se usa
para lo que el código no puede igualar en textura y realismo. **Todo lo demás —y toda la
animación— es código en HyperFrames.**

---

## 1. Nano Banana vs. código

| Usar **código** (SVG / HTML / CSS / Canvas + GSAP) | Usar **Nano Banana** |
|----------------------------------------------------|----------------------|
| Tipografía, subtítulos, titulares, cifras | Objetos 3D o editoriales con textura real (porcelana, vidrio, metal, tela, comida) |
| Pastillas de texto, etiquetas, callouts, flechas | Stickers / "emojis" táctiles custom (reemplazo obligatorio de emojis Noto/sistema) |
| UI, apps, dashboards, botones | Ilustraciones anatómicas, médicas o de producto de alto detalle |
| Gráficas, barras, contadores, mapas | B-roll fotorrealista o conceptual (escenas, ambientes, metáforas visuales) |
| Líneas animadas, hilo conductor, formas, fondos geométricos | Texturas de fondo complejas (papel, mármol, tela) si el estilo las pide |
| Transiciones, máscaras, morphs, partículas | — |

Regla práctica: si se puede dibujar en SVG en <15 minutos y quedar premium, **es código**.
Si el beat necesita materia, luz o realismo, **es Nano Banana**. Si necesita movimiento
real filmado (Modo C), puede ser Veo/Higgsfield: va en el mismo manifest, tipo `broll`,
indicando el motor, y cuenta en el total de llamadas.

---

## 2. Regla de Cero Texto

- **Prohibido** pedir a Nano Banana texto, letras, números, etiquetas, carteles, pantallas
  con interfaz legible o logos con letras.
- Todo prompt termina con: `no text, no letters, no numbers, no logos, no watermark, no signage`.
- Si una escena "lleva" texto (un cartel, una pantalla, un frasco con etiqueta), se genera
  **vacía/lisa** y el texto se coloca después en HTML dentro de HyperFrames, alineado y
  animado.
- Un asset con texto basura o pseudo-letras **se rechaza** en la verificación (§6).

---

## 3. Art Direction Lock (Style Lock)

Todos los prompts de un mismo video comparten **literalmente** el mismo bloque de estilo,
pegado al final de cada prompt. Así ningún asset desentona con otro.

Plantilla del Style Lock (rellenar con los datos del proyecto, en inglés):

```
STYLE LOCK: <iluminación>, <lente o acabado>, <materiales>, <set/fondo>,
color palette strictly limited to <fondo HEX>, <texto/oscuro HEX> and accent <acento HEX>,
<nivel de detalle>, consistent art direction across the series,
no text, no letters, no numbers, no logos, no watermark, no signage.
```

Bloques de referencia según estilo (ver `estilos-20.md`):
- **Editorial premium / clínica:** `soft diffused studio lighting from upper left, 50mm lens, shallow depth of field, matte porcelain and frosted glass materials`
- **Clay 3D:** `soft global illumination, handmade clay material with subtle fingerprints, rounded chunky shapes, pastel set`
- **Holographic / tech:** `dark studio, rim light, iridescent chrome and glass, subtle reflections, deep black background`
- **Halftone / editorial impreso:** `documentary photography, natural window light, 35mm lens, slight film grain` (el halftone se aplica luego en código)
- **Neo-brutalism:** `hard flat lighting, bold saturated plastic material, crisp edges` (la sombra dura la pone CSS)

Reglas:
- Un solo acento en HEX, el mismo del LOOK.
- Misma dirección de luz en todos los assets (si la sombra CSS cae a la derecha-abajo, la
  luz del asset viene de arriba-izquierda).
- Misma familia de materiales en todo el video.

---

## 4. Estrategia de fondo y encuadre

### 4.1 `broll` (pantalla completa o split-screen)
- Generar en la **proporción exacta** del destino: `9:16` (1080x1920) o `16:9` (1920x1080);
  para split-screen, la proporción de la mitad que ocupará.
- Pedir **aire limpio** donde caerán subtítulos o logo: en 9:16, sujeto principal entre
  el 20 % y el 70 % de la altura; zona inferior (80-100 %) y superior (0-12 %, o tercio
  superior si hay zona de marca) con fondo simple y sin detalles importantes.
- Frase en el prompt: `vertical 9:16 composition, main subject centered between 20% and 70% of the frame height, clean uncluttered negative space at the top and bottom for overlays`.
- Dejar margen de escena para que el Ken Burns / parallax no muestre bordes (escalar
  1.08-1.12 en GSAP).

### 4.2 `objeto_recortado` (objetos, íconos, stickers flotantes)
- Objeto **centrado**, con **margen generoso** (ocupa ~60-70 % del lienzo), sin cortar
  bordes, proporción `1:1`.
- **Fondo plano uniforme de alto contraste:**
  - blanco puro `#FFFFFF` para objetos oscuros o de color;
  - negro puro `#000000` si el objeto es blanco, plateado o brillante.
- **Sin sombra proyectada** sobre el fondo (la sombra la pone CSS después, coherente con
  la luz del video), sin reflejo de suelo, sin viñeteado.
- Frase en el prompt: `single isolated object centered with generous empty margin on all sides, nothing cropped, on a perfectly flat pure white (#FFFFFF) seamless background, no cast shadow, no floor reflection, no vignette`.

---

## 5. Plantillas de prompt (inglés, optimizado para Nano Banana)

Nano Banana responde mejor a **frases descriptivas completas** que a listas de keywords.
Estructura: sujeto → material/detalle → encuadre/fondo → Style Lock.

**objeto_recortado**
```
A <objeto> made of <material>, <detalle concreto de forma/textura>, <ángulo: three-quarter view / front view>.
Single isolated object centered with generous empty margin on all sides, nothing cropped,
on a perfectly flat pure white (#FFFFFF) seamless background, no cast shadow, no floor reflection.
<STYLE LOCK>
```

**sticker / emoji custom**
```
A tactile 3D sticker-style icon of <concepto>, chunky rounded shapes, <material: matte clay / soft vinyl / glossy enamel>,
thin even white die-cut border around the shape, front view, centered with generous margin,
on a perfectly flat pure <white|black> background, no cast shadow.
<STYLE LOCK>
```

**broll**
```
<Escena concreta: quién/qué, dónde, acción congelada>, <momento de luz>, <punto de vista de cámara>.
Vertical 9:16 composition, main subject between 20% and 70% of the frame height,
clean uncluttered negative space at the top and bottom for overlays.
<STYLE LOCK>
```

---

## 6. Pipeline técnico (orden obligatorio)

1. **Manifest y confirmación.** Mostrar el Asset Manifest y el total de llamadas;
   esperar el OK del usuario antes de gastar créditos.
2. **Generar** con el cliente/script local detectado (`entorno-y-calidad.md` §4). Guardar
   el original en `hf/media/gen/raw/<ID>.png`.
3. **Recortar** cada `objeto_recortado` a PNG transparente con el Python de `.venv-e3n`
   (script §6.1) → `hf/media/gen/<ID>.png`. Los `broll` se copian tal cual a
   `hf/media/gen/` (o a JPG/WebP de alta calidad si pesan mucho).
4. **Verificar visualmente** cada asset (abrir la imagen y, para recortes, componerla sobre
   gris medio `#808080` y sobre el fondo real del video):
   - sin texto basura ni pseudo-letras; sin logos;
   - sin artefactos (dedos extra, geometría rota, bordes derretidos);
   - recorte limpio: sin halo blanco/negro, sin restos de fondo, sin bordes cortados;
   - coherente con el Style Lock (luz, material, paleta);
   - `broll`: aire limpio en las zonas de overlay.
   Regenerar **solo** lo defectuoso, avisando del coste extra.
5. Recién entonces: `build.py` → rondas de QUALITY CHECK.

Nunca guardar nada en `/private/tmp`: todo dentro de `<proyecto>/hf/media/gen/`.

### 6.1 Script de recorte (Pillow + numpy, sin dependencias extra)

Guardarlo en el proyecto como `hf/tools/recortar_fondo.py` si no existe. Solo elimina el
fondo **conectado con los bordes** (los blancos/negros interiores del objeto se
conservan), estima la cobertura real en el borde y des-premultiplica para que no quede
halo. Avisa si el objeto toca el borde (señal de regenerar con más margen).

```bash
PY="/Users/gustavodominguez/Desktop/Editor Videos/.venv-e3n/bin/python3"
"$PY" -c "import PIL, numpy"   # comprobar dependencias
"$PY" hf/tools/recortar_fondo.py hf/media/gen/raw/01_objeto.png hf/media/gen/01_objeto.png --bg white
"$PY" hf/tools/recortar_fondo.py hf/media/gen/raw/02_objeto.png hf/media/gen/02_objeto.png --bg black
```

```python
#!/usr/bin/env python3
"""Recorta un asset de Nano Banana generado sobre fondo plano (#FFFFFF o #000000)
a PNG transparente. Solo Pillow + numpy (entorno .venv-e3n).

Uso:
  "$PY" recortar_fondo.py hf/media/gen/raw/01_x.png hf/media/gen/01_x.png --bg white
  "$PY" recortar_fondo.py in.png out.png --bg black --pad 24

Solo elimina el fondo CONECTADO con los bordes (flood fill), así que los blancos/negros
interiores del objeto se conservan. Bordes suaves y sin halo (des-premultiplicado).
"""
import argparse, sys
import numpy as np
from PIL import Image, ImageDraw

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("dst")
    ap.add_argument("--bg", choices=["white", "black"], default="white")
    ap.add_argument("--t0", type=float, default=10.0, help="distancia RGB: fondo puro (alpha 0)")
    ap.add_argument("--t1", type=float, default=48.0, help="distancia RGB máx. considerada fondo (flood fill)")
    ap.add_argument("--edge", type=int, default=2, help="px de franja de borde hacia dentro del objeto")
    ap.add_argument("--pad", type=int, default=16, help="margen transparente tras recortar")
    a = ap.parse_args()

    img = Image.open(a.src).convert("RGB")
    rgb = np.asarray(img).astype(np.float32)
    h, w, _ = rgb.shape
    bg = np.array([255, 255, 255] if a.bg == "white" else [0, 0, 0], np.float32)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))

    # 1) Comprobar que el borde es realmente fondo (si no, el objeto toca el borde)
    border = np.concatenate([dist[0], dist[-1], dist[:, 0], dist[:, -1]])
    frac_bg = float((border < a.t1).mean())
    if frac_bg < 0.97:
        print(f"AVISO: solo {frac_bg:.0%} del borde es fondo; el objeto toca el borde o el fondo no es plano. Regenerar con más margen.", file=sys.stderr)

    # 2) Flood fill desde el borde sobre la máscara "parece fondo"
    near = Image.fromarray(np.where(dist < a.t1, 255, 0).astype(np.uint8), "L").copy()  # copy: imagen editable
    step = max(1, min(w, h) // 64)
    seeds = [(x, y) for x in range(0, w, step) for y in (0, h - 1)] + \
            [(x, y) for y in range(0, h, step) for x in (0, w - 1)]
    for s in seeds:
        if near.getpixel(s) == 255:
            ImageDraw.floodfill(near, s, 128)
    bgmask = np.asarray(near) == 128

    # 3) Alpha: 0 en el fondo conectado; en la franja de borde (fondo + 2 px hacia dentro)
    #    se estima la cobertura real = dist / dist del color de objeto vecino (máx. local 7x7)
    def win(arr, r, fn):
        p = np.pad(arr, r, mode="edge")
        v = np.lib.stride_tricks.sliding_window_view(p, (2 * r + 1, 2 * r + 1))
        return fn(v, axis=(-1, -2))
    band = win(bgmask, a.edge, np.max)
    ref = np.maximum(win(dist, 3, np.max), a.t1)
    alpha = np.ones((h, w), np.float32)
    alpha[band] = np.clip(dist[band] / ref[band], 0.0, 1.0)
    alpha[bgmask & (dist < a.t0)] = 0.0

    # 4) Des-premultiplicar para quitar el halo blanco/negro en los bordes
    a3 = np.maximum(alpha, 1e-3)[..., None]
    col = np.clip((rgb - (1.0 - a3) * bg) / a3, 0, 255)
    col = np.where(alpha[..., None] > 0, col, 0)

    out = np.dstack([col, alpha * 255.0]).astype(np.uint8)
    res = Image.fromarray(out, "RGBA")

    # 5) Recortar al contenido + margen
    bbox = res.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox is None:
        sys.exit("ERROR: no queda objeto tras el recorte (¿fondo equivocado? prueba --bg black).")
    l, t, r, b = bbox
    l, t = max(0, l - a.pad), max(0, t - a.pad)
    r, b = min(w, r + a.pad), min(h, b + a.pad)
    res.crop((l, t, r, b)).save(a.dst, optimize=True)
    print(f"OK {a.dst}  {r-l}x{b-t}px  borde_fondo={frac_bg:.0%}")

if __name__ == "__main__":
    main()
```

Ajustes: si queda fondo residual, subir `--t1` (p. ej. 60); si se come borde del objeto,
bajarlo (p. ej. 36). Objetos translúcidos (vidrio, gel) recortan peor: preferir fondo
negro para vidrio claro y revisar sobre el fondo real del video.

---

## 7. Coreografía obligatoria en HyperFrames + GSAP

**Ninguna imagen queda estática.** Cada asset del manifest lleva su animación asignada.
Los assets se animan en sus propios contenedores; **nunca** se añaden tweens sobre `#cam`
que solapen con la cámara principal.

**`broll`**
- **Ken Burns lento:** `scale 1.12 → 1.0` (o al revés) + `x/y` de 20-40 px, `duration` =
  duración del plano, `ease: "none"` o `sine.inOut`.
- **Parallax en capas:** si el B-roll se divide (fondo / sujeto recortado / primer plano),
  cada capa a velocidad distinta (fondo 0.3x, sujeto 1x, primer plano 1.4x).
- **Entrada/salida por el hilo conductor:** el elemento conductor se convierte en la
  máscara (`clip-path: circle()/inset()/polygon()`) que revela el B-roll y lo cierra; SFX
  de whoosh/reveal en el frame exacto de apertura.

**`objeto_recortado` / sticker**
- **Entrada:** `scale 0.6 → 1`, `rotation -8° → 0`, `ease: "back.out(1.7)"`, 0.45-0.6 s,
  con SFX "pop" en el frame de aterrizaje.
- **Vida:** flotación sutil `y ±10-14 px`, `rotation ±2°`, `yoyo: true, repeat: -1`,
  `ease: "sine.inOut"`, 2-3 s por ciclo.
- **Inclinación 3D:** `rotationY / rotationX` de ±10-20° con `transformPerspective: 900`
  para dar volumen; combinable con un brillo que barre (pseudo-elemento con gradiente en
  máscara).
- **Sombra real en CSS:** `filter: drop-shadow(...)` coherente con la luz del Style Lock,
  que se acorta cuando el objeto "aterriza".
- **Salida:** nunca desaparecer sin más: transformarse en el siguiente elemento
  (escala hacia el hilo conductor, morph de máscara o salida con motion blur).

**Revelado por máscara (`clip-path`)**
- `clip-path: inset(100% 0 0 0) → inset(0 0 0 0)` o `circle(0% at x y) → circle(150% at x y)`,
  0.5-0.8 s, `ease: "expo.out"`, sincronizado con el SFX al frame.

---

## 8. Formato de la sección `ASSETS (NANO BANANA)` en el prompt maestro

Siempre entre LOOK y MOTION, con estas tres partes:

```
5. ASSETS (NANO BANANA)

a) STYLE LOCK (pegar literalmente al final de cada prompt):
"<bloque de estilo en inglés con HEX del proyecto> ... no text, no letters, no numbers, no logos, no watermark, no signage."

b) ASSET MANIFEST
| # | Archivo | Tipo | Ancla | Prompt (EN) | Animación GSAP |
|---|---------|------|-------|-------------|----------------|
| 1 | hf/media/gen/01_<nombre>.png | objeto_recortado | T("<palabra>", <s>) | "<prompt + STYLE LOCK>" | <coreografía> |
| 2 | hf/media/gen/02_<nombre>.png | broll (9:16) | T("<palabra>", <s>) | "<prompt + STYLE LOCK>" | <coreografía> |

c) TOTAL DE LLAMADAS A LA API: <N> (+<R> reintentos máximos previstos). Pedir confirmación antes de generar.
```

### 8.1 Ejemplo completo (Reel 9:16 · clínica dental · Modo A)

```
5. ASSETS (NANO BANANA)

a) STYLE LOCK:
"Soft diffused studio lighting from the upper left, 50mm lens look, shallow depth of field,
matte porcelain and frosted glass materials, minimal seamless set, color palette strictly
limited to warm off-white #F5F2ED, charcoal #14161A and teal accent #00B3A4, high detail,
consistent art direction across the series, no text, no letters, no numbers, no logos,
no watermark, no signage."

b) ASSET MANIFEST
1. hf/media/gen/01_diente_porcelana.png — objeto_recortado — T("sonrisa", 2.4)
   Prompt: "A single sculptural human molar made of glossy white porcelain with a subtle
   teal #00B3A4 glass inlay on its crown, three-quarter view. Single isolated object
   centered with generous empty margin on all sides, nothing cropped, on a perfectly flat
   pure black (#000000) seamless background, no cast shadow, no floor reflection. " + STYLE LOCK
   Recorte: --bg black (objeto blanco).
   GSAP: entra desde el punto del hilo conductor con scale 0.6→1 + rotationY 25°→0,
   back.out(1.7) 0.55 s + SFX pop al aterrizar; luego flotación y ±12 px / rotation ±2°,
   sine.inOut 2.6 s yoyo; drop-shadow CSS abajo-derecha. Ubicado a la izquierda del
   rostro, entre el 35 % y el 55 % de altura.

2. hf/media/gen/02_broll_consultorio.png — broll (9:16) — T("consulta", 6.8)
   Prompt: "A calm modern dental treatment room in morning light, an empty ergonomic chair
   in soft white leather beside a frosted glass partition, viewed from a low eye-level
   angle. Vertical 9:16 composition, main subject between 20% and 70% of the frame height,
   clean uncluttered negative space at the top and bottom for overlays. " + STYLE LOCK
   GSAP: el hilo conductor (línea teal) se abre en clip-path circle(0%→150%) 0.7 s expo.out
   + SFX whoosh; Ken Burns scale 1.12→1.0, x -30 px durante 2.2 s; cierre devolviendo el
   círculo a la línea antes de volver al talking-head.

3. hf/media/gen/03_sticker_check.png — objeto_recortado — T("resultado", 11.2)
   Prompt: "A tactile 3D sticker-style icon of a checkmark shape inside a soft rounded
   badge, chunky rounded shapes, matte teal #00B3A4 clay with a charcoal #14161A inner
   shadow, thin even white die-cut border around the shape, front view, centered with
   generous margin, on a perfectly flat pure white (#FFFFFF) seamless background, no cast
   shadow. " + STYLE LOCK
   Recorte: --bg white.
   GSAP: aparece con scale 0→1.15→1 (back.out(2)) + rotation -12°→0 en el frame exacto de
   "resultado" + SFX pop-click; inclinación 3D rotationX ±10° en loop 3 s; sale
   encogiéndose hacia la barra de progreso del hilo conductor.

c) TOTAL DE LLAMADAS A LA API: 3 (+2 reintentos máximos previstos = tope 5).
   Mostrar este manifest al usuario y pedir confirmación antes de generar.
```
