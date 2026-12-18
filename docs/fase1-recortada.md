# PequePass · Fase 1 recortada (diseño, sin código)

Responde a la condición de la junta v2.0 (`founder/board.md`): **un solo recorrido impecable en la puerta**, lo mínimo para que el piloto mida sus tres metas (≥ 85% de familias activas, < 3 s por vehículo, 0 entregas no autorizadas) y para que tus horas de soporte se puedan medir.

> Es el paso 1 de tu flujo: estructura, esquema inicial y contratos. No hay código todavía. Si apruebas este diseño, el siguiente paso es implementarlo con tests.

> **Actualización (18-dic-2026): la Fase 1 lleva cifrado de punta a punta y "mostrar lo mínimo".** El diseño está en `docs/fase1-cifrado.md` y **manda sobre este documento** donde no coincidan. En resumen:
> - Los nombres, las fotos y los datos de las familias se cifran en los aparatos del colegio; el servidor solo guarda códigos.
> - Las autorizaciones y las tarjetas las firma Dirección.
> - Los padres entran con la llave de su teléfono, sin contraseña.
> - El TV muestra solo "Sofía P." durante el anuncio.

## 1. El recorrido (lo único que tiene que salir perfecto)

1. El adulto llega a la reja. La portera acerca la tarjeta al teléfono Android de portería.
2. En **< 3 s** aparece: **foto grande**, nombre, parentesco, vehículo y placa, y los niños que puede retirar (con salón). El banner es **VERDE** (autorizado) o **ROJO** (revocada, bloqueada o desconocida).
3. La portera **compara la cara** (validación visual obligatoria) y marca los niños → "Anunciar".
4. El salón recibe el aviso en su pantalla (TV o el teléfono de la maestra) con un cronómetro.
5. La maestra entrega y la portera marca "Entregado". Queda en la bitácora.
6. **Si un padre titular olvida la tarjeta:** abre `/padres/qr` en su celular (funciona sin datos) y muestra un QR que cambia cada 30 s. La portera lo escanea con la cámara y ve la misma foto y el mismo banner; la validación visual sigue siendo obligatoria.
7. **Si no hay ni tarjeta ni QR, o no lee:** la portera busca al niño por nombre, verifica la foto y la cédula y marca **"Retiro manual"** con el motivo. Queda registrado como contingencia.
8. **Si se va el internet:** todo lo anterior funciona igual con la lista descargada. Arriba se ve siempre `🟢 En línea · hace 4 s` o `🟡 Sin señal · lista de 11:52`. Después de 15 min sin señal sale un aviso amarillo fijo: *"Lista con más de 15 min: confirme revocaciones recientes con la Dirección"*.

## 2. Qué entra y qué no

