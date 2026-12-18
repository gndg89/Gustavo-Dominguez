# PequePass · Cifrado de punta a punta (opción B) y mostrar lo mínimo (opción C)

Decisión del fundador (18-dic-2026): la Fase 1 se construye con **B + C** (ver `docs/seguridad.md` §3).

> Diseño, sin código. Cambia partes de `docs/fase1-recortada.md`; donde los dos documentos no coincidan, manda este.

## 1. La promesa, en una frase para el director

**"Los nombres, las fotos y los datos de sus familias se cifran en los aparatos de su colegio. Ni PequePass ni alguien que entre a nuestros servidores puede leerlos."**

Esta frase es cierta con este diseño, y tiene tres límites que se dicen por escrito en el contrato:

1. **Un aparato autorizado, desbloqueado y en manos equivocadas sí ve los datos que tiene guardados.** Se mitiga con el bloqueo de pantalla, el cierre remoto de la sesión y la rotación de llaves (§7).
2. **Si alguien lograra cambiar el código que servimos a los aparatos, podría robar las llaves.** Se mitiga con la integridad del código (§9). Es el riesgo que queda y por eso se vigila.
3. **Si el colegio pierde todos sus aparatos de Dirección y también la hoja de recuperación, los datos no se pueden recuperar.** Ni nosotros podemos. Es el precio de que nadie más pueda leerlos.

## 2. Qué ve cada quien

| | Nombres de niños | Datos de adultos (nombre, cédula, teléfono, placa, foto) | Quién retiró a quién y a qué hora |
| --- | --- | --- | --- |
| **Servidor y base de datos de PequePass** | No: solo `N-7K3M` y texto cifrado | No: solo `P-91XQ` y texto cifrado | Sí, pero solo con códigos (seudónimos) |
| **Un hacker que robe la base de datos o una copia** | No | No | Códigos y horas, sin forma de saber quiénes son |
| **El equipo PequePass** (panel interno, soporte) | No | No | Códigos, para cobrar y medir el piloto |
| **Dirección** (2 aparatos como mínimo) | Sí, todo el colegio | Sí, todo el colegio | Sí |
| **Portería** | Sí, para validar y para el retiro manual | Sí | Sí, la jornada |
| **TV del salón** | Solo "Sofía P.", **solo cuando la vienen a buscar**; no guarda nada | Nombre, parentesco y foto pequeña de quien vino, solo durante el anuncio | No |
| **Teléfono de la maestra** | La lista de **su** salón (nombre e inicial) y los anuncios | Igual que el TV | Solo su salón, solo hoy |
| **Padre o madre titular** | Solo **sus** hijos | Solo los adultos autorizados para sus hijos | Solo sus hijos |
| **Notificaciones** (push) | El teléfono del padre las descifra; el servidor solo pasa texto cifrado | Igual | — |

Lo que el servidor **sí** sabe, y no se puede evitar: el nombre del colegio, cuántos alumnos hay por salón, las horas de cada retiro (con códigos), los seriales de las tarjetas y el correo de los empleados del colegio que inician sesión. No sabe a qué niño corresponde cada código.

## 3. Las llaves

Todo con **WebCrypto**, que viene en el navegador y no necesita librerías: AES-256-GCM para cifrar, ECDH P-256 + HKDF-SHA-256 para pasar llaves de un aparato a otro y ECDSA P-256 para firmar.

```
Hoja de recuperación (24 palabras, en un sobre en la caja fuerte del director)
 └─ cifra ──► LLAVE DEL COLEGIO  (una por colegio, AES-256)
               ├─ cifra ──► LLAVE DE FAMILIA  (una por familia: datos de niños y adultos)
               ├─ cifra ──► LLAVE DE SALÓN    (una por salón: lista del salón y anuncios)
               └─ deriva ─► LLAVE DE ÍNDICE   (para buscar duplicados de cédula sin ver la cédula)

Cada aparato tiene su propio par de llaves (se crea en el aparato y su parte privada no puede salir de él):
  Dirección  ◄── recibe la llave del colegio  (+ llave de firma: autoriza adultos, aparatos y tarjetas)
  Portería   ◄── recibe la llave del colegio
  TV/maestra ◄── recibe solo la llave de SU salón
  Padre      ◄── recibe solo la llave de SU familia
```

