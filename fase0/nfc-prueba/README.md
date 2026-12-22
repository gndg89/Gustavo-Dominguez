# Fase 0a · Prueba técnica NFC (código desechable)

La junta v3 aprobó este paso antes de la Fase 1 (`founder/board.md`). La prueba responde una sola pregunta:

> **¿Un Android barato lee una tarjeta NTAG215 y muestra la foto del adulto en menos de 3 s, de día y sin señal?**

No es la Fase 1. No hay servidor, ni HMAC, ni varios colegios: todo vive en el teléfono, en IndexedDB. Cuando termine la prueba, este código se tira y solo se guardan los números.

## Dónde está

Publicada en Railway (proyecto `pequepass-prueba-nfc`, servicio `prueba-nfc`): **https://prueba-nfc-production.up.railway.app**. Cada push que cambia esta carpeta se vuelve a publicar solo. El fundador confirmó que carga en su Android (14-dic-2026).

## Demostración en varios aparatos

`/demo/` muestra los cuatro paneles (portería, padres, dirección y maestras) con datos ficticios. Con **Conectar → Crear sala**, varios aparatos comparten la misma demostración en vivo:

- Teléfono del portero: `/d/CÓDIGO` → pestaña Portería (lector NFC y cámara para el QR).
- Teléfono del padre: `/d/CÓDIGO` → pestaña Padres (QR que cambia cada 30 s).
- Televisor del salón: `/tv/CÓDIGO` (pantalla grande de los dos salones).
- TV de un solo salón: `/tv/CÓDIGO/MA` (Maternal A) o `/tv/CÓDIGO/KB` (Kínder B). Se escribe una vez y se guarda como página de inicio del TV; el código puede ser fijo (por ejemplo `GIRA`) para que la dirección no cambie.
- Tarjetas: Dirección solo las **pide**; las vincula el equipo PequePass (pestaña PequePass) y se cobran US$8 las adicionales. Las de los dos padres van en el plan.
- Al marcar "Entregado", los dos padres reciben el aviso (en la demo, en la pestaña Padres con "Teléfono de María" / "Teléfono de Carlos").

El servidor (`server.js`, Node sin dependencias) guarda las salas en memoria: se borran al volver a publicar o reiniciar el servicio. No guarda datos reales.

## Qué hace

- **Registro:** pide nombre, parentesco, placa, niños y foto (la toma con la cámara y la reduce a 600 px). Al acercar una tarjeta en blanco, guarda su número de serie y graba el token de prueba `sp0.<id>`.
- **Portería:** al acercar una tarjeta aparece la foto grande, el nombre, el parentesco y la placa, con un banner VERDE, ROJO (revocada) o ROJO (desconocida). Mide los milisegundos desde que Chrome entrega la lectura hasta que la pantalla queda pintada, y vibra.
- **Resultados:** muestra la cantidad de lecturas, la mediana, el p95 y el máximo en ms, cuántas lecturas fueron sin señal y cuántas tarjetas desconocidas. Las lecturas se descargan en CSV.
- **Modo avión:** después de abrirla una vez con señal, la aplicación vuelve a abrir sin internet.

## Si todavía no tienes tarjetas

En **Portería → "Sin tarjeta: simular un toque"** hay un botón por persona y uno de tarjeta desconocida. Sirven para ver el recorrido completo y para mostrarlo en las visitas. **No responden la pregunta técnica**: esas lecturas quedan marcadas como simuladas y no entran en las estadísticas.

Mientras llegan las NTAG215, puedes probar la antena del teléfono con cualquier etiqueta NFC que tengas: stickers NFC, llaveros de acceso o tarjetas tipo "amiibo", que son NTAG215. Las tarjetas bancarias y muchas de transporte no son NDEF, y es probable que Chrome no las lea con Web NFC.

## Qué necesitas

- Un teléfono Android con NFC, Chrome 89 o más nuevo, y NFC encendido. Mejor si es **el teléfono barato que usarías en la portería**.
- De 3 a 5 tarjetas **NTAG215** en blanco. También sirven NTAG213 o NTAG216.
- Abrirla por **HTTPS** o desde `localhost`: Web NFC no funciona en una página `http://` normal.

## Cómo abrirla en el teléfono

**Opción A: con un cable USB, sin publicar nada en internet.**

1. En la computadora, dentro de esta carpeta:

   ```bash
   python3 -m http.server 8000
   ```

2. Activa la depuración USB en el teléfono, conéctalo y en Chrome de la computadora abre `chrome://inspect/#devices`.
3. En *Port forwarding*, agrega `8000` → `localhost:8000`.
4. En el Chrome del teléfono abre `http://localhost:8000`. Chrome trata `localhost` como seguro, así que Web NFC funciona.

**Opción B: publicada por HTTPS** (Railway, GitHub Pages o cualquier hosting estático). Son 5 archivos estáticos y no hay datos en el servidor. Las fotos que registres nunca salen del teléfono.

## Protocolo de la prueba (unos 30 minutos)