| Pieza de la v2.0 | Fase 1 recortada | Por qué |
| --- | --- | --- |
| Lectura NFC con foto en la puerta + validación visual | **Entra** | Es el recorrido |
| Caché local + cola offline + indicador de frescura | **Entra** | Plan de fallo exigido por la junta (sin internet) |
| Retiro manual de contingencia registrado | **Entra** | Plan B mínimo; no requiere app para padres |
| Aviso al salón (TV) con heartbeat | **Entra, simplificado** | Una sola vista `/pantalla`: sirve en el TV **o** en el teléfono de la maestra. Elimina `/maestra` como pieza aparte |
| Lista imprimible de emergencia | **Entra como página HTML para imprimir** | El navegador la guarda en PDF; sin `weasyprint` (una dependencia menos) |
| Pool de tarjetas pre-codificadas + vinculación por el colegio | **Entra, cambiada** | PequePass graba la tarjeta para el código de la persona (`P-91XQ`) y la cobra; **Dirección la activa y la firma** al entregarla (`fase1-cifrado.md` §8) |
| Cifrado de punta a punta + mostrar lo mínimo | **Entra** (decisión del fundador) | Ni PequePass ni un servidor hackeado pueden leer los nombres ni autorizar a un desconocido (`fase1-cifrado.md`) |
| `BACKUP_SUPER_ADMIN` | **Entra** | Es solo un rol; cuesta casi nada y responde a "depende de una persona" |
| Bitácora append-only + `validation_ms` + tablero del piloto | **Entra, mínimo** | Sin medición no hay piloto que cobrar |
| Doble aprobación de terceros | **Entra "en mesa"** | Se registra la aprobación de **ambos** titulares en la jornada de registro (presencial o firma) y el sistema la exige; sin portal de padres todavía. La revocación la hace Dirección en 1 clic cuando cualquiera de los padres lo pide |
| QR rotativo (TOTP) para padres titulares | **Entra** (decisión del fundador) | Plan B más rápido que el retiro manual para la tarjeta olvidada. Requiere un acceso mínimo de padres: solo activar la cuenta y ver el QR |
| Portal de padres completo, autorregistro, pase QR de un uso para terceros | **Fase 2** | La aprobación es en mesa; los terceros sin tarjeta usan el retiro manual |
| Kiosco de registro | **Fase 2** | La jornada se hace con el formulario de administración (cámara del teléfono) |
| Importador SAE/Colegia/Educasis | **Fase 2**; queda **una plantilla CSV** | Un formato, no cuatro |
| Exportación ZIP + borrado certificado | **Fase 2** (exportación CSV simple entra) | Se promete por escrito; el borrado se puede hacer con un script auditado durante el piloto |
| Planes PUERTA / PUERTA_SALON / RED, piso configurable | **Fase 2** | Un precio en el piloto |
| Varias porterías offline a la vez | **Fase 2** | Un piloto = un teléfono de portería |
| Flutter | **Fase 2** | — |

## 3. Estructura de carpetas

```
pequepass/
├── alembic.ini
├── pyproject.toml                # fastapi, sqlalchemy>=2, alembic, pydantic>=2, jinja2, python-multipart,
│                                 # passlib[bcrypt] o argon2-cffi, pyjwt, cryptography, pytest, httpx
├── migrations/
│   └── versions/0001_inicial.py
├── app/
│   ├── main.py                   # crea la app, monta rutas, static, websockets
│   ├── config.py                 # settings (DATABASE_URL, CARD_HMAC_KEY, JWT_SECRET, STORAGE_*)
│   ├── db.py                     # engine + SessionLocal (síncrono)
│   ├── models/                   # un archivo por agregado
│   │   ├── platform.py           # PlatformUser
│   │   ├── school.py             # School, Classroom, StaffUser, DisplayDevice
│   │   ├── people.py             # Student, AuthorizedPerson, PickupAuthorization
│   │   ├── cards.py              # NfcCard
│   │   └── events.py             # PickupEvent, AuditLog
│   ├── security/
│   │   ├── auth.py               # JWT en cookie HttpOnly, roles, dependencia current_actor
│   │   ├── tenancy.py            # dependencia school_scope: TODA consulta filtra por school_id
│   │   ├── card_tokens.py        # sp1.<uuid>.<hmac12>: generar (solo plataforma), verificar, hash
│   │   └── totp.py               # secreto cifrado, clave del día, verificación ±1 ventana
│   ├── services/
│   │   ├── storage.py            # StorageService: local privado / S3-R2 con URL firmada ≤ 15 min
│   │   ├── gate.py               # resolver escaneo, registrar eventos, idempotencia
│   │   ├── snapshot.py           # arma la lista offline de la jornada
│   │   ├── csv_import.py         # plantilla CSV única
│   │   ├── realtime.py           # hub de WebSockets por school_id (portería y pantallas)
│   │   └── scorecard.py          # métricas del piloto
│   ├── routers/                  # uno por área (ver §5)
│   ├── templates/                # Jinja2 + HTMX SOLO para el login del personal y el panel PequePass (sin datos personales)
│   └── static/
│       ├── cripto/               # llaves, cifrado, firmas, emparejamiento por QR y recuperación (WebCrypto)
│       ├── direccion/            # panel de Dirección armado en el navegador: descifra, cifra y firma
│       ├── pantalla/             # TV y maestra: descifra los anuncios de su salón, no guarda nada
│       ├── gate/                 # gate.js (Web NFC + cámara QR + IndexedDB + cola), sw.js (service worker)
│       ├── padres/               # qr.js (TOTP en el navegador), sw.js: el QR funciona sin datos
│       └── vendor/               # htmx, tailwind (copia local: la portería debe cargar sin internet)
├── scripts/
│   ├── seed_demo.py
│   └── encode_batch.py           # opcional: lote de tokens para grabar fuera del navegador
└── tests/
```