- **"Recibe"** quiere decir que la llave viaja cifrada para la llave pública de ese aparato. El servidor guarda y entrega esas copias cifradas, pero no puede abrirlas.
- En cada aparato las llaves se guardan como **no extraíbles** en el navegador (IndexedDB). El código puede usarlas para cifrar y descifrar, pero no puede copiarlas a otro lugar.
- **Todo texto cifrado va amarrado a su registro:** a cada cifrado se le añade el colegio, el tipo de registro, su código y su versión como dato autenticado (AAD). Si el servidor intercambiara el nombre de un niño con el de otro, el descifrado fallaría y la pantalla lo mostraría como error, en vez de enseñar un nombre equivocado.

## 4. Firmas: que un servidor hackeado no pueda "autorizar" a un desconocido

Cifrar protege que nadie **lea** los datos. Pero un hacker que controlara el servidor podría intentar **inventar** un adulto autorizado con su propia tarjeta. Para cerrar ese hueco:

- Cada **autorización** (persona, niño, estado, aprobaciones de los dos titulares y versión), cada **tarjeta vinculada** y cada **aparato nuevo** se firman en un aparato de Dirección.
- La **portería verifica la firma** contra las llaves de Dirección que guardó cuando se emparejó con un QR (§6). Una autorización sin firma válida da **ROJO**: *"Autorización no verificada, avise a Dirección"*.
- **Las revocaciones no necesitan firma para negar.** Si el servidor dice "revocado", la portería lo cree siempre. Fallar hacia el lado seguro: el servidor puede impedir un retiro, pero no puede permitir uno que el colegio no firmó.

## 5. Cambios al esquema de `fase1-recortada.md` §4

Ya no se guardan en texto: `student.first_name`, `last_name` y `photo_key`; ni `authorized_person.first_name`, `last_name`, `document_id`, `phone`, `photo_key`, `vehicle_desc` y `vehicle_plate`.

```sql
family (                                         -- nuevo: agrupa niños y adultos que comparten llave
  id uuid PK, school_id FK NOT NULL, key_version int NOT NULL DEFAULT 1, created_at)

student (
  id uuid PK, school_id FK NOT NULL, classroom_id FK NOT NULL, family_id FK NOT NULL,
  pseudonym char(6) NOT NULL,                    -- 'N7K3M2': lo único que ve PequePass
  pii_enc bytea NOT NULL,                        -- {nombre, apellido, codigo_externo, notas} con llave de familia
  roster_enc bytea NOT NULL,                     -- {nombre_publico: 'Sofía P.'} con llave de salón
  external_bidx char(64),                        -- índice ciego del código del SAE (re-importar sin duplicar)
  key_version int NOT NULL, requires_double_approval bool NOT NULL DEFAULT true, is_active bool NOT NULL DEFAULT true,
  UNIQUE (school_id, pseudonym), UNIQUE (school_id, external_bidx))

authorized_person (
  id uuid PK, school_id FK NOT NULL, family_id FK NOT NULL, pseudonym char(6) NOT NULL,
  pii_enc bytea NOT NULL,                        -- {nombre, apellido, cédula, teléfono, vehículo, placa} con llave de familia
  photo_enc_key varchar NOT NULL,                -- archivo de la foto, CIFRADO con la llave de familia
  thumb_enc bytea,                               -- miniatura cifrada (para el anuncio del TV)
  document_bidx char(64) NOT NULL,               -- índice ciego de la cédula
  is_parent_holder bool NOT NULL DEFAULT false, key_version int NOT NULL, created_at,
  UNIQUE (school_id, document_bidx), UNIQUE (school_id, pseudonym))
  -- un adulto autorizado en dos familias tiene un registro en cada una

device (                                         -- reemplaza a display_device: TODO aparato con llaves
  id uuid PK, school_id FK NOT NULL,
  kind varchar NOT NULL CHECK (kind IN ('ADMIN','GATE','DISPLAY','TEACHER','PARENT')),
  classroom_id FK NULL, authorized_person_id FK NULL,  -- DISPLAY/TEACHER: su salón; PARENT: el titular
  label varchar NOT NULL,                        -- 'Teléfono de portería', 'TV Maternal A'
  enc_public_key bytea NOT NULL,                 -- ECDH P-256
  sign_public_key bytea,                         -- ECDSA P-256 (solo ADMIN)
  fingerprint char(64) NOT NULL,
  approved_by_device FK device NULL, approval_sig bytea,   -- firma del aparato de Dirección que lo emparejó
  device_token_hash char(64) NOT NULL,           -- sesión del aparato; se puede cerrar a distancia
  status varchar NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  last_seen_at timestamptz, created_at)

wrapped_key (                                    -- copias cifradas de llaves, una por aparato
  id uuid PK, school_id FK NOT NULL, device_id FK device NULL,   -- NULL = copia de recuperación
  key_type varchar NOT NULL CHECK (key_type IN ('SCHOOL','FAMILY','CLASSROOM')),
  key_ref uuid NULL,                             -- family_id o classroom_id
  key_version int NOT NULL, wrapped bytea NOT NULL, created_by_device FK device NOT NULL, created_at,
  UNIQUE (device_id, key_type, key_ref, key_version))

pending_announcement (                           -- anuncio cifrado para el TV; se borra al entregar
  id uuid PK, school_id FK NOT NULL, classroom_id FK NOT NULL, pickup_event_id FK NOT NULL,
  payload_enc bytea NOT NULL,                    -- {nombre_publico, adulto, parentesco, miniatura} con llave de salón
  delivered_notice_enc bytea NOT NULL,           -- aviso "ya salió" para los padres, con llave de familia
  expires_at timestamptz NOT NULL)               -- se borra solo al terminar el día

push_subscription (                              -- notificaciones de padres; el servidor solo reenvía
  id uuid PK, school_id FK NOT NULL, device_id FK device NOT NULL, endpoint varchar NOT NULL, keys jsonb NOT NULL)
```

