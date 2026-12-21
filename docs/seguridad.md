# Seguridad de PequePass

PequePass maneja datos de niños: nombres, salón, qué adultos pueden buscarlos, fotos de esos adultos, placas y a qué hora sale cada niño. Si estos datos se filtran, alguien sabría **qué niño sale, a qué hora, de dónde y con quién**. Por eso la seguridad tiene que estar en el diseño desde el principio, no agregarse después.

Este documento tiene cuatro partes:

1. Lo que revisé y arreglé hoy en la Fase 0 (la prueba NFC y la demostración publicadas en Railway).
2. Los huecos que tendría la plataforma real y cómo cerrarlos.
3. Cómo proteger el nombre de los niños.
4. Lista de controles obligatorios para construir la Fase 1.

---

## 1. Fase 0: lo que revisé y arreglé

La Fase 0 solo usa **datos ficticios**. No debe cargarse ahí ningún dato real.

| Hueco encontrado | Gravedad | Arreglo |
| --- | --- | --- |
| **Una sola dirección malformada (`/%E0%A4%A`) tumbaba el servidor.** Railway lo reiniciaba y se borraban todas las salas. Comprobado en local. | Alta | El servidor ya no se cae con direcciones malformadas: responde 400. Además hay una red de seguridad para cualquier error inesperado. |
| Sin límite de peticiones: se podían probar miles de códigos de sala por minuto o crear salas hasta llenar el servidor. | Alta | Límite de peticiones por IP: 240 por minuto a la API, 90 escrituras y 20 salas nuevas. |
| Códigos de sala de 4 caracteres (unas 900 mil combinaciones). | Media | Las salas nuevas usan 6 caracteres (unos 890 millones de combinaciones), y además está el límite de peticiones. |
| Conexiones en vivo sin límite: una sola persona podía abrir miles. | Media | Máximo 12 por IP y 40 aparatos por sala. |
| Faltaban las cabeceras de seguridad del navegador. | Media | Se agregaron: CSP (solo se ejecuta código propio), HSTS (solo HTTPS), protección contra que otra página nos incruste (clickjacking), `nosniff`, `no-referrer` y permisos limitados (solo la cámara; ni micrófono ni ubicación). |
| Cualquiera que conociera un código de sala podía escribir datos con forma rara y romper la pantalla de los demás. | Baja | Se exige JSON y se valida la forma de los datos. La demostración ignora datos inválidos. |
| El TV y el anuncio en voz mostraban el nombre completo del niño. | Privacidad | Ahora muestran solo el nombre y la inicial ("Sofía P."). La voz dice solo el nombre. |

**Lo que sigue abierto en la Fase 0, a propósito:** las salas no tienen contraseña. Quien conozca el código ve los datos de ejemplo. Es aceptable porque los datos son ficticios. **La plataforma real no puede funcionar así.**

---

## 2. La plataforma real: quién podría atacar y cómo lo frenamos

| Quién o qué | Qué intentaría | Cómo lo frenamos |
| --- | --- | --- |
| **Un hacker desde internet** | Robar la base de datos o adivinar contraseñas de Dirección | Ver el punto 4: cifrado, contraseñas fuertes, segundo factor obligatorio, límite de intentos, servidor sin puertos abiertos y copias de seguridad cifradas. |
| **Alguien que copia una tarjeta** | Clonar la tarjeta NFC de un padre con un teléfono (las NTAG215 se copian en segundos) | **La foto en pantalla es obligatoria:** el portero compara la cara. Para quitar este riesgo de raíz, usar tarjetas **NTAG 424 DNA**, que firman cada lectura con una llave AES y no se pueden copiar. En tienda cuestan unos US$3; en China, US$0.16–0.30. Ver `founder/tarjetas-nfc-costos.md`. |
| **Alguien que fotografía el QR de un padre** | Usar la captura después | El QR cambia cada 30 segundos y solo vale una vez: una captura de pantalla vieja no sirve. |
| **Un adulto revocado** (ex niñera, chofer despedido, uno de los padres con orden judicial) | Retirar con su tarjeta vieja | La revocación llega a la portería en segundos y en la puerta sale en **rojo**. Si la portería está sin internet, la revocación se aplica al volver la señal. Por eso la pantalla muestra cuándo se actualizó por última vez y avisa si pasan más de 15 minutos sin conexión. Una orden judicial se registra en Dirección con el documento. |
| **Alguien que roba el teléfono de portería** | Ver la lista de autorizados | Bloqueo de pantalla del teléfono, datos locales cifrados, sesión de portería que se puede **cerrar a distancia** desde Dirección y que solo guarda lo mínimo: nada de direcciones ni teléfonos de los padres. |
| **Un empleado del colegio curioso** | Revisar familias que no le corresponden | Permisos por rol: la maestra solo ve su salón, el portero solo ve lo que leyó y Dirección ve todo. Cada consulta queda en una bitácora que no se puede borrar. |
| **Alguien de PequePass** (o el fundador, si le roban la computadora) | Acceder a los datos de los colegios | Acceso de administración solo con segundo factor y llave física, sin acceso directo a la base de datos en producción. Con la opción B del punto 3, ni PequePass puede leer los nombres. |
| **Un correo falso** a la directora pidiendo su contraseña | Robar la cuenta de Dirección | Segundo factor obligatorio. Las acciones delicadas (agregar adultos, exportar datos) piden confirmar otra vez. Aviso al correo de la directora cada vez que se entra desde un aparato nuevo. |
| **Una falla nuestra** (pantalla caída en plena salida) | No es un ataque, pero deja la puerta sin control | Modo sin internet en portería y lista de emergencia impresa (ya está en el diseño de la Fase 1). |