Dos decisiones técnicas que importan para la promesa "funciona sin internet":
- **Service worker** en `/porteria`: sin él, si el teléfono recarga la página sin señal, la portería queda en blanco. El HTML, JS, CSS y las fotos de la jornada se guardan en la caché del navegador.
- **El teléfono nunca tiene la clave HMAC.** Sin conexión, la portería compara el **SHA-256 del texto leído** con los hashes de la lista descargada. Si se roba el teléfono, no se pueden fabricar tarjetas.

### Cómo funciona el QR sin internet sin poner secretos permanentes en la portería

TOTP necesita que quien verifica conozca el secreto. Si la portería guardara los secretos de todos los padres, un teléfono robado permitiría fabricar QR válidos para siempre. Por eso:

- Cada titular tiene un `totp_secret` (cifrado en la base de datos con `cryptography`).
- Cada día se deriva una **clave del día**: `day_key = HMAC-SHA256(totp_secret, "AAAA-MM-DD")`. El código QR es un TOTP de 30 s calculado con `day_key`.
- El celular del padre guarda el secreto y calcula la clave del día él mismo. La **portería solo recibe en la jornada las claves de hoy** de los titulares activos.
- Un teléfono de portería robado sirve, como máximo, para el resto de ese día, y la validación visual de la cara sigue siendo obligatoria. Al revocar a un titular o reportar el teléfono, la siguiente jornada ya no trae su clave.
- Contenido del QR: `pq1.<person_id>.<código de 6 dígitos>`. Se acepta la ventana actual ±1 (tolerancia al reloj). Si el mismo código del mismo titular se usa dos veces en la misma ventana, la portería lo marca como **repetido** (posible captura de pantalla reenviada) y exige confirmación manual.
- El reloj del celular del padre debe estar en hora automática; la pantalla del QR muestra un aviso si detecta un desfase mayor a 60 s respecto a la última hora del servidor que vio.

## 4. Esquema inicial (`0001_inicial`)

> **Cambiado por `fase1-cifrado.md` §5:**
> - `student` y `authorized_person` guardan códigos y texto cifrado en vez de nombres, cédulas, placas y fotos.
> - `display_device` pasa a ser `device`, para todos los aparatos con llaves.
> - `parent_login` desaparece.
> - Se agregan `family`, `wrapped_key`, `pending_announcement` y `push_subscription`.
> - Las autorizaciones y las tarjetas llevan firma.

Convenciones: PK `uuid`; `created_at timestamptz default now()`; **toda tabla operativa tiene `school_id` NOT NULL, FK e índice**; dinero en `NUMERIC(12,2)`; enums como `VARCHAR` + `CHECK` (portables a SQLite en desarrollo).