Otras tablas:

- `pickup_authorization` añade `signature bytea NOT NULL`, `signed_by_device FK device NOT NULL` y `version int NOT NULL`.
- `nfc_card` añade `binding_sig bytea` y `bound_by_device FK device`. La tarjeta **solo funciona** cuando Dirección la confirma y la firma (§8).
- `parent_login` desaparece. **Los padres entran con la llave de su aparato**: un reto firmado, como una llave de acceso. No hace falta contraseña, ni guardar su teléfono, ni su correo.
- `audit_log.detail` guarda **solo códigos**, nunca un nombre. Esto se comprueba con un test.
- `school` añade `key_version int NOT NULL DEFAULT 1`. La copia de recuperación vive en `wrapped_key` con `device_id` NULL.

## 6. Recorridos

### 6.1 Alta del colegio (una vez, unos 15 minutos con el director)
1. PequePass crea el colegio y envía la invitación al director. En ese momento todavía no existe ninguna llave.
2. El director abre la invitación en su teléfono. El teléfono crea sus llaves, crea la **llave del colegio** y muestra la **hoja de recuperación**: 24 palabras.
3. El director la imprime o la copia a mano y **escribe 4 de las palabras para comprobar** que la tiene. Va en un sobre cerrado, en la caja fuerte.
4. **Segundo aparato de Dirección, obligatorio antes del piloto** (subdirectora o administradora): se empareja con un QR (6.2). Así, perder un teléfono no deja al colegio sin acceso.

### 6.2 Emparejar un aparato (portería, TV, maestra o segundo de Dirección)
1. El aparato nuevo abre `/emparejar` y muestra un QR con su llave pública y su huella.
2. Un aparato de Dirección **escanea ese QR**, elige el papel (portería, TV de Maternal A…) y lo firma.
3. Dirección le pasa, cifradas para ese aparato, las llaves que le tocan: la del colegio a la portería y la del salón al TV o a la maestra.
4. **El escaneo es obligatorio:** si el servidor pasara la llave pública, un servidor hackeado podría colar la suya. El QR va de aparato a aparato, delante de las dos personas.
5. La portería guarda también las llaves de firma de Dirección, para verificar autorizaciones (§4).

Para el TV, la dirección fija (`/tv/girasoles/maternal-a`) se guarda como página de inicio. El emparejamiento se hace una sola vez.

### 6.3 Registro en mesa (jornada de registro)
1. Dirección carga los niños (a mano o con el CSV). **El archivo se lee y se cifra en su aparato.** Al servidor solo llega texto cifrado.
2. Por cada familia, el aparato de Dirección crea la llave de familia, cifra los datos y las fotos de los adultos, y firma las autorizaciones con la aprobación de los dos titulares.
3. **Acceso del padre:** el padre abre en su teléfono el enlace que Dirección le manda por WhatsApp desde su propio teléfono. El teléfono del padre muestra un QR, Dirección lo escanea en la mesa y le pasa la llave de **su** familia.
4. En la Fase 1, el acceso de los padres **solo se activa en persona**. Activarlo a distancia por llamada queda para la Fase 2.

