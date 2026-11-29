# Entorno local, reglas editoriales y protocolo de calidad

Todo prompt maestro debe respetar este entorno **tal cual**. Si algo no coincide en la
máquina del ejecutor, se verifica y se reporta; nunca se "arregla" instalando global.

---

## 1. Toolchain local (Editor Videos)

| Pieza | Valor real |
|-------|-----------|
| Carpeta base | `/Users/gustavodominguez/Desktop/Editor Videos` |
| Node 22.11 (local, no global) | `export PATH="/Users/gustavodominguez/Desktop/Editor Videos/.tools/node-v22.11.0-darwin-x64/bin:$PATH"` |
| Python 3.11.15 (local) | `"/Users/gustavodominguez/Desktop/Editor Videos/.venv-e3n/bin/python3"` |
| HyperFrames 0.9.94 | instalado **por proyecto** con `npm install hyperframes`; se invoca con `npx hyperframes …`. **Nunca** `npm install -g`. |
| Nano Banana | **la API ya existe en el entorno local** (cliente/script + credencial). Ver §4. |

Arranque estándar de cualquier sesión de ejecución:

```bash
cd "/Users/gustavodominguez/Desktop/Editor Videos/<proyecto>"
export PATH="/Users/gustavodominguez/Desktop/Editor Videos/.tools/node-v22.11.0-darwin-x64/bin:$PATH"
node -v                      # debe decir v22.11.x
npx hyperframes --version    # debe decir 0.9.94
PY="/Users/gustavodominguez/Desktop/Editor Videos/.venv-e3n/bin/python3"
"$PY" --version              # debe decir 3.11.15
```

Las rutas tienen un espacio (`Editor Videos`): **siempre entre comillas**.

---

## 2. Integración con `edicion-3-niveles`

El pipeline de talking-head (Modo A) se apoya en la skill/flujo `edicion-3-niveles`:

| Archivo / carpeta | Rol |
|-------------------|-----|
| `crudo.mp4` | grabación original de la persona (fps base del proyecto). |
| `words_clean.json` | transcripción palabra a palabra con timestamps. **Fuente de verdad** para todas las anclas `T("palabra", segundo)`. |
| `build.py` | ensambla el proyecto HyperFrames (capas, B-roll, SFX) a partir del plan. |
| `hf/` | proyecto HyperFrames (HTML/CSS/GSAP, composiciones). |
| `hf/media/gen/` | **assets generados por Nano Banana** (PNG recortados y B-roll). |
| `normalizar.py` | normalización final de audio a -14 LUFS. |
| `FINAL.mp4` | entregable. **No se sobrescribe sin visto bueno.** |

Orden de trabajo en Modo A:
1. Leer `words_clean.json` y verificar cada ancla (palabra exacta + segundo real; si la
   palabra se repite, usar la ocurrencia correcta).
2. Si hay assets de Nano Banana → protocolo §4 (manifest → confirmación → generación →
   verificación).
3. `build.py` → borrador en `hf/`.
4. Rondas de QUALITY CHECK (§6) sobre snapshots + lint.
5. Render final `--quality high` → `normalizar.py` → verificación de audio → `FINAL.mp4`
   (previa confirmación si ya existe).

---

## 3. Trampas conocidas (nunca caer en ellas)

1. **`volumedetect` sin `-v error`.** `volumedetect` imprime su resultado a nivel `info`;
   con `-v error` la salida desaparece y parece que "no hay audio". Usar:
   `ffmpeg -hide_banner -i FINAL.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"`.
   La sonoridad integrada (LUFS) se mide aparte con `-af ebur128` o
   `loudnorm=print_format=json`; objetivo **-14 LUFS**.
2. **Nada de emojis Noto / de sistema.** Se ven baratos y cambian según plataforma. Usar
   SVG inline o stickers generados con Nano Banana y recortados.
3. **Nunca solapar tweens sobre `#cam`.** Un único timeline controla la cámara; los
   micro-movimientos se suman con un wrapper interno (`#cam > #cam-drift`) o se encadenan,
   jamás dos `gsap.to("#cam", …)` en el mismo intervalo.
4. **Verificar timings en `words_clean.json`.** Nunca estimar a ojo un segundo de ancla en
   Modo A.
5. **Cara y safe zones.** Nunca tapar el rostro; nada clave por debajo del **80 %** de la
   altura (UI de IG/TikTok); respetar zonas reservadas de marca.
6. **Nada en `/private/tmp`.** Todo lo generado vive dentro del proyecto (`hf/media/gen/`),
   para que `build.py` y el render lo encuentren y no se pierda al reiniciar.
7. **HyperFrames siempre local** (`npx`), versión 0.9.94; no actualizar sin pedirlo.
8. **Nunca imprimir claves de API** al inspeccionar el entorno (solo nombres de variables).

---

## 4. Nano Banana en el entorno local

- La API de Nano Banana **ya está configurada** en `/Users/gustavodominguez/Desktop/Editor Videos`.
  El ejecutor no la instala ni la reconfigura: **la localiza**.
- Inspección previa (sin mostrar valores secretos):