```sql
platform_user (
  id uuid PK, email varchar UNIQUE NOT NULL, password_hash varchar NOT NULL,
  role varchar NOT NULL CHECK (role IN ('SUPER_ADMIN','BACKUP_SUPER_ADMIN')),
  full_name varchar NOT NULL, phone_whatsapp varchar, is_active bool NOT NULL DEFAULT true, created_at)

school (
  id uuid PK, name varchar NOT NULL, slug varchar UNIQUE NOT NULL, zone varchar,
  timezone varchar NOT NULL DEFAULT 'America/Caracas',
  status varchar NOT NULL CHECK (status IN ('PILOT','ACTIVE','SUSPENDED')),
  pilot_ends_at date, price_per_student_usd numeric(12,2), offline_grace_minutes int NOT NULL DEFAULT 15,
  backup_contact_name varchar, backup_contact_phone varchar, created_at)

classroom (
  id uuid PK, school_id FK NOT NULL, name varchar NOT NULL, display_order int NOT NULL DEFAULT 0,
  is_active bool NOT NULL DEFAULT true,
  UNIQUE (school_id, name))

staff_user (
  id uuid PK, school_id FK NOT NULL, full_name varchar NOT NULL, email varchar NOT NULL,
  password_hash varchar NOT NULL,
  role varchar NOT NULL CHECK (role IN ('SCHOOL_ADMIN','CARD_BINDER','GATE_OPERATOR','TEACHER')),
  is_active bool NOT NULL DEFAULT true,
  UNIQUE (school_id, email))

display_device (                                  -- TV o teléfono de maestra
  id uuid PK, school_id FK NOT NULL, classroom_id FK NOT NULL,
  pairing_code char(6), pairing_expires_at timestamptz, device_token_hash char(64),
  last_heartbeat_at timestamptz, created_at)
  -- "en línea" se calcula: now() - last_heartbeat_at <= 30 s (no se guarda un estado que envejece)

student (
  id uuid PK, school_id FK NOT NULL, classroom_id FK NOT NULL,
  external_id varchar, first_name varchar NOT NULL, last_name varchar NOT NULL,
  photo_key varchar, requires_double_approval bool NOT NULL DEFAULT true, is_active bool NOT NULL DEFAULT true,
  UNIQUE (school_id, external_id))                -- re-importar el CSV no duplica

authorized_person (
  id uuid PK, school_id FK NOT NULL, first_name varchar NOT NULL, last_name varchar NOT NULL,
  document_id varchar NOT NULL, phone varchar, photo_key varchar NOT NULL,
  vehicle_desc varchar, vehicle_plate varchar,
  is_parent_holder bool NOT NULL DEFAULT false,   -- titular (máx. 2 por alumno, ver abajo)
  created_by varchar NOT NULL, created_at,
  UNIQUE (school_id, document_id))

pickup_authorization (
  id uuid PK, school_id FK NOT NULL, student_id FK NOT NULL, authorized_person_id FK NOT NULL,
  relationship varchar NOT NULL,
  status varchar NOT NULL CHECK (status IN ('PENDING_SECOND_APPROVAL','ACTIVE','REVOKED')),
  approved_by_holder_1 uuid FK authorized_person, approved_by_holder_2 uuid FK authorized_person,
  approval_evidence varchar,                     -- 'PRESENCIAL' | 'FIRMA' + referencia
  revoked_at timestamptz, revoked_reason varchar, revoked_by varchar,
  updated_at, UNIQUE (student_id, authorized_person_id))
  -- regla en servicio + test: máx. 2 titulares ACTIVE por alumno;
  -- un tercero pasa a ACTIVE solo con 2 aprobaciones de titulares distintos (o 1 si requires_double_approval = false)

nfc_card (
  id uuid PK, school_id FK NULL,                 -- NULL mientras está en inventario central
  printed_serial varchar UNIQUE NOT NULL,        -- 'KP-00421'
  token_hash char(64) UNIQUE NOT NULL,           -- sha256 del texto grabado; el texto no se guarda
  batch_code varchar NOT NULL,
  authorized_person_id FK NULL,
  status varchar NOT NULL CHECK (status IN ('CENTRAL_INVENTORY','SCHOOL_POOL','ASSIGNED_ACTIVE','BLOCKED')),
  blocked_reason varchar, encoded_by FK platform_user NOT NULL, bound_by varchar, updated_at)
  -- índice parcial: una sola tarjeta ASSIGNED_ACTIVE por persona

pickup_event (                                   -- append-only: sin UPDATE ni DELETE desde la app
  id uuid PK, school_id FK NOT NULL, client_scan_uuid uuid NOT NULL,
  student_id FK NOT NULL, authorized_person_id FK NULL,
  event_type varchar NOT NULL CHECK (event_type IN ('ANNOUNCED','DELIVERED','DENIED')),
  auth_method varchar NOT NULL CHECK (auth_method IN ('NFC','QR_TOTP','MANUAL_CONTINGENCY')),
  manual_reason varchar, validation_ms int,      -- de la lectura a la decisión, medido en el teléfono
  occurred_at timestamptz NOT NULL,              -- hora real del teléfono (también offline)
  received_at timestamptz NOT NULL DEFAULT now(), synced_from_offline bool NOT NULL,
  gate_operator_id FK staff_user NOT NULL,
  UNIQUE (school_id, client_scan_uuid, student_id, event_type))   -- idempotencia de la cola

parent_login (                                   -- acceso mínimo de un titular: activar y ver su QR
  id uuid PK, school_id FK NOT NULL, authorized_person_id FK UNIQUE NOT NULL,   -- solo si is_parent_holder
  login_phone_or_email varchar NOT NULL, password_hash varchar,
  totp_secret_enc bytea NOT NULL, consent_accepted_at timestamptz,
  activation_token_hash char(64), activation_expires_at timestamptz, activated_at timestamptz,
  is_active bool NOT NULL DEFAULT true, created_at,
  UNIQUE (school_id, login_phone_or_email))

audit_log (                                      -- append-only
  id bigserial PK, school_id uuid NULL, actor varchar NOT NULL, action varchar NOT NULL,
  entity varchar NOT NULL, entity_id varchar, detail jsonb, at timestamptz NOT NULL DEFAULT now())
```