### 6.4 Un retiro
1. Se lee la tarjeta o el QR. La portería busca en su copia local y descifra la foto y los datos.
2. La portería verifica la firma de la autorización. Si todo está bien: **VERDE**.
3. "Anunciar": la portería arma **dos mensajes cifrados**:
   - el anuncio para el salón ("Sofía P.", adulto, parentesco y miniatura) con la llave del salón;
   - el aviso "ya salió" para los padres, con la llave de la familia.

   El servidor los pasa sin poder leerlos.
4. El TV descifra el anuncio, lo muestra y lo dice en voz. **No lo guarda.**
5. La maestra toca "Entregado". El servidor solo recibe *"evento X entregado"* y entonces libera el aviso "ya salió", ya cifrado, a los teléfonos de **los dos titulares**.
6. El **service worker** de cada teléfono descifra el aviso y muestra la notificación. Si el aviso va por WhatsApp, el texto no lleva nombres: *"Hay una novedad en la salida de hoy. Abre PequePass."*

### 6.5 Lo que se hace en el aparato de Dirección (y ya no en el servidor)
- La **lista de emergencia**: se arma y se imprime desde su aparato. La portería guarda además una copia descifrable sin internet.
- La **exportación CSV**, la **búsqueda por nombre**, los reportes con nombres y la importación del SAE.
- Las métricas del piloto no necesitan nombres, así que siguen en el servidor.

## 7. Perder un aparato, rotar llaves y recuperar

| Qué pasa | Qué se hace | Tiempo |
| --- | --- | --- |
| Se pierde o roban el **TV** o el teléfono de una maestra | Dirección cierra el aparato desde su panel y **rota la llave de ese salón** (vuelve a cifrar la lista del salón) | 1 min |
| Se pierde o roban el teléfono de **portería** | Cerrar el aparato y **rotar la llave del colegio y las de todas las familias**: el aparato de Dirección vuelve a cifrar todo (cientos de registros, en segundos) y vuelve a pasar las llaves a los demás aparatos | 5 min |
| Un **padre** pierde su teléfono | Dirección cierra ese aparato y rota la llave de su familia. El padre se vuelve a activar en persona | 5 min |
| Se pierde **un** aparato de Dirección | El otro aparato de Dirección lo cierra y rota la llave del colegio | 5 min |
| Se pierden **los dos** aparatos de Dirección | Hoja de recuperación: el director la escribe en un aparato nuevo, recupera la llave del colegio y vuelve a emparejar la portería y los TV (están en el colegio) | 20 min |
| Se pierden los dos aparatos **y** la hoja | **No hay recuperación.** Hay que volver a registrar al colegio. Por eso son obligatorios los 2 aparatos de Dirección y la hoja, y se revisan cada trimestre | — |

Cerrar un aparato impide que descargue datos nuevos. Lo que ya tenía guardado lo puede leer quien lo tenga desbloqueado. Por eso la portería borra los datos de la jornada cada noche y descarga la jornada nueva cada mañana.

## 8. Tarjetas: PequePass las prepara, el colegio las activa

1. PequePass graba la tarjeta (token aleatorio) y la asocia al **código** de la persona (`P-91XQ`). Nunca ve su nombre. En el panel interno se ve: *"Pedido de Kínder Los Girasoles · P-91XQ · US$8"*.
2. La tarjeta viaja en el lote semanal con la etiqueta `P-91XQ`.
3. **Dirección la activa**: acerca la tarjeta a su aparato, ve la foto y el nombre de `P-91XQ`, se la entrega a la persona y **firma la vinculación**. Antes de esa firma, la tarjeta da ROJO en portería.
4. Así, ni PequePass ni un servidor hackeado pueden activar una tarjeta: la última palabra la tiene el colegio.

## 9. Integridad del código (el riesgo que queda)

Si alguien cambiara el JavaScript que servimos, podría hacer que un aparato le enviara sus datos ya descifrados. Para cerrarlo:

