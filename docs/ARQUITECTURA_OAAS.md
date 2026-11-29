# Condor — Plataforma única de Outcomes

> Consolidación de **bot-generico + DentaBot + Mafe Mastología + Madre Ccs + Pensado**
> en una sola plataforma donde los flujos y requerimientos de cada cliente se
> **arman por configuración**, no por código, y donde el cobro se ancla a
> **resultados verificados** en vez de a suscripción plana.
>
> Fuera de alcance por decisión explícita: `dispatch-hub`, `causis-backend`,
> `apure-conecta`.

---

## 0. El premise, revisado con honestidad

"SaaS ha muerto" es una exageración de conferencia. Conviene desarmarla antes de
reorganizar todo alrededor de ella, porque mezcla tres cosas distintas:

| Capa | ¿Muerta? | Qué pasa con la tuya |
|---|---|---|
| **Entrega** (software multi-tenant hospedado) | No. Es el estándar. | Es exactamente lo que ya construiste en `bot-generico`. **Se queda.** |
| **Unidad de cobro** (por asiento / usuario) | Debilitándose de verdad. | **Nunca aplicó en tu caso.** Tus clientes son negocios de 1 a 3 personas. Jamás vendiste asientos. |
| **Rendición de cuentas** (qué prometes y cómo se mide) | Aquí está el cambio real. | **Es lo único que te falta construir.** |

Conclusión operativa: **no hay que migrar de SaaS a OaaS; hay que terminar de
ser lo que ya eres.** Vendes "citas asistidas" y "pedidos entregados", pero las
facturas dicen "$290/mes por el bot". No es un rewrite: es construir la capa que
hoy no existe en ninguna parte — el **registro de resultados**, el **contrato de
resultado** y la **verificación**.

El 80% del motor está construido. El 20% que falta es el 20% difícil.

### La regla que decide si un resultado se puede cobrar

**El resultado debe tener un ticket en dólares que el cliente ya cuenta en su
contabilidad.**

| Tenant | Resultado | Ticket real | Cobro defendible |
|---|---|---|---|
| Charris (DentaBot) | Cita asistida | $15–50 (consulta $15, limpieza $40, extracción $50) | $3–4 → 8–20% |
| Mafe Mastología | Cita asistida + documento emitido | ~$40 | $3–4 → ~9% |
| **Madre Ccs** (pizzería) | Pedido entregado | ~$40 por el ejemplo del propio prompt | ~$3 → ~8% |
| Pensado | Pedido entregado | $5–35 (ticket medio ~$12) | $0.80–1.20 → 7–10% |
| Pensado | Reserva de curso pagada | $30–60 | $3–5 → ~8% |

Cobrar $3 por un pedido de pizza entregado se vende solo. Cobrar $3 por
"conversación atendida" no se vende nunca, porque el cliente no tiene esa línea
en su contabilidad y la discusión de la factura la vas a perder.

Compara con lo que cobra un marketplace de delivery: 15–30% del ticket. Un 8% por
pedido cerrado, sin comisión de marketplace y sin quitarle el cliente al negocio,
es una ganga obvia para Madre y para Pensado. Ese es el argumento de venta, y
sale del modelo de datos, no del discurso.

### El riesgo que nadie menciona en los posts de LinkedIn

Con fee plano, **el cliente absorbe la varianza**: paga $290 tenga 20 pedidos o
150. Con cobro por resultado, **tú absorbes la varianza**: un mes flojo del
cliente es un mes flojo tuyo, pero tu factura de API no baja igual. En comida es
peor que en salud: una pizzería tiene lunes muertos y viernes de locura; una
clínica es mucho más estable.

Tu propio `MODELO_DE_NEGOCIO.md` §1 ya lo marca en rojo:

> "Hoy no existe una tabla que registre consumo de tokens/costo por tenant — el
> $80 de referencia sale de la consola de Anthropic, no de una métrica interna."
> **Estado: 🔴 Bloqueante**

En SaaS plano eso era un problema de margen. **En OaaS es existencial**: si
producir un resultado cuesta más que su precio unitario, cada éxito te cuesta
dinero y el crecimiento te quiebra más rápido que el estancamiento. No se firma
un contrato por unidad sin haber medido el costo por unidad.

---

## 1. Inventario real (leído del código y de los artifacts)

| Proyecto | Dónde vive | Estado | Qué aporta |
|---|---|---|---|
| **bot-generico** ~10k LOC | Repo | **Activo, con tenant en producción** | **La base.** Multi-tenant real, 7 presets de industria, panel super-admin + panel por tenant, wizard de alta, bot de Telegram por tenant, `ConsumoAPI`, `FacturaTenant`, puente de pagos por Telegram, puente de DM de Instagram, motor de agente con tools |
| **Madre Ccs** (pizzería) | **Tenant dentro de bot-generico** | **En producción** | Flujo completo de pedido: delivery/pickup, factura en texto, doble moneda USD/Bs con tasa BCV del día, comprobante verificado por humano |
| **DentaBot** 139 archivos, 27 tablas | Repo propio | **En producción, con ingreso real** | **La lógica de dominio más rica**: comisiones, gastos fijos, deudas, abonos, campañas, content studio, alquiler de cubículos |
| **Mafe Mastología** | Repo propio + tenant bootstrapeado en bot-generico | Activo | Documentos emitidos, parrilla editorial, sitio público con analítica propia |
| **Pensado** | **Artifacts + archivos de proyecto** (sin repo) | Construido, **no desplegado** | Catálogo, dashboard con BD compartida, panel de costeo de recetas, prompt del bot, `bot-pagos-bridge/` en Node, tour 3D con QR |

### 1.1 Madre Ccs ya demuestra que la plataforma funciona

Esto es lo más importante del inventario y cambia el plan: **no hay que
"integrar" a Madre, Madre ya corre sobre `bot-generico`**, con su propio bot de
Telegram por tenant (token de @BotFather guardado en su config) y su propio panel.

Lo que su flujo de producción ya resuelve, leído de `demo_agent.py`:

- **Delivery vs pickup** decidido antes de pedir dirección, con ubicación GPS
  compartida por Telegram cuando es delivery (`<cumplimiento>`).
- **Factura en texto plano** con subtotal, delivery y total — el ejemplo del
  propio prompt es `2x Pizza Mortirolo: $32.00`.
- **Tiempo estimado de entrega** desde config, y una regla fina: solo se comparte
  si el pago es en efectivo o ya fue verificado.
- **Doble moneda USD/Bs** con la tasa BCV Euro del día, scraper en vivo
  (`_fetch_tasa_bcv_eur`) y respaldo manual por variable de entorno.
- **Comprobante verificado por un humano** antes de confirmar nada.