Para que "append-only" sea cierto (y no solo una promesa): en PostgreSQL la migración crea un trigger que rechaza `UPDATE` y `DELETE` sobre `pickup_event` y `audit_log`, y el usuario de la app no tiene esos permisos. En SQLite, el mismo efecto con triggers `RAISE(ABORT)`.

Fuera de la Fase 1: autorregistro de padres, `card_request`, `dynamic_qr_token`, `pickup_session` (un "anuncio" agrupa por `client_scan_uuid`, no hace falta otra tabla) y `feature_flags`.

## 5. Contratos de endpoints

> Con el cifrado (`fase1-cifrado.md`), toda respuesta que hable de personas lleva **códigos y texto cifrado**, nunca nombres. Las rutas de Dirección reciben datos ya cifrados y firmados. La importación CSV, la lista de emergencia y la exportación se hacen en el aparato de Dirección.

Autenticación: cookie HttpOnly con JWT (`actor_type`, `actor_id`, `role`, `school_id`). Toda ruta con `{school}` valida que el actor pertenezca a esa escuela o sea plataforma; si no, **404** (no revela existencia). Las fotos se sirven solo por URL firmada de ≤ 15 min.

**Plataforma** (`SUPER_ADMIN`, `BACKUP_SUPER_ADMIN`)

| Método y ruta | Entrada | Salida / efecto |
| --- | --- | --- |
| `POST /plataforma/colegios` | nombre, slug, zona, precio, contacto de respaldo | colegio en `PILOT` + primer `SCHOOL_ADMIN` |
| `POST /plataforma/lotes` | `cantidad`, `batch_code` | crea N tarjetas `CENTRAL_INVENTORY`; devuelve los tokens **una sola vez** para grabarlos (no se vuelven a mostrar) |
| `POST /plataforma/tarjetas/{serial}/grabada` | — | confirma escritura física (Web NFC o simulador) → `AuditLog` |
| `POST /plataforma/lotes/{batch}/asignar` | `school_id`, seriales | pasan a `SCHOOL_POOL` de ese colegio |

**Administración del colegio** (`SCHOOL_ADMIN`; `CARD_BINDER` solo donde se indica)

| Método y ruta | Entrada | Salida / efecto |
| --- | --- | --- |
| `POST /c/{school}/importar` | CSV de la plantilla (`nombre,apellido,salon,codigo_externo`) | vista previa → confirmación; crea salones y alumnos; re-importar no duplica |
| `POST /c/{school}/personas` | datos, foto (cámara), vehículo, `is_parent_holder` | `AuthorizedPerson`; rechaza un 3.er titular (409) |
| `POST /c/{school}/autorizaciones` | alumno, persona, parentesco, aprobaciones de titulares + evidencia | `ACTIVE` si se cumple la regla de aprobación; si falta la 2.ª, `PENDING_SECOND_APPROVAL` |
| `POST /c/{school}/autorizaciones/{id}/aprobar` | titular que aprueba, evidencia | 403 si es el mismo titular que la primera aprobación |
| `POST /c/{school}/autorizaciones/{id}/revocar` | motivo, a pedido de qué titular | `REVOKED` al instante + bloquea la tarjeta si la persona ya no tiene autorizaciones activas + evento WebSocket a portería |
| `POST /c/{school}/tarjetas/vincular` (también `CARD_BINDER`) | lectura NFC de una tarjeta del pool + persona | `ASSIGNED_ACTIVE`; 403 si la tarjeta no es del pool de ese colegio o si el rol intenta crear tarjetas |
| `POST /c/{school}/tarjetas/{serial}/bloquear` | motivo (`PERDIDA`, …) | `BLOCKED` + WebSocket |
| `GET /c/{school}/emergencia` | — | página para imprimir: por salón, niño con foto, adultos activos con foto y placa, **revocados de los últimos 30 días en rojo** |
| `GET /c/{school}/exportar.csv` | — | alumnos, personas, autorizaciones y bitácora |
| `GET /c/{school}/piloto` | — | % de familias activas, media y p90 de `validation_ms`, entregas a no autorizados, NFC vs. manual |