---

## 3. Cómo proteger el nombre de los niños

Lo que pides es que el nombre **no aparezca en ningún lado**, salvo en la pantalla y en la app en el momento en que lo vienen a buscar. Estas son las opciones en las que tengo **95% de seguridad o más de que funcionan como se describe**. Para cada una digo de qué protege y de qué no.

### Lo que NO sirve (para descartarlo)

- **"Codificar" el nombre en Base64 o algo parecido.** Eso no es cifrado: se revierte en un segundo.
- **Guardar un "hash" del nombre.** Los nombres son pocos y conocidos. Se adivinan probando una lista de nombres comunes. Tampoco sirve para mostrar el nombre después.

### Opción A: seudónimo más nombre cifrado en el servidor (recomendada para la Fase 1)

- En todo el sistema el niño es un código, por ejemplo **N-7K3M**: en la base de datos, en la bitácora, en los reportes y en lo que viaja entre aparatos.
- El nombre se guarda **cifrado** (AES-256-GCM) con una llave distinta para cada colegio. Las llaves viven **fuera de la base de datos**, en las variables secretas del servidor o en un servicio de llaves.
- El servidor descifra el nombre **solo** para una pantalla con permiso (la portería después de una lectura válida, el TV del salón, la maestra, Dirección o los padres de ese niño) y no lo escribe nunca en registros ni en copias de seguridad sin cifrar.

**Protege de:** robo de la base de datos, robo de una copia de seguridad, registros del servidor que se filtran y exportaciones mal enviadas. Es la forma más común en que se filtran datos.

**No protege de:** alguien que tome control del servidor mientras está funcionando, porque ahí está la llave.

**Costo:** bajo. Es una capa más en el código de la Fase 1 y no cambia nada para el usuario.

### Opción B: cifrado de extremo a extremo (la más fuerte)

- El nombre se cifra **en los aparatos del colegio** con una llave que **nunca llega a PequePass**. El servidor guarda solo N-7K3M y un texto cifrado ilegible.
- La llave del colegio vive en los aparatos autorizados: portería, TV de cada salón, maestras y Dirección. Los padres reciben **solo la llave de sus propios hijos**.
- Para sumar un aparato nuevo, un aparato ya autorizado escanea un QR del nuevo y le pasa la llave.
- Si se pierden todos los aparatos, se usa una **llave de recuperación impresa** que el director guarda en un sobre cerrado.

**Protege de:** todo lo de la opción A, y además de un hacker que entre al servidor o a la base de datos, y de cualquier persona de PequePass. Ni nosotros podemos ver los nombres. Es un argumento de venta muy fuerte con los directores.

**No protege de:** un aparato del colegio robado y desbloqueado, ni de alguien que logre cambiar el código que servimos a los aparatos. Esto último se mitiga con firmas del código y revisiones.

**Costo:** medio-alto. Gestionar las llaves, sumar aparatos y recuperar el acceso añade trabajo y puntos donde un colegio se puede quedar sin acceso. La técnica es estándar (WebCrypto) y la uso con confianza. **El riesgo no es que no funcione: es que se complique la operación.**

### Opción C: mostrar lo mínimo (complemento obligatorio de A o B)