Y resuelve un riesgo cambiario con una guarda que merece subir a principio de
plataforma:

> "Todavía no hay una tasa BCV Euro cargada para HOY (o quedó vieja) — si el
> cliente quiere pagar en bolívares, **NUNCA calcules ni inventes un monto**;
> dile que el equipo le confirma el monto exacto en un momento, y usa
> `solicitar_asistencia_humana`."

Eso es exactamente el riesgo #1 de `FLUJOS_VALIDADOS.md` aplicado al dinero:
ante un dato que no se puede verificar, el bot **escala en vez de calcular**.
`tasa_bcv_fecha` tiene que ser de hoy o la tasa no existe para el modelo.

### 1.2 El bloqueante concreto de Madre: el ticket no es una columna

Y aquí está el hallazgo que importa para cobrar por resultado.

`SolicitudDemo` está documentada en su propio modelo como *"reserva/pedido/
consulta **simulados** — nunca toca agenda real"*. Pero el comentario de
`_mapear_tipo_cumplimiento_legacy` dice *"el panel de Madre Ccs, **ya en
producción**"*. Las dos cosas son ciertas a la vez: **la tabla se diseñó como
captura de demo y hoy sostiene los pedidos reales de una pizzería.**

Sus columnas son:

```
SolicitudDemo: id · tenant_id · telegram_chat_id · nombre_contacto
               telefono_contacto · tipo · detalle (Text) · estado_pago · creado_en
```

No hay `monto`. No hay líneas de pedido. No hay estado de entrega. **El total que
el bot le muestra al cliente ("Total: $43.00") se queda dentro de `detalle` como
texto libre.**

Consecuencia directa, sin rodeos:

> **Hoy no puedes cobrarle a Madre un % del ticket, porque el ticket no es un
> número que puedas sumar — es prosa.**

Lo único medible hoy para Madre es `estado_pago = 'verificado'`, que sí es un
outcome fuerte (dinero con comprobante) y sirve para arrancar. Pero
`pedido_entregado` con % del ticket requiere primero un modelo de pedido de
verdad. Eso lo pone en la Fase 0, no en la Fase 3 — ver §7.

Hay una segunda consecuencia, menos urgente: el adapter de strings legacy
(`pickup` / `pedido_delivery_comida` / `reserva_mesa`) existe para que el panel y
la BD de Madre no se enteren de que el motor ya es genérico. Es la decisión
correcta —no romper producción por un refactor interno— pero es deuda con fecha
de vencimiento: cada tenant de comida nuevo la hereda.

### 1.3 El argumento duro para consolidar: ya escribiste lo mismo tres veces

| Primitiva | DentaBot | Mafe | bot-generico |
|---|---|---|---|
| Identidad del cliente | `Paciente` | `Paciente` | `Contacto` |
| Agenda | `Cita` + `BloqueCerrado` | `Cita` + `BloqueoAgenda` | `CitaDemo` + `CupoAgenda` |
| Sesión conversacional | `Sesion` | `Sesion` | `Sesion` + `MensajeDemo` |
| Pago / comprobante | `PagoReserva`, `AbonoCita` | `AbonoEvento` | `SolicitudDemo.estado_pago` |
| Comisiones | `Comision` | `Comision` | `Colaborador.porcentaje` |
| Analítica | `AnalyticsLog` | `AnalyticsLog` | `ConversacionDemo` |
| Recordatorios | `scheduler/` | `scheduler/reminders.py` | `engine/recordatorios.py` |
| Tasa BCV | sí | sí | `TenantConfig.tasa_bcv_eur` |

Siete primitivas, tres implementaciones cada una. **Cada bug de agenda hay que
arreglarlo tres veces y en la práctica se arregla en una sola** — por eso
`FLUJOS_VALIDADOS.md` existe: es el registro de bugs de producción de DentaBot
que todavía no están corregidos en los otros dos.

Esa es la razón de ingeniería para consolidar. El OaaS es la razón de negocio.
Las dos apuntan al mismo refactor.

### 1.4 Lo que la comida agrega y la salud no tiene

1. **Pedido multi-ítem.** Una cita = un servicio. Un pedido = N líneas con
   cantidades, subtotales e ítems que se agotan a mitad de la conversación. Hoy
   vive como texto en `SolicitudDemo.detalle` (§1.2).
2. **Entrega.** Dirección, GPS, zona, costo de envío, tiempo estimado, estado de
   entrega. Existe en el prompt de Madre; no existe como datos.