1. Registra 3 personas con foto y vincula una tarjeta a cada una. Revoca a una.
2. **Con señal, en interior:** 20 lecturas alternando las tarjetas.
3. **En modo avión:** cierra Chrome, vuelve a abrirla y haz 20 lecturas más.
4. **A pleno sol, a la hora de salida:** 20 lecturas. Anota si el banner y la foto se distinguen sin hacer sombra con la mano.
5. **Tiempo físico:** graba en video, en cámara lenta, 5 lecturas con otro teléfono. Cuenta desde que la tarjeta toca el teléfono hasta que aparece la foto. La aplicación no ve ese tramo (el sistema tarda en detectar la tarjeta), así que solo el video lo mide.
6. **Tarjeta desconocida:** acerca una tarjeta sin vincular y comprueba que sale ROJO.
7. Descarga el CSV y llena la tabla de abajo.

## Resultados (a llenar)

| Medida | Meta | Resultado |
| --- | --- | --- |
| Modelo del teléfono y precio | barato | |
| Mediana en ms (aplicación), con señal | — | |
| Mediana en ms (aplicación), en modo avión | — | |
| p95 en ms (aplicación) | — | |
| Tiempo total con video (toque → foto), peor de 5 | **< 3 000 ms** | |
| Lecturas fallidas o repetidas de 60 | 0–2 | |
| ¿Se lee a pleno sol sin sombra? | sí | |
| ¿Abre en modo avión después de cerrar Chrome? | sí | |
| ¿Dónde tiene que apoyarse la tarjeta? (zona de la antena) | — | |

### Bitácora

- **14-dic-2026:** la página carga en el Android del fundador. Al acercar una **tarjeta bancaria**, Chrome detectó el chip y lo reportó como no legible. Es lo esperado: es una tarjeta EMV, no NDEF. **La antena y Web NFC funcionan en ese teléfono.** Falta medir con NTAG215.

- **16-dic-2026:** se publicó la demostración de los cuatro paneles (`/demo/`: portería, padres con QR, dirección y maestras) con datos ficticios. En la portería, el lector NFC real acepta cualquier chip y muestra al adulto elegido. El fundador confirmó en su Android que una tarjeta bancaria dispara el recorrido.

**Si pasa:** se cumple la pregunta técnica, y esta misma pantalla sirve de demostración en las visitas a porterías y directores (Fase 0b).
**Si no pasa:** antes de la Fase 1 hay que decidir otro lector (USB o Bluetooth) u otro teléfono.

## Probado aquí

En Chromium de escritorio, con un lector NFC simulado, se comprobó:

- el registro y la vinculación (token grabado y número de serie);
- el banner VERDE, el ROJO por revocación y el ROJO por tarjeta desconocida, este último leído por número de serie;
- la medición en ms y las estadísticas;
- que la aplicación abre sin red.

Falta lo que solo se prueba en un teléfono real: la antena NFC, el tiempo físico, el sol y el modo avión de Android.

### Voz, código manual y llaveros (19-dic-2026)

- **Voz en la TV:** el primer toque en la pantalla desbloquea el timbre y la voz. Abajo aparece qué voz se usa (por ejemplo «Voz: Google español»). Si dice que no hay voz en español, hay que instalarla en Ajustes → Texto a voz del equipo, y usar Chrome.
- **Código manual en Portería:** si la cámara no lee el QR, el padre dicta los 6 dígitos de su pase y la portera los escribe. Cada código cambia cada 30 segundos y sirve una sola vez.
- **Llaveros:** Dirección puede pedir tarjeta o llavero para cada adulto. Costos en `founder/tarjetas-nfc-costos.md`.

### Entrega sin tarjeta (21-dic-2026)

- En Portería, **"Sin tarjeta ni teléfono: lo reconozco"**: la maestra escribe al menos 3 letras del nombre del niño (salen 3 resultados como máximo), compara la cara con las fotos de los autorizados, elige el motivo y avisa al salón. Los adultos revocados o pendientes no se pueden elegir.
- Los dos padres reciben el aviso con el botón **"No es correcto: detener"**. Si uno lo toca, la maestra del salón y el TV ven en rojo que no deben entregar al niño.
- **"Es otra persona"**: no se entrega, y los padres reciben el aviso de que alguien sin autorización vino a buscar al niño.
- Dirección ve todas las entregas sin tarjeta del día.

### Voz de mujer y salida en vivo en Dirección (22-dic-2026)

- **Voz:** en PC, Chrome ponía primero "Microsoft Raúl (México)", una voz de hombre. Ahora se elige primero una voz venezolana, luego latina, de mujer y de mejor calidad. En el TV o en Maestras, debajo de "Probar sonido", está **"Cambiar voz"**: la elección queda guardada en ese aparato. En Microsoft Edge hay voces venezolanas (Paola), y esas salen primero.
- **Dirección → Salida en vivo:** quién está esperando y desde hace cuánto, con qué adulto y si vino sin tarjeta. Muestra las alertas (entregas detenidas o personas no autorizadas), el promedio de espera y los últimos en salir. Marca en rojo a quien lleva más de 3 minutos esperando. Tiene un enlace para verlo en pantalla grande.
