---
name: auditar-conversion-landing
description: Audita una landing, página de ventas, /enlaces o página de producto/pago del kit Astro + Sanity + Netlify en busca de fugas de conversión y devuelve una lista de arreglos ordenada por impacto esperado. Use when se pide revisar, criticar o mejorar una landing, una página de campaña (/[slug]), una página de producto o un flujo de pago/reserva, cuando la conversión es baja o cuando alguien pregunta "por qué no convierte esta página" o pide una revisión de CRO.
---

# Auditoría de conversión de landing (`kit-negocio-web`)

> **Aviso de modificación (Apache-2.0 §4(b)):** Adaptada de [`autonnel/autonnel-skills`](https://github.com/autonnel/autonnel-skills) (`landing-page-conversion-audit`, licencia Apache 2.0, ver `LICENSE`) para el stack Astro + Sanity Studio + Netlify de `CURSO-MARKETING-ONLINE-WEB` (`kit-negocio-web`) y para alumnado sin conocimientos de programación.

Audita una página publicada (o el HTML estático compilado en `web/dist/`, **nunca `studio/`**) en busca de fugas de conversión y devuelve una lista de arreglos ordenada. Cada hallazgo debe nombrar el elemento, el modo de fallo, a qué cambiarlo y si se edita en **Sanity Studio** o en **código (`web/src/` / `studio/schemas/index.ts`)**.

## Cuándo usarla

- «Revisa mi landing» / «por qué mi conversión es tan baja» (para la portada `/`, las landings de campaña `/[slug]`, `/enlaces` o las páginas de producto `/catalogo/...`).
- Llega tráfico (anuncios de pago, redes sociales, Perfil de Empresa de Google) sin suficientes contactos, reservas o compras.
- Antes de aumentar la inversión en anuncios o de lanzar una campaña en `disenar-experimento`.

## Cuándo no usarla

- La página no existe o aún no tiene exposición y la oferta sigue sin definir: usa antes `aterrizar-idea`, `disenar-experimento` y `redactar-landing` (o revisa `MEMORIA.md`).
- El problema está antes de la página (público equivocado, oferta equivocada, o datos de ejemplo ficticios de `negocio.json` sin verificar). Una auditoría de página no arregla una oferta rota: dilo y para.

## Procedimiento

### 1. Reúne en qué puedes basar las conclusiones

Lee primero `MEMORIA.md` (si existe) para conocer la oferta, el cliente objetivo, si los datos son reales o de ejemplo/ficticios y el experimento activo. Después pide o inspecciona, por este orden (anota de forma explícita lo que no obtuviste, porque limita lo que puedes afirmar):

| Entrada | Qué permite |
|---|---|
| URL publicada (Netlify), `http://localhost:4321` o `web/dist/` compilado (nunca `studio/`) | Inspección del DOM/HTML renderizado (usa Playwright MCP de `npm run mcp` si está disponible, o la salida estática de `web/dist/`) |
| Documentos de Sanity Studio (vía Sanity MCP si está activo, o pegados por el alumno) | Valores actuales exactos de los campos (`portada`, `pagina`, `contacto`, `resenas`, `reservas`, `consultaWhatsapp`, `producto`, `buscadores`, `enlaces`) |
| Origen del tráfico + muestra del anuncio, publicación o enlace de GBP + UTM | Comprobación de coherencia de mensaje (la comprobación de mayor impacto en campañas) |
| Sesiones y conversiones de los últimos 14–30 días (GA4 / Netlify Forms / Sheets / Stripe, sin las entradas `PRUEBA`) | Si el problema es real estadísticamente o ruido por muestra pequeña |
| Abandono por paso del embudo (`clic en WhatsApp → consulta recibida → cita/venta`) | Qué paso fuga de verdad |
| Reparto por dispositivo | Si hay que auditar primero el móvil (normalmente sí: el tráfico social y local es sobre todo móvil) |

Si solo tienes la URL o `web/dist/`, dilo en el resultado y marca como estimación cada afirmación cuantitativa.

### 2. Haz las comprobaciones

Trabaja en este orden (de mayor a menor impacto típico en conversión):

**A. Coherencia de mensaje (anuncio / publicación / enlace → página)**
- ¿El titular (`portada.titular` o `pagina.titulo`) repite la promesa del anuncio o la publicación con las palabras del visitante?
- ¿El enlace lleva a una landing de campaña enfocada (`/[slug]` con `tipo: 'landing'` y `mostrarEnMenu: false`) o vuelca el tráfico frío en una portada genérica?
- ¿La oferta principal se ve sin hacer scroll en una pantalla móvil de `390×844`?

**B. Primera pantalla, en móvil**
- Una promesa clara y una acción principal (`portada.textoBoton` o `pagina.textoBotonContacto` → `#contacto`, WhatsApp o reserva). Cuenta las acciones que compiten (por ejemplo, enlaces del menú en una landing de campaña, o boletín + WhatsApp + contacto + Stripe peleando por la atención).
- ¿El botón se alcanza en la primera pantalla o lo empuja hacia abajo una imagen alta o demasiado texto?
- Carga y medios: evita imágenes pesadas sin optimizar o `<iframe>` pesados de terceros en la primera pantalla (`bloqueHtml`); recuerda que `portada.imagen` / `pagina.imagen` debe ser JPG/PNG/WebP (nunca restos de ejemplo como `/img-portada.svg`).

**C. Claridad de la oferta**
- ¿Un desconocido puede responder en 5 segundos qué es, para quién es, cuánto cuesta (o cómo funciona el precio) y qué pasa al hacer clic?
- ¿Se muestra el precio o un rango, o se fija una expectativa clara (`servicio.precio`, `producto.precio`/`precioTexto`, `reservas.precioPorHora`)?
- Reducción del riesgo y expectativas claras (valoración inicial gratuita, presupuesto por escrito antes de empezar, condiciones de entrega y devolución de Stripe en `legal.tipoVenta` / `plazoEntrega` / `devoluciones`).

**D. Fricción en el formulario, la reserva, WhatsApp o el pago**
- Comprueba qué mecanismo de captación está activo en el kit:
  - **Formulario de contacto (`contacto` / `pagina.mostrarContacto`):** Netlify Forms envía a `/gracias`. Mira si `contacto.texto` explica el plazo de respuesta y los siguientes pasos.
  - **WhatsApp (`consultaWhatsapp`):** abre WhatsApp con el mensaje rellenado y lo registra en Google Sheets. Mira si `negocio.whatsapp` es válido y si el `consentimiento` es claro.
  - **Reservas con calendario (`reservas`):** comprueba huecos en tiempo real mediante Apps Script. Mira si `duraciones`, `horaInicio`/`horaFin`, `antelacionHoras` y `precioPorHora` crean callejones sin salida innecesarios.
  - **Pago con Stripe (`catalogoAjustes.tienda` + `producto.enlacePago`):** enlace `https://buy.stripe.com...` de un solo producto (sin carrito). Comprueba que `disponible` sea `true`, que el precio coincida con `producto.precioTexto` y que los productos digitales expliquen en Stripe la entrega inmediata y las condiciones de desistimiento.
  - **Boletín (`newsletter`):** formulario de Brevo (`suscribir.mjs`). No dejes que un formulario de boletín mal alineado le robe el foco a la acción principal en una landing de ventas o de captación.

**E. Confianza en el punto de acción**
- ¿Hay señales reales y verificables, sin inventar afirmaciones? En el kit, revisa **1. Mi negocio y portada → Reseñas y perfiles verificados (`resenas`)**: sellos reales de plataformas con su enlace (`Google Maps`, `ProvenExpert`, `Trustpilot`, `LinkedIn`, directorios del sector) y citas atribuibles con `autor`, `detalleAutor`, `fuente` y `urlFuente`. El relleno anónimo resta confianza.
- Comprueba que los `Datos legales` (`legal`: `titular`, `nif`, `domicilio`, `plazoConservacion`) estén completos antes de recoger contactos o pagos reales.

**F. El camino después del botón**
- ¿`/gracias` (o `/newsletter-gracias`, o la redirección o el mensaje posterior al pago de Stripe) fija expectativas claras (cuándo responderás, qué llega después, contacto de soporte) en lugar de dejar al usuario adivinando?
- Nota para quien no programa: `/gracias`, en `web/src/pages/gracias.astro`, es hoy genérica («Gracias, hemos recibido tu consulta»); personalizarla con un siguiente paso concreto, un enlace al calendario o una oferta secundaria exige editar Astro (`web/src/pages/gracias.astro`) o usar una URL de redirección posterior al pago de Stripe.

**G. Medición (compruébalo aunque no sea una fuga directa)**
- ¿Están configurados `ga4`, `gtm` o `metaPixel` en `4. Contacto, buscadores y legal → Google, IA y buscadores` (`buscadores`) y respetan `Consentimiento.astro` (bloqueados hasta aceptar)?
- En campañas de Meta: `/gracias` dispara `Lead` mediante `Consentimiento.astro` (`__metaTrack('Lead')`) con deduplicación por `event_id` hacia `web/netlify/functions/meta-capi.mjs` cuando `META_CAPI_TOKEN` está definido en las variables de entorno de Netlify (las cookies `_fbp`/`_fbc` del navegador solo se leen tras el consentimiento).
- Límite del kit: los enlaces de pago externos de Stripe (`buy.stripe.com`) no pasan automáticamente `fbclid`/`gclid` del navegador a los pedidos de Stripe, salvo que configures en Stripe una redirección posterior al pago hacia una URL de agradecimiento propia en tu dominio.

### 3. Ordena y presenta el informe

Responde en el idioma del usuario (español si la conversación es en español) con esta estructura:

```markdown
## Veredicto
<un párrafo: ¿es la landing el cuello de botella, está el problema antes (oferta/tráfico/datos de ejemplo todavía) o aún no hay tráfico suficiente?>

## Arreglar ahora (ordenado por impacto esperado, máximo 7 elementos)
1. <elemento> - <modo de fallo> → <cambio concreto> | Dónde se cambia: Sanity Studio (`ruta exacta`) / Código Astro (`web/src/...`) / Externo (Netlify/Stripe) | esfuerzo: S/M/L | confianza: alta/media/baja

## Probar, no adivinar
<cambios que merece la pena probar con `disenar-experimento`, con la métrica para juzgarlos>

## No es un problema
<lo que revisaste y ya está bien>

## No se pudo comprobar
<datos que faltaban y qué limita eso>
```

Reglas del informe:
- Nunca afirmes un porcentaje de mejora para un arreglo concreto. Ordena de forma relativa e indica la dirección esperada.
- Si hay menos de ~1.000 sesiones o menos de ~30 conversiones (sin contar las entradas de prueba `PRUEBA`), indica que la muestra es demasiado pequeña para separar señal de ruido y prioriza por la fricción evidente.
- Limita la lista «Arreglar ahora» a 7 elementos.

## Aplicar los arreglos en `kit-negocio-web`

**No** recomiendes plataformas externas ni constructores de embudos autoalojados (como Autonnel) cuando el arreglo corresponde al kit Astro + Sanity + Netlify que ya tiene el alumno. Separa la ejecución con claridad:

### 1. Cambios que se editan en Sanity Studio (sin programar)
- **Doble modo:**
  - **Con Sanity MCP activo (`npm run mcp`):** lee antes los documentos actuales (`portada`, `pagina`, `resenas`, `contacto`, `reservas`, `consultaWhatsapp`, `producto`, `enlaces`, `buscadores`, `legal`), propón los textos y campos exactos, **pide confirmación explícita antes de escribir** y guarda **solo como borradores (`drafts.*`)**. Respeta todos los *singletons* (nunca los dupliques ni los borres) y **nunca publiques ni borres** sin autorización explícita.
  - **Sin MCP / manual:** da el texto listo para pegar y la ruta exacta en Sanity Studio (`grupo → apartado → pestaña → campo`) y recuerda al alumno que pulse **Publish**.
- Ejemplos que se resuelven en Sanity Studio: reescribir titular, subtítulo o botón de la `portada` o de una `pagina` (`/[slug]`), crear una `Landing de campaña` propia (`mostrarEnMenu: false`), quitar bloques que compiten, actualizar `contacto.texto`, activar `resenas` verificadas, ajustar duraciones u horarios de `reservas` o rellenar los identificadores de `buscadores`.

### 2. Cambios que requieren código (`web/src/` o `studio/schemas/index.ts`)
Sigue `AGENTS.md`:
- Cambios de disposición u orden en secciones fijas (`web/src/pages/index.astro`, `[slug].astro`, `gracias.astro`, `styles/`) → edita en `web/src/`, comprueba con `npm run build` y publica con `git commit` + `git push`.
- Campos editables nuevos (por ejemplo, un mensaje de agradecimiento propio por landing o campos nuevos de formulario) → actualiza en este orden: `studio/schemas/index.ts` → `web/src/data/negocio.json` → `web/src/lib/contenido.ts` → componente `.astro`, y ejecuta `npm run build` y `npm run publicar-panel`.

### 3. Configuración externa (fuera de Sanity y de Git)
- Variables de entorno de Netlify (`META_CAPI_TOKEN`, `BREVO_API_KEY`, `APPS_SCRIPT_URL`, `RESERVAS_SCRIPT_URL`), redirección posterior al pago y condiciones del enlace de pago de Stripe, o actualizaciones de los `.gs` de Google Apps Script.