**Portería** (`GATE_OPERATOR`)

| Método y ruta | Entrada | Salida / efecto |
| --- | --- | --- |
| `GET /porteria` | — | app de portería (instalable, con service worker) |
| `GET /api/c/{school}/jornada` | `?since=<version>` | lista de la jornada: `{version, generated_at, cards:[{token_hash, status, person_id}], people:[{id, nombre, foto_url, vehiculo}], authorizations:[{person_id, student_id}], students:[{id, nombre, salon}], revoked_recently:[…]}` (fotos con URL firmada, guardadas en la caché del navegador) |
| `POST /api/c/{school}/escaneo` | `{token}` en línea | `{decision: VERDE|ROJO, motivo, persona, niños[]}`; tarjeta bloqueada → ROJO + `AuditLog BLOCKED_CARD_SCAN_ATTEMPT` |
| `POST /api/c/{school}/eventos` | lote `[{client_scan_uuid, student_id, person_id, event_type, auth_method, manual_reason, validation_ms, occurred_at, offline}]` | inserta cada uno; los repetidos se devuelven como `duplicado` sin error (idempotente) |
| `WS /ws/c/{school}/porteria` | — | recibe `revocado`, `tarjeta_bloqueada`, `pantalla_sin_conexion` |

Sin señal, la decisión VERDE/ROJO la toma `gate.js` con la lista guardada; el ROJO por bloqueo hecho **después** de la última descarga no se puede ver hasta sincronizar. Por eso existe el aviso de 15 min, y por eso el texto de la garantía debe decir "al instante **con conexión**".

**Padres titulares** (acceso mínimo; la cuenta la crea Dirección en la jornada de registro)

| Método y ruta | Entrada | Salida / efecto |
| --- | --- | --- |
| `POST /c/{school}/personas/{id}/acceso-padre` (`SCHOOL_ADMIN`) | teléfono o correo del titular | crea `parent_login` y devuelve un enlace de activación de un uso (vence en 72 h) para enviar por WhatsApp; 409 si la persona no es titular |
| `POST /padres/activar` | token del enlace, contraseña, aceptación del consentimiento | activa la cuenta; registra `consent_accepted_at` y `AuditLog` |
| `POST /padres/login` · `POST /padres/logout` | credenciales | cookie HttpOnly |
| `GET /padres/qr` | — | página instalable con el QR que cambia cada 30 s y una barra de tiempo; funciona sin datos después de la primera carga |
| `GET /api/padres/semilla` | — | el secreto TOTP para el navegador del titular, **una vez por dispositivo** y registrado en `AuditLog` |

En la portería, `POST /api/c/{school}/escaneo` acepta también `{qr}`: verifica el código con la clave del día y responde igual que con una tarjeta. La jornada (`GET /api/c/{school}/jornada`) añade `totp_day_keys:[{person_id, day_key}]` solo para el día en curso.

**Pantalla del salón** (TV o teléfono de maestra, sin usuario: token de dispositivo)

| Método y ruta | Entrada | Salida / efecto |
| --- | --- | --- |
| `GET /pantalla` | — | muestra un código de 6 dígitos |
| `POST /c/{school}/pantallas/emparejar` (`SCHOOL_ADMIN`) | código, salón | entrega el token de dispositivo a esa pantalla |
| `WS /ws/pantalla` | token de dispositivo | recibe anuncios del salón; envía latido cada 15 s. Sin latido 30 s → portería ve `⚠️ Pantalla de Maternal A sin conexión` |