- **CSP estricta:** solo se ejecuta nuestro código y no hay código en línea. Ya está aplicada en la Fase 0.
- Los archivos de la aplicación no cambian entre publicaciones y se **identifican por su huella** (SRI). Cada publicación genera un **manifiesto firmado** con la huella de cada archivo.
- La **aplicación instalada** (service worker) compara las huellas de una actualización con el manifiesto firmado antes de aceptarla. Si no coinciden, no se actualiza y avisa a Dirección.
- Publicar en producción requiere un segundo factor y deja registro. En Railway nadie publica a mano.
- Un **vigilante externo** (una tarea programada fuera de Railway) descarga cada hora los archivos públicos y compara sus huellas con la última publicación firmada. Si alguien cambia algo, llega una alerta.
- **Fase 2:** una app empaquetada (Flutter o Android) firmada por la tienda reduce aún más este riesgo.

## 10. Lo que cuesta (para decidir con los ojos abiertos)

- **Más construcción:** las pantallas con datos personales se arman en el navegador (JavaScript), no en el servidor con Jinja2/HTMX. Jinja2/HTMX queda para el inicio de sesión del personal y el panel de PequePass. Se suman el emparejamiento por QR, la rotación de llaves, la recuperación y la verificación de firmas. Calculo **unas 2 semanas más** de construcción (**estimado**; antes dije "unos días", esto es más realista).
- **Soporte distinto:** PequePass no puede ver los datos de un colegio para ayudarlo. El soporte es con el director, por videollamada y con su pantalla. **Esto puede subir tus horas por colegio**, que es el número que más pesa en `founder/cfo.md`. Hay que medirlo en el piloto.
- **Los TV:** hace falta un navegador moderno con WebCrypto. La mayoría de los Smart TV recientes lo tienen. Si el TV del salón no sirve, la alternativa es un stick Android TV o Chromecast con Chrome (unos US$30–40, **estimado**) o el teléfono de la maestra.
- **iPhone:** las notificaciones push solo funcionan si el padre **agrega la app a la pantalla de inicio** (iOS 16.4 o superior). Hay que explicarlo en la jornada de registro.
- **Lo que gana:** los padres no necesitan contraseña, y es un argumento de venta fuerte. Ningún competidor de `founder/competitors.md` lo menciona, pero no se buscó a propósito: hay que confirmarlo antes de usarlo para vender.

## 11. Tests nuevos (se suman a los 11 de `fase1-recortada.md` §6)

12. **Sin nombres en el servidor:** se siembran niños y adultos con nombres conocidos, se vuelca la base de datos, los registros y el almacenamiento de fotos, y **ningún nombre, cédula ni placa aparece** en texto.
13. **Ciphertext amarrado:** intercambiar el `pii_enc` de dos niños hace fallar el descifrado (AAD) y la pantalla muestra error, no un nombre ajeno.
14. **Firma:** una autorización insertada directamente en la base de datos, sin firma o con una firma de un aparato no autorizado, da ROJO en portería. Una revocación sin firma sí se aplica.
15. **Tarjeta sin activar:** una tarjeta grabada por PequePass y no firmada por Dirección da ROJO.
16. **Aparato cerrado:** después de cerrarlo, sus peticiones dan 401 y ya no recibe copias de llaves nuevas.
17. **Rotación:** tras rotar la llave del colegio, una copia vieja de la llave no descifra los registros nuevos, y los aparatos activos sí.
18. **Recuperación:** con las 24 palabras, un aparato nuevo recupera la llave del colegio y descifra todo. Con 23 palabras correctas y 1 equivocada, no.
19. **Alcance:** el TV de Maternal A no puede descifrar anuncios ni la lista de Kínder B. Un padre no puede descifrar los datos de otra familia.
20. **Notificaciones:** el aviso "ya salió" llega a los dos titulares, solo se libera al marcar "Entregado" y el servidor no puede leerlo.
21. **Emparejamiento:** un aparato con una llave pública cambiada (huella distinta a la escaneada) queda rechazado.

Las pruebas de cifrado del navegador se escriben en JavaScript (WebCrypto funciona igual en Node) y corren junto a pytest.

## 12. Orden de construcción (reemplaza el paso 1 de `fase1-recortada.md` §7)

0. **Llaves primero:** la librería de cifrado del navegador (cifrar, pasar llaves, firmar y recuperar), con los tests 13, 18 y 21, **antes** de construir cualquier pantalla.
1. Base: modelos con los campos cifrados, autenticación por aparato, `school_scope` y los tests 1, 8, 12 y 16.
2. Alta del colegio, hoja de recuperación y emparejamiento por QR.

Después siguen los pasos 2 a 7 de `fase1-recortada.md`, con las pantallas armadas en el navegador, y los tests 14, 15, 17, 19 y 20 en el paso que corresponda.
