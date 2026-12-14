# Competidores: Pick-up Kid Card (Caracas, Venezuela)

Investigado el 2026-12-14. Datos en `founder/competitors.csv`.

> **Límite importante de esta investigación.** Desde este entorno no se pudo abrir ninguna página web: todas las descargas fallaron por la red del entorno. Todo lo que sigue sale de **resultados del buscador** (títulos y extractos de cada sitio), no de páginas leídas completas. Cada dato lleva su enlace para que lo verifiques. Donde el buscador no dio el dato, dice "no publicado", "no leído" o "no encontrado"; nada está inventado. No se encontró **ninguna reseña pública** de los competidores latinoamericanos.

## 1. La tabla, de más a menos directo

| Competidor | Tipo | Dónde | Cómo identifica a quien retira | Terceros | Precio |
| --- | --- | --- | --- | --- | --- |
| [Carnet Plus](https://carnet.plus/) | Directo | **Venezuela** (aliados en San Cristóbal) y Colombia | Carnet con QR + "sistema de pickup" (sin detalle) | no detallado | no publicado |
| [Smart Beep](https://smart-beep.com/) | Directo | país no confirmado | Llavero o pulsera **BLE del alumno** + QR desde la app del representante | Sí: la app genera un QR que valida el inspector | "desde $19,99 USD por usuario al año" (datos estructurados); las preguntas frecuentes dicen que depende de alumnos e infraestructura |
| [Safe Pick Up](https://safepickup.app/?lang=en) | Directo | República Dominicana ([GRUPO ZER SRL](https://safepickup.app/cms-pages/terms-conditions)) | App del padre con **GPS en vivo** | "multi-guardian support" | no publicado; gratis para padres, el colegio paga una suscripción |
| [Gladiator Control](https://www.gladiatorcontrol.com/services-4) | Directo | Chile, Perú, México | Torniquetes con **3 fotos** por paso; carnet, código de barras o reconocimiento facial | Sí: autorización digital para retiro anticipado | no publicado |
| [PikMyKid](https://www.capterra.com/p/165709/PikMyKid/) | Directo (referencia de precio) | EE. UU. | App para padres | no leído | **$3,750/año por sede**; Lite **$1,750/año** sin app para padres |
| [Sistemas SAE / AsistEscolar](https://asistescolar.com/) | Indirecto | **Venezuela** | Control de acceso y carnet digital con QR; app para representantes con asistencia en tiempo real | no encontrado | no publicado |
| [Colegia](https://colegia.com.ve/) | Indirecto | Venezuela | Portal Familias; sin función de retiro encontrada | no | no leído |
| [Educasis](https://educasis.net/) | Indirecto | Venezuela | Gestión escolar; sin función de retiro encontrada | no | no leído |
| [escüelapp](https://www.escuelapps.com/) | Indirecto | Venezuela | Cobranza en $ y Bs; sin función de retiro encontrada | no | no leído |
| [Estudiante Seguro](https://www.estudianteseguro.com/) | Indirecto | Ecuador (Quito); sitio posiblemente desactualizado | Credencial o QR; aviso de llegada por geolocalización | no encontrado | "gratuita para el colegio", según el propio sitio |
| Guardia + autorización escrita | Sustituto | Colegios de Caracas | El guardia reconoce caras; el representante autoriza por escrito | Por papel o llamada | $0 |

Sobre el sustituto: el [instructivo normativo del Colegio San Ignacio (Caracas)](https://www.colegiosanignacio.com.ve/portal/csi/images/colegio/DocInst/INSTRUCTIVO%20NORMATIVO%20001%2020062019.pdf) exige que el retiro anticipado por representantes siga un procedimiento y que ciertas salidas estén autorizadas por escrito. Es un solo colegio grande, no un kínder; **cómo lo hacen hoy los maternales y kínderes de Caracas está sin verificar** y es la primera pregunta para la visita a portería que pidió la junta.

## 2. Rango de precios

Solo dos competidores dejan ver un precio, así que no tiene sentido calcular una mediana:

| | Precio | Para un kínder de 100 alumnos, al año |
| --- | --- | --- |
| Más bajo: Smart Beep | $19,99 por usuario al año | ~$2,000 si "usuario" significa alumno (no está claro) |
| Más alto: PikMyKid (EE. UU.) | $3,750 por sede al año | $3,750 |
| **Pick-up Kid Card** | $2.50–$4.00 por alumno al mes, o $280/mes hasta 150 alumnos | **$3,000–$4,800** (tramo: $3,360) + activación de $250–$400 |

Tu precio por alumno es **1.5 a 2.4 veces** el de Smart Beep y queda al nivel de un producto estadounidense. Los demás (Carnet Plus, Safe Pick Up, Gladiator, SAE) cotizan a pedido. `/founder-pricing` debería tomar esto como la primera objeción.

## 3. Mapa de posicionamiento

Ejes que le importan a un kínder: **qué tan fuerte es la verificación de quien retira** (desde "lo conoce el guardia" hasta "credencial + cara + aprobación de ambos padres") y **cuánto hay que instalar** (desde "nada" hasta "torniquetes y gateways").

```
                      verificación fuerte de quien retira
                                    ▲
                                    │   Gladiator (torniquetes + 3 fotos + facial)
     ★ Pick-up Kid Card             │
   (tarjeta del adulto + cara +     │
    doble aprobación; 1 teléfono)   │
                                    │
            Safe Pick Up (GPS)      │   Smart Beep (tag BLE del alumno + gateways)
   poca instalación ────────────────┼──────────────────────────── mucha instalación
            Carnet Plus (QR)        │
            SAE (QR, acceso)        │
            Estudiante Seguro       │
   Guardia + papel                  │
                                    ▼
                      verificación débil o centrada en el alumno
```

Lo que muestra el mapa: los productos que verifican fuerte piden hardware (torniquetes, gateways). Los que no piden hardware verifican al **alumno** (carnet, tag) o la **llegada** del padre (GPS), no **la cara de quien retira** frente a una lista aprobada.

## 4. Las quejas

No se encontró ninguna reseña pública de Carnet Plus, Smart Beep, Safe Pick Up, Gladiator ni SAE. Las únicas quejas disponibles son de apps de salida escolar de EE. UU. en la App Store y Google Play. Son del mismo tipo de producto, pero de otro mercado. Cuento apps con la queja, no reseñas, y todos los temas son **débiles** (menos de tres fuentes independientes cada uno):

1. **Se cuelga o se congela justo en la salida** (3 apps). [iSchoolRide](https://apps.apple.com/us/app/ischoolride-pickupline/id1462154362): "crashes all the time" y "kicks you out and doesn't open when you need it". [Silent Dismissal](https://play.google.com/store/apps/details?id=com.sdcsinc.silentdismissal&hl=en_US): "freezes during check out sometimes". [School Dismissal Manager](https://apps.apple.com/us/app/school-dismissal-manager-sdm/id1587998272?see-all=reviews&platform=iphone): "crashes whenever I select a date to enter an exception".
2. **Lenta o con retraso hacia el salón** (2 apps, débil). [Carline Hound](https://apps.apple.com/us/app/carline-hound/id1485824423?see-all=reviews&platform=iphone): "delayed in relaying the information to classrooms". SDM la describe como lenta.
3. **Problemas de sesión e inicio** (1 app, débil). [SDM](https://justuseapp.com/en/app/1587998272/school-dismissal-manager-sdm/reviews): "your session has timed out" al abrirla.
4. **Depende del GPS del padre** (1 app, débil). [FetchKids](https://apps.apple.com/us/app/fetchkids-school-dismissal/id1091148573): sin servicios de ubicación, la app no funciona.

Elogio repetido: la fila de carros se acorta. Es un dato del propio proveedor ([Pikmykid Parent](https://apps.apple.com/us/app/pikmykid-parent/id1559538995): "33-50% less time") y de un reseñador de iSchoolRide (de 45–50 minutos a 30 o menos). Advertencia: en la página de FetchKids hay acusaciones cruzadas de reseñas falsas.

**Lo que esto significa para Caracas:** las quejas apuntan justo a lo que la junta marcó como riesgo mortal: el fallo en hora pico. Las apps que dependen de una sesión, del GPS o de la conexión del padre fallan en el peor momento, y en Caracas la conexión es menos confiable que en EE. UU.

## 5. El hueco

**Con evidencia débil, hay un hueco.** Ningún competidor encontrado:

- **Verifica al adulto y no al alumno ni al teléfono del padre.** Smart Beep y Carnet Plus identifican al alumno (tag o carnet); Safe Pick Up y Estudiante Seguro, la llegada del padre por GPS. Solo Gladiator muestra fotos, pero con torniquetes.
- **Pide aprobación de los dos padres** para autorizar a un tercero, ni deja que cualquiera de los dos revoque al instante. No apareció en ninguna fuente.
- **Se enfoca en maternales y kínderes**, donde todos los retiros los hace un adulto y no hay alumnos que salgan solos.
- **Funciona sin hardware nuevo y sin depender de la app del padre en la puerta**: una tarjeta física, un teléfono Android y los TVs que ya existen.

Combinadas, esas cuatro cosas son la posición propia: *"en la puerta del kínder, la cara correcta con la tarjeta correcta, aprobada por los dos padres, sin instalar nada"*.

**Lo que este hueco no prueba:** que un kínder pague por él. Que nadie lo haga puede significar que nadie lo pidió. Eso lo responde `/founder-consumer` y, sobre todo, la visita a portería y la conversación con directores que pidió la junta.

## 6. La amenaza: quién te copia más rápido

1. **Sistemas SAE (AsistEscolar)**: el más peligroso. [Dice tener +900 instituciones en Venezuela](https://asistescolar.com/) (otra página suya dice +700). Ya tiene app de representantes, control de acceso y carnet digital con QR. Agregar "lista de autorizados con foto + aprobación de ambos padres" a lo que ya tienen es un módulo, no un producto nuevo, y se lo vende a colegios que ya le pagan.
2. **Carnet Plus**: ya opera en **Venezuela** con carnet, app de familias y un "sistema de pickup". Puede pasar de "carnet del alumno" a "carnet del adulto autorizado" casi sin cambiar su operación de impresión.
3. **Smart Beep**: ya tiene autorización de terceros por QR. Le falta la doble aprobación y la foto del adulto.

Defensa realista (alineada con la junta): **llegar primero y en profundidad** a una zona de Caracas, con el servicio llave en mano y casos medidos, antes de que SAE o Carnet Plus vean el nicho. Considera también **integrarte con SAE** en vez de competir con él: ser el módulo de retiro de su base instalada podría ser la vía de distribución que la junta dijo que falta.

## Preguntas abiertas para el fundador

- ¿Algún kínder de Caracas usa ya Carnet Plus o SAE? ¿Su "pickup" verifica al adulto o solo registra la salida del alumno? Se puede averiguar pidiendo una demo a cada uno.
- ¿Cuánto cobran en la práctica Carnet Plus, Safe Pick Up y SAE? Solo se puede saber cotizando.
- ¿Cómo retiran hoy a los niños en 3 a 5 kínderes de tu zona? Se averigua visitando la portería en hora de salida.