## 6. Tests de la Fase 1 recortada

1. **Aislamiento entre colegios:** alumnos, fotos, tarjetas, jornada y eventos de A → 404 desde B.
2. **CSV:** importar dos veces no duplica alumnos ni salones.
3. **Pool:** `CARD_BINDER` vincula una tarjeta del pool de su colegio; 403 al crear lotes o al usar una tarjeta de otro colegio.
4. **Titulares y doble aprobación:** 3.er titular → 409; tercero con 1 aprobación queda `PENDING_SECOND_APPROVAL` y da ROJO en portería; el mismo titular no puede dar la 2.ª aprobación (403); con `requires_double_approval = false` pasa a `ACTIVE` con una.
5. **Revocación:** revocar bloquea la tarjeta si no le quedan autorizaciones, emite el evento WebSocket y el siguiente escaneo da ROJO + `BLOCKED_CARD_SCAN_ATTEMPT`.
6. **Escaneo:** un adulto con 2 niños en salones distintos genera un `ANNOUNCED` por niño y cada pantalla recibe solo el suyo.
7. **Offline:** el mismo lote de eventos enviado dos veces se guarda una sola vez; `occurred_at` conserva la hora del teléfono; `synced_from_offline = true`.
8. **Append-only:** `UPDATE` o `DELETE` sobre `pickup_event` y `audit_log` fallan en la base de datos.
9. **Pantalla:** sin latido 30 s, la portería recibe el aviso.
10. **Emergencia y piloto:** la página de emergencia responde 200 e incluye los revocados recientes; el tablero calcula bien adopción, latencia media y cero incidentes con datos sembrados.
11. **QR TOTP:** el código de la ventana actual da VERDE con la foto del titular; un código fuera de ±1 ventana falla; un código calculado con la clave de ayer falla; un titular revocado o con `parent_login` inactivo da ROJO; el mismo código usado dos veces en la misma ventana se marca como repetido; la jornada no trae claves de días futuros ni de no titulares; un no titular no puede recibir acceso de padre (409).

Lo que pytest **no** prueba y se valida a mano en el teléfono real: lectura y escritura Web NFC con NTAG215, recarga de `/porteria` y de `/padres/qr` en modo avión, lectura del QR con la cámara bajo el sol y el tiempo real en la reja.

## 7. Orden de construcción

1. Base: modelos, migración `0001`, autenticación, `school_scope` y tests 1 y 8.
2. Plataforma y pool: lotes, grabado (Web NFC + simulador), asignación, vinculación (test 3).
3. Datos del colegio: CSV, personas con foto, autorizaciones con aprobación, revocación (tests 2, 4, 5).
4. Portería en línea: escaneo, eventos, WebSocket y pantallas (tests 6, 9).
5. Padres y QR: activación, `/padres/qr`, verificación en línea y con la clave del día (test 11).
6. Portería offline: jornada, IndexedDB, cola, service worker, indicador (test 7) y **prueba en modo avión en el teléfono**.
7. Emergencia, exportación y tablero del piloto (test 10). `seed_demo.py` con 1 colegio, 2 salones, hermanos en salones distintos y 10 tarjetas en el pool.

## 8. Decisiones tomadas

- **Doble aprobación en mesa:** Dirección registra la aprobación de ambos titulares con evidencia; el sistema exige dos titulares distintos. Sin portal de aprobación hasta la Fase 2.
- **Una sola portería por colegio** en la Fase 1.
- **Lista de emergencia como página HTML para imprimir.**
- **Cifrado de punta a punta + mostrar lo mínimo** (opción B + C de `docs/seguridad.md`), con el diseño de `docs/fase1-cifrado.md`.
- **El QR TOTP de padres vuelve a la Fase 1**, con un acceso mínimo de titulares (activar y ver el QR) y la clave del día para que funcione sin internet.

Lo que la junta pide en paralelo y ningún código reemplaza: ver 3 salidas reales antes de implementar. Lo que veas en la reja puede cambiar el recorrido.