```bash
cd "/Users/gustavodominguez/Desktop/Editor Videos"
ls -la | grep -iE "nano|banana|gemini|\.env"           # scripts/clientes y archivos env
grep -rilE "nano.?banana|gemini.*image" --include="*.py" --include="*.js" --include="*.mjs" . 2>/dev/null | grep -v node_modules | head
grep -hoE "^[A-Z_]*(NANO|BANANA|GEMINI|GOOGLE)[A-Z_]*" .env* 2>/dev/null | sort -u   # solo nombres
```

- Reportar al usuario: qué script/cliente se usará, qué variable de entorno lee y el
  **Asset Manifest con el total de llamadas**. **Esperar confirmación antes de gastar
  créditos.**
- Salida: siempre en `<proyecto>/hf/media/gen/` con el ID del manifest
  (`01_<nombre>.png`, `02_<nombre>.png`…). Originales sin recortar en
  `hf/media/gen/raw/` por si hay que re-recortar sin volver a pagar.
- Recorte a PNG transparente con el Python del entorno (`.venv-e3n`, Pillow + numpy;
  comprobar con `"$PY" -c "import PIL, numpy"`). Detalle en `nano-banana-assets.md`.

---

## 5. Reglas de diseño editorial para Reels 9:16 (1080x1920)

**Safe zones**
- Superior: ~0-12 % (≈ 0-230 px) libre de texto clave (barra de estado/UI). Si el cliente
  tiene logo físico en pared, el **tercio superior** completo queda reservado.
- Inferior: nada importante por debajo del **80 %** (≈ 1536 px): caption, botones e iconos
  de la plataforma.
- Lateral derecho: ~12 % reservado a los botones de like/comentar/compartir.
- Márgenes laterales mínimos: 72-96 px.

**Tipografía**
- Mínimo de cuerpo legible en móvil: ~44 px; titulares 96-180 px; máximo 2 niveles de
  jerarquía por pantalla + el acento.
- Máximo ~5-7 palabras en pantalla a la vez en kinetic type; frases largas se dividen por
  beats del habla.
- Interlineado ajustado en display (0.9-1.05), tracking ligeramente negativo en pesos
  heavy.

**Color y contraste**
- Un solo color de acento dominante. Contraste texto/fondo ≥ 4.5:1; sobre fondos claros
  o B-roll, el texto va en **pastilla de contraste** (fondo sólido o semitransparente con
  blur), nunca suelto.

**Composición**
- Prohibido el layout "tarjeta derecha + título izquierda". Preferir composiciones
  centradas con peso asimétrico, recortes que salen de cuadro y capas en profundidad.
- En Modo A, los gráficos rodean a la persona (laterales, por detrás con máscara,
  pantalla completa breve en B-roll), nunca encima de la cara.
- B-roll a pantalla completa: 0.8-2.5 s por plano, entrando y saliendo con la
  transformación del hilo conductor, no con corte seco.

---

## 6. Protocolo de auto-crítica visual (QUALITY CHECK)

**Herramientas**
- `npx hyperframes snapshot` → frames cada **0.5 s** (cada **0.25 s** si la pieza dura
  < 10 s), montados en hoja de contacto.
- `npx hyperframes lint` → errores de composición/timeline.
- Render de revisión (calidad baja/rápida) solo cuando haga falta ver movimiento real;
  el render `--quality high` es **el último paso**.
- Audio: `volumedetect` (sin `-v error`) + medición LUFS (`ebur128`).

**Checklist por ronda (crítica de Senior Motion Designer)**
1. Narrativa: ¿cada beat dice una sola cosa? ¿el gancho funciona sin sonido en 0-3 s?
2. Hilo conductor: ¿está presente y se transforma entre todas las escenas?
3. Jerarquía tipográfica y espaciado: ¿se lee en 1 segundo en un móvil?
4. Contraste y color: ¿un solo acento? ¿pastillas donde hace falta?
5. Ritmo: ¿los cambios caen en el beat (BPM)? ¿hay huecos muertos o saturación?
6. Profundidad y cámara: ¿la cámara respira? ¿sombras/desenfoque creíbles? ¿tweens de
   `#cam` sin solapes?
7. Safe zones: ¿cara libre? ¿nada clave bajo el 80 %? ¿zona de marca respetada?
8. Sync audio-imagen: ¿cada SFX cae en el frame de su acción? ¿SFX 6-10 dB bajo la voz?
9. Assets generados: ¿coherentes con el Style Lock? ¿bordes limpios? ¿sin texto basura?
   ¿ninguno estático?
10. Técnica: lint limpio, fps correcto, duración exacta, audio presente.

**Iteración**
- Mínimo **3-4 rondas completas** (o hasta una ronda sin defectos). Cada ronda: listar
  defectos → corregir → nueva hoja de contacto.
- Registro final obligatorio:

```
RONDA 1 — Débil: … | Corregido: …
RONDA 2 — Débil: … | Corregido: …
RONDA 3 — Débil: … | Corregido: …
RONDA 4 — Sin defectos / Débil: … | Corregido: …
```

**Verificación de entrega**
- `ffprobe` confirma pista de vídeo + audio, resolución y fps esperados.
- Loudness integrado ≈ -14 LUFS.
- Si `FINAL.mp4` ya existe: pedir confirmación antes de sobrescribir (o entregar
  `FINAL_v2.mp4`).