- En el TV y en el anuncio en voz aparece solo el **nombre y la inicial del apellido** ("Sofía P."), y **solo mientras lo están esperando**. Al entregarlo desaparece. **Ya está aplicado en la demostración.**
- En la portería, el nombre del niño aparece **solo después de una lectura válida** de tarjeta o QR. No hay una lista de niños para buscar. **Única excepción, la entrega sin tarjeta:** hay que escribir al menos 3 letras del nombre, salen como máximo 3 resultados, y cada entrega queda registrada en Dirección con aviso a los dos padres, que pueden detenerla. En la Fase 1, cada búsqueda también queda en la auditoría y tiene un límite por turno de salida.
- **No se guardan fotos de niños.** Solo se guardan fotos de los adultos autorizados, que el portero necesita para comparar.
- Las notificaciones a los padres llevan solo el nombre, sin apellido ni salón.
- Los datos de la jornada se borran de los aparatos al terminar el día, y la bitácora vieja se conserva solo el tiempo que se acuerde con el colegio.

### Decisión (18-dic-2026): B + C desde la Fase 1

El fundador eligió la opción más segura. El diseño completo está en **`docs/fase1-cifrado.md`**. Además del cifrado, Dirección **firma** las autorizaciones y las tarjetas, así que un servidor hackeado tampoco puede autorizar a un desconocido.

---

## 4. Controles obligatorios para construir la Fase 1

Stack previsto: FastAPI, PostgreSQL, Railway, Jinja2/HTMX y Web NFC.

**Acceso**
- [ ] Contraseñas con mínimo de 12 caracteres, revisadas contra listas de contraseñas filtradas y guardadas con Argon2id.
- [ ] Segundo factor (TOTP) obligatorio para Dirección y para PequePass.
- [ ] Bloqueo progresivo después de intentos fallidos.
- [ ] Sesiones con cookie `HttpOnly`, `Secure` y `SameSite=Strict`, que vencen por inactividad.
- [ ] Permisos por rol revisados en el servidor en **cada** petición: maestra solo su salón, portería solo la lectura actual, padres solo sus hijos.
- [ ] Ningún identificador predecible en las direcciones web: usar UUID o códigos aleatorios.
- [ ] Protección CSRF en todos los formularios.

**Datos**
- [ ] Opción B + C del punto 3: cifrado de punta a punta, firmas de Dirección y mostrar lo mínimo (`docs/fase1-cifrado.md`).
- [ ] Fotos de adultos en almacenamiento privado, servidas con enlaces firmados que vencen en minutos y nunca públicos.
- [ ] Base de datos sin acceso desde internet (red privada de Railway).
- [ ] Copias de seguridad diarias **cifradas** y una prueba de restauración cada mes.
- [ ] Bitácora de auditoría a la que solo se puede agregar (quién vio, cambió o exportó qué y cuándo).
- [ ] Borrado de los datos de un colegio cuando se va, con constancia firmada.
- [ ] Mínimo de datos: no pedir dirección de la casa, ni cédula de los niños, ni nada que no se use en la puerta.

**Servidor y código**
- [ ] Las mismas cabeceras de seguridad que ya tiene la Fase 0 (CSP, HSTS y las demás).
- [ ] Límite de peticiones en el inicio de sesión, la API y las lecturas de tarjetas.
- [ ] Consultas a la base de datos siempre con parámetros, nunca armadas con texto.
- [ ] Revisión automática de dependencias con vulnerabilidades conocidas en cada cambio.
- [ ] Secretos solo en las variables de Railway, nunca en el código ni en el repositorio.
- [ ] Registros del servidor sin datos personales: se registran códigos, no nombres.
- [ ] Alertas por correo ante muchos errores de inicio de sesión o una exportación grande.

**Tarjetas y QR**
- [ ] El token de la tarjeta es aleatorio, no contiene datos del adulto y se puede invalidar.
- [ ] Evaluar **NTAG 424 DNA** (anticlonación) contra el costo. Hasta entonces, la foto obligatoria en portería es el control.
- [ ] El QR de los padres vale una sola vez y cambia cada 30 segundos, con una llave secreta por persona y no una común.

**Antes del primer colegio real**
- [ ] Revisión de seguridad externa: una prueba de penetración de un profesional (cotizar).
- [ ] Un plan de respuesta escrito: qué hacer, a quién avisar y en cuántas horas si hay una filtración.
- [ ] Un acuerdo de tratamiento de datos firmado con cada colegio y un consentimiento firmado por los padres.

## Marco legal (confirmar con un abogado)

En Venezuela, la **LOPNNA** protege el honor, la imagen y la vida privada de los niños (artículo 65). La **Constitución** reconoce el derecho a acceder a los propios datos y a pedir que se corrijan (habeas data, artículo 28) y protege la vida privada (artículo 60). La **Ley Especial contra los Delitos Informáticos** castiga el acceso indebido a sistemas. Venezuela no tiene una ley general de protección de datos como la europea, pero esa ausencia no nos protege: un abogado tiene que revisar el consentimiento de los padres y el contrato con los colegios. **Esto no es asesoría legal.**