3. **Catálogo con disponibilidad en vivo.** `industries.py` ya tiene el flag
   `disponible` por ítem; falta que el negocio lo cambie rápido ("se acabó la
   mozzarella") y que el agente lo respete.
4. **Costeo de recetas → food cost.** Pensado ya lo tiene como panel; Madre lo
   necesita igual para saber si la pizza del combo deja margen.
5. **Doble moneda con tasa del día.** Transversal a los cinco, con regla de
   frescura dura. Madre ya la implementó bien; hay que subirla a primitiva.

---

## 2. Arquitectura objetivo

```
┌──────────────────────────────────────────────────────────────────────┐
│  CANALES        WhatsApp · Instagram · Messenger · Telegram          │
│                 Web pública · Email · API                            │
├──────────────────────────────────────────────────────────────────────┤
│  RUNTIMES       ┌─ Agente LLM (conversación, pedidos, reservas)      │
│                 │    ← bot-generico: demo_agent.py + engine/         │
│                 └─ Determinista (sin LLM, sin tokens, auditable)     │
│                      totales de pedido · conversión Bs · food cost   │
│                      costeo de recetas · comisiones                  │
├══════════════════════════════════════════════════════════════════════┤
│  ORQUESTADOR DE OUTCOMES          ◄──── LO NUEVO. EL CORAZÓN.        │
│    outcome_type · outcome_contract · outcome (ledger append-only)    │
│    evidence · attribution · verification · billing_event             │
├══════════════════════════════════════════════════════════════════════┤
│  PRIMITIVAS COMPARTIDAS (una sola implementación, la buena)          │
│    agenda+lock atómico · pedido multi-ítem · entrega                 │
│    catálogo con disponibilidad · identidad+dedup · doble moneda       │
│    pagos+comprobante · recordatorios · handoff · comisiones          │
│    costeo · documentos · campañas · analítica · medición · opt-out   │
├──────────────────────────────────────────────────────────────────────┤
│  PACKS DE INDUSTRIA (YAML declarativo, versionado)                   │
│    vocabulario · capacidades · tools permitidas · outcomes · SLO     │
│    guardas duras · catálogo base · políticas                         │
├──────────────────────────────────────────────────────────────────────┤
│  CONTROL PLANE  Panel super-admin · Panel por tenant · Wizard        │
│                 Editor de flujos · Facturación por resultado         │
├──────────────────────────────────────────────────────────────────────┤
│  DATOS          Postgres multi-tenant con RLS · `tenant_id` en todo  │
└──────────────────────────────────────────────────────────────────────┘
```

**Dos runtimes y no uno es deliberado.** Madre ya demuestra por qué: la
conversión a bolívares es `total_usd × tasa`, una multiplicación — y hoy se la
pide al LLM dentro del prompt. Funciona porque la guarda de frescura lo blinda,
pero una multiplicación no debería costar tokens ni poder equivocarse. Lo mismo
aplica al total del pedido, al food cost de una pizza y al reparto de comisiones.

**Regla de arquitectura: si un número se puede calcular con una fórmula, se
calcula con una fórmula. El LLM es la interfaz, nunca la calculadora.** El agente
recibe el total ya calculado y lo redacta; no lo suma.

---

## 3. El Outcome Ledger — la tabla que ES el producto

Append-only. Nunca `UPDATE` destructivo: los cambios de estado viven en
`outcome_event`. Si esta tabla miente, facturas mal y pierdes al cliente; si es
correcta, es tu mejor argumento de venta y tu defensa en una disputa.

```sql
-- ─────────────────────────────────────────────────────────────────────
-- 3.1  Qué cuenta como resultado (lo define el pack de industria)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE outcome_type (
  id                   bigserial PRIMARY KEY,
  key                  text NOT NULL,          -- 'cita_asistida', 'pedido_entregado'
  pack                 text NOT NULL,          -- 'clinica_dental', 'restaurante_delivery'
  nombre               text NOT NULL,
  unidad               text NOT NULL,          -- 'cita', 'pedido', 'reserva', 'documento'

  -- Cómo sabe el sistema que ocurrió, sin preguntarle al LLM
  terminal_json        jsonb NOT NULL,         -- {tabla, campo, valores:[...]}

  verificador          text NOT NULL,          -- sistema | humano_tenant | cliente_final
  ventana_verificacion interval NOT NULL,
  requiere_evidencia   boolean NOT NULL DEFAULT false,
  reversible_hasta     text,                   -- 'inicio_cita', '+7d', null
  UNIQUE (pack, key)
);

-- ─────────────────────────────────────────────────────────────────────
-- 3.2  Cuánto vale ese resultado para ESTE cliente (contrato comercial)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE outcome_contract (
  id                  bigserial PRIMARY KEY,
  tenant_id           bigint NOT NULL REFERENCES tenants(id),
  outcome_type_id     bigint NOT NULL REFERENCES outcome_type(id),

  modelo              text NOT NULL,          -- por_unidad | pct_del_ticket | fee_fijo | hibrido
  precio_unitario     numeric(12,4),
  pct_del_ticket      numeric(5,4),           -- comida: ~0.08
  moneda              char(3) NOT NULL DEFAULT 'USD',

  -- Las dos cláusulas que deciden si OaaS te hace ganar o te quiebra
  piso_mensual        numeric(12,2) NOT NULL, -- te protege del mes flojo del cliente
  incluidos_en_piso   integer NOT NULL,
  techo_mensual       numeric(12,2),          -- protege al cliente del mes bueno

  slo_json            jsonb,
  penalizacion_slo    jsonb,

  vigente_desde       date NOT NULL,
  vigente_hasta       date
);

-- ─────────────────────────────────────────────────────────────────────
-- 3.3  EL HECHO. Una fila = un resultado. Append-only.
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE outcome (
  id                   bigserial PRIMARY KEY,
  tenant_id            bigint NOT NULL REFERENCES tenants(id),
  outcome_type_id      bigint NOT NULL REFERENCES outcome_type(id),
  contract_id          bigint REFERENCES outcome_contract(id),

  estado               text NOT NULL,
  -- iniciado | pendiente_verificacion | cumplido_provisional
  -- | cumplido_firme | fallido | revertido | no_facturable

  -- Atribución: TRES estados, nunca un booleano (ver §4.2)
  atribucion           text NOT NULL,         -- autonomo | asistido | humano | ambiguo
  confianza_atribucion numeric(3,2),
  producido_por        jsonb,

  sujeto_ref           jsonb NOT NULL,        -- {tabla:'pedidos', id:4412}
  ticket_usd           numeric(12,2),         -- lo que el resultado le facturó AL CLIENTE
  costo_real_usd       numeric(12,6),         -- lo que te costó producirlo (§4.5)

  iniciado_en          timestamptz NOT NULL DEFAULT now(),
  verificado_en        timestamptz,
  firme_en             timestamptz,

  -- La columna que impide cobrar dos veces por lo mismo
  idempotency_key      text NOT NULL,
  UNIQUE (tenant_id, idempotency_key)
);

CREATE INDEX ON outcome (tenant_id, estado, iniciado_en DESC);

-- ─────────────────────────────────────────────────────────────────────
-- 3.4  Evidencia inmutable + auditoría + hechos de facturación
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE outcome_evidence (
  id         bigserial PRIMARY KEY,
  outcome_id bigint NOT NULL REFERENCES outcome(id),
  tipo       text NOT NULL,   -- comprobante_imagen | marca_asistencia | confirmacion_entrega
  ref        text NOT NULL,
  sha256     text NOT NULL,   -- si cambia el archivo, se detecta
  creado_en  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE outcome_event (
  id         bigserial PRIMARY KEY,
  outcome_id bigint NOT NULL REFERENCES outcome(id),
  de_estado  text,
  a_estado   text NOT NULL,
  actor      text NOT NULL,   -- 'sistema' | 'tenant:12' | 'agente' | 'cron'
  motivo     text,
  at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE billing_event (
  id          bigserial PRIMARY KEY,
  outcome_id  bigint NOT NULL REFERENCES outcome(id),
  contract_id bigint NOT NULL REFERENCES outcome_contract(id),
  periodo     char(7) NOT NULL,   -- '2026-12'
  monto       numeric(12,4) NOT NULL,
  signo       smallint NOT NULL,  -- +1 cargo, -1 clawback por reversión
  estado      text NOT NULL,      -- devengado | facturado | cobrado | anulado
  factura_id  bigint
);
```

### Máquina de estados

```
iniciado ──► pendiente_verificacion ──► cumplido_provisional ──► cumplido_firme
   │                   │                        │
   │                   │                        └──► revertido  (clawback −1)
   │                   └──► fallido
   └──► no_facturable   (atribución = humano, o SLO incumplido)
```

Se factura al entrar en `cumplido_provisional` y se emite clawback automático si
pasa a `revertido`. Facturar solo en `firme` suena más prudente, pero mete días
de retraso en el flujo de caja; el clawback automático da la misma protección sin
ese costo.

---

## 4. Las seis decisiones de ingeniería que deciden el resultado

### 4.1 Idempotencia — una fila duplicada es un cobro duplicado

En SaaS plano, un registro doble era ruido en el dashboard. En OaaS **es una
factura inflada y una disputa con el cliente**.

Ya lo resolviste bien dos veces y hay que generalizarlo:
`MensajeWhatsAppRecibido.wamid UNIQUE` (dedup de reintentos de Meta) y
`CupoAgenda` con `UniqueConstraint(tenant_id, fecha, hora_inicio, colaborador_slot)`
— el lock atómico de doble reserva, que según el comentario del propio modelo no
se resolvió con un lock en memoria porque se pierde en cada redeploy.

Regla: **la `idempotency_key` se deriva del hecho del mundo real, nunca de un
UUID generado en el momento.** Para un pedido entregado:
`sha256(tenant_id | 'pedido_entregado' | pedido_id)`. Si el cron de verificación
corre dos veces, la segunda choca con el `UNIQUE` y no pasa nada.

### 4.2 Atribución — el problema más caro y el que nadie resuelve bien

Si cobras por pedido cerrado, tienes que poder contestar sin ambigüedad: **¿lo
cerró el bot o lo cerró el encargado por el WhatsApp del local?** Un cliente que
descubre que le cobraste por un pedido que atendió él mismo no discute la
factura: se va.

En comida esto es más agudo que en salud, y los datos ya lo saben: en el
dashboard de Pensado el estado de un pedido incluye literalmente **"Atendido por
Mafe"** junto a "Por aprobar" y "Pagado". Ese tercer estado es exactamente la
frontera de atribución. En Madre, el equivalente es cualquier pedido que pasó por
`solicitar_asistencia_humana` — incluidas **todas** las reservas de mesa, que hoy
se escalan a un humano en vez de agendarse solas (§4.6).

Ya tienes la semilla del otro lado: `CitaDemo.creada_por = 'bot' | 'panel'`. Pero
es un booleano y la realidad tiene tres estados:

| Atribución | Definición operativa | Facturable |
|---|---|---|
| `autonomo` | El agente llevó el hilo de principio a fin. Nunca se llamó `escalar_a_humano` / `solicitar_asistencia_humana`, ningún mensaje del staff en el hilo. | Sí, precio pleno |
| `asistido` | El agente abrió y calificó, un humano cerró. Hubo escalación antes del estado terminal. | Sí, precio reducido (40–60%) |
| `humano` | Creado desde el panel sin hilo conversacional previo. El "Atendido por Mafe". | **No** |
| `ambiguo` | No se puede determinar. | No, y genera alerta |

Lo bueno: es **derivable de datos que ya guardas**. `Sesion.estado` vale
`activa|cerrada|esperando_humano`, el historial está completo en `MensajeDemo`, y
las dos tools de escalación ya existen. La regla se calcula al cerrar el outcome
recorriendo los eventos de la sesión. No hay instrumentación nueva que inventar;
hay que escribir la función que la interpreta.

`ambiguo` **nunca se factura**. Es tentador resolverlo a favor propio; con pocos
clientes, una factura dudosa cuesta más que diez resultados no cobrados.

### 4.3 Ventana de verificación — elegir resultados que no se evaporen

| Resultado | Fuerza | Problema |
|---|---|---|
| "Mensaje respondido" | Nula | Al cliente no le importa. No lo cuenta contra dinero. |
| "Pedido tomado" | Débil | Se cae si no paga. Facturarlo es facturar una promesa. |
| **"Pago verificado"** | **Fuerte** | Dinero con comprobante. **Ya medible hoy en Madre** (`estado_pago='verificado'`) y en DentaBot (`PagoReserva`). |
| **"Pedido entregado"** | **Fuerte** | Ticket explícito. Bloqueado en Madre hasta tener modelo de pedido (§1.2). |
| **"Cita asistida"** | **Fuerte** | Ingreso real. Tarda 72h y requiere que la clínica marque asistencia. |

El costo de elegir el resultado fuerte es que **necesitas al cliente para
verificarlo**. Alguien tiene que marcar la entrega o la asistencia. Eso es trabajo
de producto, no de ingeniería: en el panel del tenant marcar entrega debe ser un
tap, y el recordatorio de marcarla tiene que salir solo. Si eso falla, se cae
todo el modelo de cobro — no es un detalle de UI, es el eslabón que sostiene la
factura.

Para Madre hay un atajo real: el comprobante **ya** lo aprueba un humano por
Telegram con botones. Agregarle un botón "entregado" al mismo mensaje es el
cambio más barato posible que convierte `pedido_entregado` en verificable.

### 4.4 Piso y techo — la cláusula que evita la quiebra

Cobro 100% por resultado = absorbes toda la varianza del negocio del cliente.

**Modelo recomendado: híbrido con piso.**

```
factura_mes = min(techo_mensual,
                  piso_mensual
                  + max(0, resultados_firmes − incluidos_en_piso) × precio_unitario)
```

Con los números de tu propio `MODELO_DE_NEGOCIO.md` (tenant tipo Charris, costo
total ~$150–180/mes, plan Premium actual $260–320):

| Escenario | Citas asistidas | Fee plano hoy | Híbrido (piso $140 / 30 incl. / $3.50 extra) | Lectura |
|---|---|---|---|---|
| Mes malo | 12 | $290 | **$140** | El cliente no se siente estafado → no cancela |
| Mes normal | 55 | $290 | **$227** | Comparable, pero defendible con datos |
| Mes bueno | 140 | $290 | **$525** | Capturas el valor que generaste |
| Mes excepcional | 300 | $290 | **techo** | El cliente no recibe una factura que lo asuste |

El punto no es que el híbrido cobre más. Es que **el fee plano cobra lo mismo en
los cuatro escenarios y en dos de los cuatro está mal**: en el mes malo pierdes
al cliente, en el mes bueno regalas tu trabajo.

Para Madre y Pensado el piso importa más que en salud, porque la comida es
estacional y de ticket bajo. Un perfil tipo $60 de piso / 60 pedidos incluidos /
$0.90 por pedido extra encaja mejor que el perfil de una clínica.

Guardarraíl de ingeniería, no de negocio:

```
piso_mensual    ≥ (costo_fijo_tenant + costo_variable_p50) × 1.4
precio_unitario ≥ costo_por_outcome_p90 × 2.5
```

El control plane **debe rechazar un contrato que viole esas dos desigualdades**,
con los costos medidos de ese tenant, no estimados. Un contrato mal firmado no se
descubre hasta la tercera factura.

### 4.5 Costo por resultado — la métrica que hoy no existe

Lo que tu documento marca 🔴 y que en OaaS pasa de "importante para el margen" a
"determina si el producto es viable".

`ConsumoAPI` ya está definida en `bot-generico/dashboard/models.py` con los
campos correctos (`tokens_entrada`, `tokens_salida`, `tokens_cache_lectura`,
`tokens_cache_escritura`, `costo_usd`, `tipo_llamada`). **El esquema existe y no
se está poblando.** El `usage` viene en cada respuesta de la API; solo falta
guardarlo.

Falta la columna que une las dos mitades: `outcome_id` en `ConsumoAPI`. Con eso:

```sql
-- La consulta que decide si cada contrato gana o pierde dinero
SELECT t.nombre, ot.key,
       count(*)                        AS resultados,
       round(avg(o.costo_real_usd), 4) AS costo_medio,
       round(percentile_cont(0.9) WITHIN GROUP (ORDER BY o.costo_real_usd), 4) AS costo_p90,
       oc.precio_unitario,
       round(avg(oc.precio_unitario - o.costo_real_usd), 4) AS margen_unitario
FROM outcome o
JOIN outcome_type ot     ON ot.id = o.outcome_type_id
JOIN outcome_contract oc ON oc.id = o.contract_id
JOIN tenants t           ON t.id  = o.tenant_id
WHERE o.estado = 'cumplido_firme'
  AND o.firme_en >= date_trunc('month', now())
GROUP BY 1, 2, 6
HAVING avg(oc.precio_unitario - o.costo_real_usd) < 0;   -- ← los que te hacen perder
```

Esa consulta, semanal y con alerta, es la diferencia entre un negocio OaaS y una
apuesta. Dos detalles de costeo que tú mismo identificaste y que importan aquí: el
razonamiento adaptativo se cobra como tokens de salida aunque no se muestre, y
cada vuelta de tool dentro de un mismo mensaje paga una lectura de caché nueva.
Por eso el costo hay que **medirlo por outcome real, no estimarlo por
conversación**.

Dato relevante para Madre: una pizzería tiene ticket bajo y conversaciones
largas (armar un pedido lleva más vueltas que agendar una cita). Es el tenant con
más riesgo de que el costo por resultado se coma el 8% del ticket. **Es el primero
que hay que medir**, no el último.

### 4.6 Reserva por aforo ≠ cita por recurso (deuda, no bloqueante)

`CupoAgenda` resuelve la agenda dental así: `colaborador_slot` es un entero de 1
a `capacidad_recursos`, y el `UNIQUE(tenant_id, fecha, hora_inicio, slot)`
garantiza que dos pacientes no tomen la misma silla a la misma hora. Perfecto
para sillas, cabinas y consultorios: **una unidad de recurso, una persona**.

Un restaurante no funciona así: una mesa recibe **un grupo de N personas**; un
grupo de 6 puede necesitar **dos mesas unidas**; las mesas **rotan** con turnos de
~90 min en vez de franjas fijas; y el límite real es el **aforo y la capacidad de
cocina por franja**, no "mesa #3".

**Hoy esto no te está rompiendo nada**, y conviene saber por qué: en Madre las
reservas de mesa no se agendan solas — `solicitar_asistencia_humana` las escala a
una persona (`reserva_recurso` → `reserva_mesa` en el adapter legacy). Es la
decisión correcta para no prometer una mesa que no cabe.

La consecuencia para el modelo de cobro es que **toda reserva de mesa es
`asistido` por construcción**, nunca `autonomo`, y por eso se cobra a precio
reducido o no se cobra. Si algún día quieres que el bot reserve mesas solo,
necesitas `primitives/reservations/` (reserva contra aforo con turnos), hermana de
`primitives/schedule/` con la misma interfaz pública — no un `if` dentro de
`CupoAgenda`. Forzarlo produce el peor bug posible en un restaurante: aceptar una
reserva que no cabe.

---

## 5. Packs de industria — "armar flujos y requerimientos" sin escribir código

Lo que pediste explícitamente. Respuesta corta: **no necesitas un canvas de
arrastrar y soltar.** Es un año de trabajo, lo mantienes solo, y resuelve un
problema que no tienes (nadie más que tú va a armar los flujos).

Lo que necesitas es un **pack declarativo versionado** que el runtime interpreta,
más el editor por formulario que ya tienes en el panel del tenant.
`industries.py` ya es el 80%: vocabulario, catálogo de ejemplo, capacidad
sugerida, módulos sugeridos. Y `demo_agent.py` ya construye el system prompt por
bloques condicionales (`<cumplimiento>`, `<reglas_industria>`, `<pagos>`) según
`maneja_envios` y `es_salud` — **eso ya es un pack, solo que escrito en Python con
`if`.** El pack no es un concepto nuevo: es sacar esos `if` a YAML.

### 5.1 Madre Ccs — pizzería con delivery (derivado de su producción real)

```yaml
pack: restaurante_delivery
version: 1
runtime: mixto                    # agente conversa, determinista suma
capacidad: aforo                  # reservas de mesa se escalan, no se agendan (§4.6)

vocabulario:
  recurso:     {sing: mesa,   plur: mesas}
  colaborador: {sing: mesero, plur: meseros}
  cliente:     {sing: cliente, plur: clientes}

capacidades: [menu_disponibilidad, pedido_multiitem, entrega, pickup,
              pagos_comprobante, doble_moneda, costeo_recetas,
              handoff, campanas]

herramientas:
  [ver_menu, ver_disponibilidad_item, armar_pedido, cotizar_pedido_con_envio,
   crear_solicitud, registrar_pago, consultar_estado_pedido,
   guardar_datos_contacto, solicitar_asistencia_humana]

cumplimiento: [delivery, pickup]  # ← hoy el bloque <cumplimiento> de demo_agent.py
                                  #   lo decide con `if maneja_envios`

outcomes:
  - key: pago_verificado          # ◄── MEDIBLE HOY, sin cambios de modelo
    terminal: {tabla: solicitudes, campo: estado_pago, valores: [verificado]}
    verificador: humano_tenant
    evidencia: [comprobante_imagen]
    ventana_verificacion: 24h
    precio_sugerido: 1.20

  - key: pedido_entregado         # ◄── BLOQUEADO hasta tener modelo de pedido (§1.2)
    terminal: {tabla: pedidos, campo: estado, valores: [entregado]}
    verificador: humano_tenant
    ventana_verificacion: 24h
    reversible_hasta: +3d
    modelo_precio: pct_del_ticket
    pct_sugerido: 0.08
    ticket: {desde: pedidos.monto_total}

  - key: reserva_mesa_cumplida
    terminal: {tabla: reservas, campo: estado, valores: [cumplida]}
    verificador: humano_tenant
    atribucion_forzada: asistido  # siempre pasa por un humano (§4.6)
    precio_sugerido: 1.00

slo:
  primera_respuesta_p95_seg: 45
  frescura_menu_horas: 4
  frescura_tasa_horas: 24         # ← la regla que Madre ya implementó

guardas:
  - precios_solo_desde_db
  - nunca_confirmar_pago_sin_evidencia
  - nunca_convertir_bs_con_tasa_vieja      # ← de producción, Madre §1.1
  - nunca_dar_tiempo_de_entrega_sin_pago_verificado   # ← de producción
  - nunca_ofrecer_item_agotado
  - nunca_aceptar_reserva_sobre_aforo
```

Las dos guardas marcadas "de producción" no son teoría: son reglas que ya están
escritas en el prompt de Madre y que hoy dependen de que nadie las borre al
editar el texto. Como entradas del pack, el runtime las verifica.

### 5.2 Pensado — productor de alimentos con pedidos, cursos y B2B

```yaml
pack: productor_alimentos
version: 1
runtime: mixto

capacidades: [catalogo_disponibilidad, pedido_multiitem, entrega,
              pagos_comprobante, doble_moneda, reservas_curso,
              costeo_recetas, handoff, campanas, contabilidad_simple]

outcomes:
  - key: pedido_pagado
    terminal: {tabla: pedidos, campo: estado, valores: [pagado]}
    verificador: humano_tenant
    evidencia: [comprobante_imagen]
    precio_sugerido: 0.60

  - key: pedido_entregado
    terminal: {tabla: pedidos, campo: estado, valores: [entregado]}
    verificador: humano_tenant
    ventana_verificacion: 48h
    modelo_precio: pct_del_ticket
    pct_sugerido: 0.08

  - key: reserva_curso_pagada
    terminal: {tabla: reservas, campo: estado, valores: [confirmada, pagada]}
    verificador: humano_tenant
    evidencia: [comprobante_imagen]
    precio_sugerido: 3.00

  - key: pedido_b2b_recurrente        # flores comestibles a alta cocina
    terminal: {tabla: pedidos, campo: tipo, valores: [b2b]}
    modelo_precio: pct_del_ticket
    pct_sugerido: 0.05                # recurrente y de mayor ticket → % menor

guardas:
  [precios_solo_desde_db, nunca_confirmar_pago_sin_evidencia,
   nunca_convertir_bs_con_tasa_vieja, nunca_ofrecer_item_agotado,
   nunca_afirmar_libre_de_gluten_sin_flag]
```

Esa última guarda no es decorativa. En el dashboard de Pensado hay productos con
etiqueta **"Sin confirmar"** para libre de gluten (pita, masa de pizza, falafel),
y entre los pendientes está la tarea de que Mafe confirme si lo son. **Un bot que
afirme "sí, es libre de gluten" sobre un ítem marcado "Sin confirmar" es un
riesgo de salud, no un bug de calidad de respuesta.** Igual que en Charris se
resolvió que una foto que no es comprobante ni siquiera llegue al modelo, aquí la
etiqueta sale de la BD con tres valores explícitos (`si | no | sin_confirmar`) y
`sin_confirmar` tiene respuesta fija fuera del LLM: "no te lo puedo confirmar, te
paso con Mafe".

### 5.3 Clínica dental (DentaBot) — el pack de referencia

```yaml
pack: clinica_dental
version: 3
runtime: agente
capacidad: recurso                # sillas: 1 unidad = 1 paciente
capacidades: [agenda, pagos_comprobante, doble_moneda, recordatorios,
              handoff, comisiones, campanas, lista_espera]

outcomes:
  - key: cita_agendada
    terminal: {tabla: citas, campo: estado, valores: [agendada, confirmada]}
    verificador: sistema
    facturable: false             # insumo, se mide pero no se cobra

  - key: cita_asistida            # ◄── el que se cobra
    terminal: {tabla: citas, campo: estado, valores: [completada]}
    verificador: humano_tenant
    ventana_verificacion: 72h
    evidencia: [marca_asistencia]
    reversible_hasta: +7d
    precio_sugerido: 3.50
    ticket: {desde: catalogo.precio}

  - key: sena_cobrada
    terminal: {tabla: pagos, campo: estado, valores: [verificado]}
    verificador: humano_tenant
    evidencia: [comprobante_imagen]
    precio_sugerido: 2.00

slo: {primera_respuesta_p95_seg: 60, tasa_escalacion_max: 0.15}
guardas: [precios_solo_desde_db, nunca_confirmar_pago_sin_evidencia,
          lock_atomico_de_cupo, imagen_no_comprobante_no_llega_al_modelo,
          cero_diagnosticos_medicos]
```

### 5.4 Tres propiedades que hacen que esto funcione

1. **Versionado.** Un tenant queda clavado a `restaurante_delivery@1`. Publicar
   la v2 no le cambia los outcomes ni el precio a nadie en medio de un mes
   facturado.
2. **El pack es dato, no código.** Vive en la BD, con los YAML del repo como
   semilla. Agregar una industria es insertar una fila, no desplegar.
3. **Las guardas son nombres de funciones reales**, no documentación. El runtime
   las resuelve contra un registro de guardas y **se niega a arrancar un pack que
   referencia una guarda inexistente**. Hay precedente de este patrón en tu
   código: el loop de arranque en `main.py` que desactiva
   `modulo_colaboradores_activo` en toda industria que no sea de salud, de forma
   idempotente y sin depender de que alguien reguarde la configuración. Eso es
   exactamente una guarda de pack aplicada a los datos.

---

## 6. Mapeo proyecto → plataforma

| Proyecto | Destino | Acción |
|---|---|---|
| **bot-generico** | **Se convierte en la plataforma.** `dashboard/web/` → control plane; `demo_agent.py` + `engine/` → runtime de agente; `industries.py` → cargador de packs; `ConsumoAPI`/`FacturaTenant` → base de facturación | Raíz del monorepo. |
| **Madre Ccs** | Pack `restaurante_delivery` — **ya es tenant, no hay que integrarlo** | Darle modelo de pedido real (§1.2) y emisor de outcomes. **Su `SolicitudDemo` es la deuda más urgente de todo el plan.** |
| **DentaBot** | Pack `clinica_dental` + donante de primitivas (comisiones, gastos, deudas, alquileres, content studio) | **Congelar, NO reescribir.** Producción con ingreso real. Solo agregar emisor de outcomes. |
| **Mafe Mastología** | Pack `mastologia`. Donante de documentos y parrilla editorial | Congelar + emisor de outcomes. Migrar runtime en fase 4. |
| **Pensado** | Pack `productor_alimentos` + donante del runtime determinista (costeo) | **Siguiente tenant.** Ver §6.1. |

### 6.1 Pensado es el siguiente tenant, y Madre ya despejó el camino

Pensado no está en producción. De sus propios pendientes: falta el número de
WhatsApp Business, falta elegir la plataforma que conecta WhatsApp con el prompt,
y el `bot-pagos-bridge/` (servidor Node/Express) está escrito pero sin desplegar
porque falta crear la app de WhatsApp Cloud API y el bot de Telegram.

Mira lo que Pensado necesita contra lo que Madre **ya está usando en producción**:

| Pensado necesita | Madre ya lo usa en bot-generico |
|---|---|
| Bot conectado a un prompt por negocio | Bot de Telegram por tenant, token propio desde el panel |
| Comprobante aprobado/rechazado por el dueño | Puente de Telegram con botones |
| Catálogo con precios y disponibilidad | `catalogo_json` + flag `disponible` |
| Pedido con delivery o pickup | Bloque `<cumplimiento>` con GPS por Telegram |
| Cobro en USD y en bolívares | Doble moneda con tasa BCV del día y guarda de frescura |
| Panel para ver pedidos y clientes | Panel por tenant con login propio |
| Envío del menú en PDF | `CatalogoPDF` por tenant |

**Conclusión operativa: no despliegues `bot-pagos-bridge/`.** Duplica algo que ya
corre en producción para una pizzería. Dar de alta a Pensado como tenant es menos
trabajo que terminar de desplegar su bridge, y el preset `restaurante` con
`maneja_envios: True` ya le queda casi puesto.

El dashboard de Pensado (pedidos, clientes, catálogo, cursos, calendario,
contabilidad) tiene una ventaja táctica: **ya corre sobre la base de datos
compartida del artifact y Mafe ya lo usa.** No hay que apagarlo para arrancar.
Vive como panel mientras el panel del tenant lo absorbe vista por vista. Lo que sí
hay que migrar temprano, porque es lo que el bot necesita leer en vivo, es el
**catálogo con disponibilidad** y el **calendario de eventos** — el propio
dashboard lo dice en su nota de pie: "hoy el bot no la lee en vivo; para eso hay
que conectarlo a esta misma base de datos".

### 6.2 Monorepo

```
condor/
├── platform/
│   ├── outcomes/            # ◄── EL CORAZÓN. Construir primero.
│   │   ├── ledger.py            # emitir, transicionar, idempotencia
│   │   ├── attribution.py       # autonomo | asistido | humano | ambiguo
│   │   ├── verification.py      # ventanas, evidencia, clawback
│   │   ├── contracts.py         # piso/techo/SLO + guardarraíles
│   │   └── billing.py           # devengo, facturación, clawback
│   ├── runtime/
│   │   ├── agent/           # ← demo_agent.py + engine/
│   │   └── deterministic/   # totales, conversión Bs, food cost, comisiones
│   ├── primitives/
│   │   ├── orders/          # pedido multi-ítem + entrega   ← LO QUE FALTA EN MADRE
│   │   ├── schedule/        # cita por recurso (silla/cabina/consultorio)
│   │   ├── reservations/    # reserva por aforo (mesa) — §4.6, más adelante
│   │   ├── catalog/         # disponibilidad + etiquetas alimentarias
│   │   ├── currency/        # doble moneda USD/Bs con frescura de tasa
│   │   ├── costing/         # insumos → recetas → food cost
│   │   ├── identity/        # contacto + dedup cross-canal (Flujo 9)
│   │   ├── payments/        # comprobante + aprobación humana (Flujo 2)
│   │   ├── reminders/ handoff/ commissions/ documents/
│   │   ├── campaigns/ analytics/ optout/
│   │   └── metering/        # ← ConsumoAPI, ahora con outcome_id
│   ├── channels/            # whatsapp/ instagram/ telegram/ web/ email/
│   └── control_plane/       # ← dashboard/web/
├── packs/
│   ├── restaurante_delivery.yaml  productor_alimentos.yaml
│   ├── clinica_dental.yaml        mastologia.yaml
│   ├── salon_belleza.yaml         spa_estetica.yaml
│   └── consultorio_medico.yaml
├── apps/
│   ├── api/                 # FastAPI: webhooks + API pública
│   ├── worker/              # cron: verificación, recordatorios, devengo
│   └── web/                 # control plane servido
├── legacy/
│   ├── dentabot/            # congelado, en producción, emite outcomes
│   └── mafe-mastologia/     # congelado, en producción, emite outcomes
└── migrations/              # Alembic
```

---

## 7. Plan de migración — strangler fig, sin tocar producción

**Regla absoluta: DentaBot, Mafe y Madre siguen atendiendo clientes todo el
plan.** Un rewrite de big-bang con producción activa y un solo ingeniero es la
forma más confiable de perder los clientes que ya tienes.

### Fase 0 — Ver los resultados + desbloquear a Madre (semanas 1–3)

Dos cosas en paralelo:

**(a)** `platform/outcomes/` como esquema y servicio **independiente**. Los
proyectos lo llaman con un POST y una `idempotency_key`. Nada más cambia.

```python
emit_outcome(
    tenant_id=12, type_key="pago_verificado",
    sujeto_ref={"tabla": "solicitudes", "id": sol.id},
    idempotency_key=f"12|pago_verificado|{sol.id}",
)
```

**(b) El modelo de pedido de Madre.** Tabla `Pedido` + `PedidoItem` con
`monto_total`, `costo_envio`, `estado` (`tomado|pagado|en_preparacion|entregado`)
y `tipo_cumplimiento`, **conviviendo** con `SolicitudDemo` mediante el adapter
legacy que ya existe. Nada se apaga. Y un botón "entregado" en el mismo mensaje
de Telegram donde ya se aprueba el comprobante.

- **Salida de fase:** una consulta muestra resultados de Madre, DentaBot y Mafe,
  y el ticket de Madre es una columna sumable en vez de prosa.
- **Por qué (b) va aquí y no después:** sin `monto_total` no hay % del ticket, y
  sin % del ticket el modelo OaaS para comida no existe. Es el bloqueante más
  concreto del plan completo.

### Fase 1 — Saber lo que cuesta (semanas 3–6)

Poblar `ConsumoAPI` de verdad, agregar `outcome_id`, y construir el reporte de
costo p50/p90 por tipo de resultado y por tenant. **Empezar por Madre**, que es
el de ticket más bajo y conversaciones más largas (§4.5).

- **Salida de fase:** sabes cuánto cuesta producir un pedido de Madre y una cita
  de Charris, con datos, no extrapolando los $80/3 semanas de la consola.
- **Precondición de todo el modelo.** No se firma un contrato por unidad antes de
  terminar esta fase.

### Fase 2 — Control plane, packs y Pensado como tenant (meses 2–3)

`bot-generico` pasa a ser la raíz. Los `if maneja_envios` / `if es_salud` de
`demo_agent.py` salen a packs YAML. **Pensado se da de alta como tenant** con el
pack `productor_alimentos`, reusando el puente de pagos de la plataforma (no el
bridge de Node).

- **Salida de fase:** Pensado atendiendo pedidos reales sobre la plataforma,
  emitiendo outcomes desde el día uno. Alta de un tenant nuevo en una industria
  existente = llenar un formulario, cero despliegues.

### Fase 3 — Contratos y facturación (meses 3–4)

Motor de contratos con piso/techo/SLO, devengo, clawback, y la validación que
**rechaza contratos por debajo del costo medido**.

- **Salida de fase:** Madre facturada en híbrido **en paralelo con su fee
  actual**, comparando los dos durante dos meses antes de cambiarle el contrato.

### Fase 4 — Colapsar los runtimes (meses 4–6)

Recién aquí DentaBot y Mafe migran al runtime genérico, pack por pack, con las
dos implementaciones corriendo en paralelo y comparando salidas antes de apagar
la vieja. Aquí también se retira el adapter de strings legacy de Madre y se
renombran las tablas `*Demo` que dejaron de ser demo.

- **Salida de fase:** `legacy/` vacío. Siete primitivas con una implementación.

### Criterio de aborto

Si al terminar la Fase 1 el costo por resultado medido resulta mayor que ~30% del
precio que el cliente aceptaría pagar, **el modelo por unidad no cierra para esa
industria** y ese pack se queda en fee plano. Mejor decidirlo con el dato en la
semana 6 que con el motor de facturación ya construido en el mes 4. Madre es el
candidato más probable a este veredicto, y por eso se mide primero.

---

## 8. Lo que NO hay que hacer

- **No reescribir DentaBot.** Único con tres semanas de bugs de producción ya
  corregidos que no están documentados en otro lado. Congelar y canibalizar.
- **No seguir metiendo pedidos reales en `SolicitudDemo`.** Cada semana que pasa
  son más pedidos de Madre cuyo ticket queda solo como texto, irrecuperable para
  facturar. Es la deuda que crece sola.
- **No borrar el adapter de strings legacy todavía.** Es lo que mantiene vivo el
  panel de Madre. Se retira en la Fase 4, no antes.
- **No desplegar `bot-pagos-bridge/` de Pensado.** Duplica el puente de Telegram
  que ya funciona en producción. §6.1.
- **No apagar el dashboard de Pensado para migrar.** Mafe ya lo usa y guarda
  datos. Absorberlo vista por vista; migrar primero catálogo y calendario.
- **No meter la reserva de mesa dentro de `CupoAgenda`.** §4.6.
- **No construir un canvas visual de flujos.** YAML versionado + formulario.
- **No cobrar 100% por resultado.** Sin piso, el primer mes flojo del cliente es
  tu primer mes en pérdida.
- **No dejar que el LLM calcule dinero.** Madre ya lo blinda con la guarda de
  tasa vieja; el paso siguiente es que la multiplicación ni le llegue.
- **No elegir "mensajes atendidos" ni "conversaciones" como outcome facturable.**
- **No dejar que el bot afirme una etiqueta alimentaria marcada "sin confirmar".**
  Es riesgo de salud, no de calidad de respuesta. §5.2.

---

## 9. El primer paso concreto

Esta semana, en este orden:

1. **Crear el repo `condor`** con `platform/outcomes/` y las seis tablas de §3.
2. **`Pedido` + `PedidoItem` para Madre**, con `monto_total`, junto a
   `SolicitudDemo` y sin tocar el adapter legacy. Es lo que convierte el ticket
   en un número.
3. **Instrumentar un solo punto**: el `usage` de cada respuesta de la API →
   `ConsumoAPI`. Una tarde de trabajo. Lleva 🔴 en tu propio documento desde que
   lo escribiste.
4. **Emitir un solo tipo de outcome**: `pago_verificado` desde Madre, con
   `idempotency_key` derivada de `solicitud_id` — porque es el único que ya es
   medible sin cambiar nada.
5. **Esperar dos semanas** y mirar la consulta de §4.5 para Madre.

Con esos dos números en la mano —resultados reales y costo real por resultado— el
modelo de precios deja de ser una hipótesis razonada y pasa a ser un cálculo.
Recién ahí vale la pena construir el motor de contratos.

---

## Anexo — Fuentes leídas para este documento

| Fuente | Qué aportó |
|---|---|
| `bot-generico/dashboard/demo_agent.py` | **El flujo de producción de Madre Ccs**: bloques `<cumplimiento>`/`<reglas_industria>`/`<pagos>`, delivery vs pickup con GPS, factura en texto, tasa BCV con guarda de frescura, adapter de strings legacy |
| `bot-generico/dashboard/main.py` | Bootstrap de la tasa BCV de Madre, reconciliación idempotente de módulos por industria, bots de Telegram por tenant |
| `bot-generico/dashboard/models.py` | `SolicitudDemo` (sin `monto` — §1.2), `ConsumoAPI`, `FacturaTenant`, `CupoAgenda`, `Contacto`, `Sesion`, `CatalogoPDF` |
| `bot-generico/dashboard/industries.py` | 7 presets, incluido `restaurante` con `maneja_envios` → semilla del formato de pack |
| `bot-generico/FLUJOS_VALIDADOS.md` | 17 flujos validados contra producción; riesgos #1 y #2 → guardas de los packs |
| `bot-generico/MODELO_DE_NEGOCIO.md` | Costos reales (~$150–180/mes por tenant), planes, el 🔴 de costo por tenant |
| `bot-generico/MODULOS_OPCIONALES.md` | Módulos A y B → capacidades |
| `bot-generico/dashboard/engine/tools.py` | 7 tools del agente → allowlist de los packs |
| `DentaBot/CLAUDE.md`, `models/database.py` | 27 tablas de dominio dental → primitivas donantes |
| `mafe-mastologia/models/database.py` | Documentos emitidos, contenido editorial |
| Artifact "Pendientes Pensado" | Estado real de Pensado: `bot-pagos-bridge/` sin desplegar, etiquetas de gluten sin confirmar |
| Artifact "Dashboard Pensado" | Modelo de datos de Pensado y el estado "Atendido por Mafe" → frontera de atribución |
