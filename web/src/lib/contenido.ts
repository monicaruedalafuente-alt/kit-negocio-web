// Única puerta de entrada al contenido de la web.
// Si hay un proyecto de Sanity configurado (SANITY_PROJECT_ID), lee de ahí al compilar;
// si no, usa el archivo local src/data/negocio.json (datos de ejemplo).
import { createClient } from '@sanity/client';
import datos from '../data/negocio.json';
import { optimizada } from './imagenes';
import { aHtml, parrafosAHtml } from './texto';

export { optimizada };

export type FotoGaleria = { url: string; alt: string; pie: string };

// El texto de cada entrada se guarda ya convertido a HTML (cuerpoHtml)
export type Entrada = {
  slug: string; titulo: string; fecha: string; categoria: string; resumen: string; respuestaDirecta: string;
  imagen: string; alt: string; galeria: FotoGaleria[];
  autor: string; autorRol: string; actualizada: string; etiquetas: string[]; faqs: { pregunta: string; respuesta: string }[];
  comentarios: 'heredar' | 'activados' | 'desactivados';
  seoTitulo: string; seoDescripcion: string; noindex: boolean; cuerpoHtml: string;
};
export type Categoria = { slug: string; nombre: string; descripcion: string; orden: number; imagen: string; alt: string };
export type Producto = {
  slug: string; nombre: string; categoria: string; resumen: string; imagen: string; alt: string;
  precio: number | null; precioTexto: string; enlacePago: string; disponible: boolean; destacado: boolean; orden: number; creado: string;
  descripcionHtml: string;
};
export type Seccion = { orden: number; lugar: string; titulo: string; html: string };
export type Pagina = {
  slug: string; titulo: string; tipo: 'pagina' | 'landing'; subtitulo: string; imagen: string; alt: string;
  mostrar: boolean; mostrarEnMenu: boolean; orden: number; textoMenu: string;
  mostrarContacto: boolean; textoBotonContacto: string; mostrarNewsletter: boolean;
  seoTitulo: string; seoDescripcion: string; noindex: boolean;
  faqs: { pregunta: string; respuesta: string }[]; cuerpoHtml: string;
};
export type BotonEnlace = { etiqueta: string; url: string; destacado: boolean };
export type EnlacesConfig = {
  mostrar: boolean; titulo: string; bio: string; imagen: string; alt: string;
  botones: BotonEnlace[]; mostrarWhatsapp: boolean; mostrarUltimasEntradas: boolean; mostrarRedes: boolean; noindex: boolean;
};
export type PerfilResenas = { plataforma: string; nombrePersonalizado: string; url: string; nota: string; total: string };
export type ResenaItem = {
  autor: string; detalleAutor: string; estrellas: number; texto: string;
  fecha: string; fuente: string; fuentePersonalizada: string; urlFuente: string;
};
export type ResenasConfig = {
  mostrar: boolean; titulo: string; texto: string; urlDejarResena: string; textoBotonResena: string;
  perfiles: PerfilResenas[]; lista: ResenaItem[];
};
// Robledo Online: secciones de la portada
export type TextosSeccion = { titulo: string; texto: string; nota: string; textoBoton: string };
export type ClaveSeccion = 'documentales' | 'descubre' | 'directorio' | 'agenda' | 'colabora';
// Página propia de una sección (/audiovisuales y /descubre), editable en el panel
export type ClavePagina = 'documentales' | 'descubre';
export type PaginaSeccion = {
  mostrar: boolean; titulo: string; subtitulo: string; intro: string; seoDescripcion: string;
  vacioTitulo: string; vacioTexto: string; llamadaTitulo: string; llamadaTexto: string; llamadaBoton: string;
};
export type Documental = { titulo: string; resumen: string; duracion: string; fecha: string; imagen: string; alt: string; urlVideo: string; destacado: boolean };
export type TarjetaDescubre = { orden: number; titulo: string; descripcion: string; icono: string; imagen: string; alt: string; enlace: string };
export type FichaDirectorio = { nombre: string; tipo: string; descripcion: string; conLocal: boolean; telefono: string; web: string; instagram: string; imagen: string; alt: string };
export type Evento = { titulo: string; fecha: string; fin: string; categoria: string; lugar: string; organiza: string; descripcion: string; enlace: string };

export type Contenido = Omit<typeof datos, 'blog' | 'catalogo' | 'paginas' | 'enlaces' | 'resenas' | 'textos' | 'paginasSeccion' | 'documentales' | 'descubre' | 'directorio' | 'agenda'> & {
  textos: Record<ClaveSeccion, TextosSeccion>;
  paginasSeccion: Record<ClavePagina, PaginaSeccion>;
  documentales: Documental[];
  descubre: TarjetaDescubre[];
  directorio: FichaDirectorio[];
  agenda: Evento[];
  blog: Omit<typeof datos.blog, 'entradas'> & { entradas: Entrada[] };
  catalogo: { mostrar: boolean; titulo: string; introduccion: string; textoBoton: string; tienda: boolean; textoBotonPago: string; categorias: Categoria[]; productos: Producto[] };
  secciones: Seccion[];
  paginas: Pagina[];
  enlaces: EnlacesConfig;
  resenas: ResenasConfig;
};

const RUTAS_RESERVADAS = new Set(['blog', 'catalogo', 'condiciones', 'aviso-legal', 'privacidad', 'gracias', 'newsletter-gracias', 'newsletter-error', 'enlaces', 'directorio', 'comer-y-dormir', 'agenda', 'documentales', 'audiovisuales', 'descubre', '404']);

export const temas: Record<string, { principal: string; oscuro: string; suave: string }> = {
  verde: { principal: '#2f842b', oscuro: '#1b3a1a', suave: '#f0f7ec' },
  azul: { principal: '#1f6fb2', oscuro: '#12304d', suave: '#eaf3fb' },
  terracota: { principal: '#b5532f', oscuro: '#4a2214', suave: '#fbf0ea' },
  robledo: { principal: '#344B3C', oscuro: '#20231F', suave: '#EAE3D5' },
};

export const estilos = ['clasico', 'moderno', 'editorial'];

const projectId = import.meta.env.SANITY_PROJECT_ID;
const dataset = import.meta.env.SANITY_DATASET ?? 'production';

const consulta = `{
  "negocio": *[_id == "negocio"][0]{nombre, descripcion, tipoNegocio, telefono, email, whatsapp, zona, horario, tema, estilo, instagram, youtube, tiktok, facebook, otraRedNombre, otraRed},
  "portada": *[_id == "portada"][0]{antetitulo, titular, presentacion, textoBoton, horarioMensajes, "imagen": imagen.asset->url, "alt": imagen.alt},
  "servicios": *[_type == "servicio"] | order(orden asc){orden, nombre, descripcion, precio},
  "sobre": *[_id == "sobre"][0]{mostrar, titulo, texto, puntos, "imagen": imagen.asset->url, "alt": imagen.alt},
  "resenas": *[_id == "resenas"][0]{
    mostrar, titulo, texto, urlDejarResena, textoBotonResena,
    perfiles[]{plataforma, nombrePersonalizado, url, nota, total},
    lista[]{autor, detalleAutor, estrellas, texto, fecha, fuente, fuentePersonalizada, urlFuente}
  },
  "preguntas": *[_type == "pregunta"] | order(orden asc){pregunta, respuesta},
  "contacto": *[_id == "contacto"][0]{texto, mostrarFormulario},
  "newsletter": *[_id == "newsletter"][0]{mostrar, titulo, texto, textoBoton, consentimiento},
  "consultaWhatsapp": *[_id == "consultaWhatsapp"][0]{mostrar, titulo, texto, textoBoton, consentimiento},
  "reservas": *[_id == "reservas"][0]{mostrar, titulo, texto, textoBoton, consentimiento, duraciones, precioPorHora, horaInicio, horaFin, dias, antelacionHoras, diasMaximos},
  "buscadores": *[_id == "buscadores"][0]{titulo, descripcion, publicarLlmsTxt, searchConsole, ga4, gtm, metaPixel, "imagenCompartir": imagenCompartir.asset->url},
  "legal": *[_id == "legal"][0]{titular, nif, domicilio, plazoConservacion, tipoVenta, plazoEntrega, devoluciones},
  "catalogoAjustes": *[_id == "catalogoAjustes"][0]{mostrar, titulo, introduccion, textoBoton, tienda, textoBotonPago},
  "categorias": *[_type == "categoria" && defined(slug.current)] | order(orden asc){
    "slug": slug.current, nombre, descripcion, orden, "imagen": imagen.asset->url, "alt": imagen.alt
  },
  "productos": *[_type == "producto" && defined(slug.current) && defined(categoria->slug.current)] | order(orden asc){
    "slug": slug.current, nombre, "categoria": categoria->slug.current, resumen, "imagen": imagen.asset->url, "alt": imagen.alt,
    precio, precioTexto, enlacePago, disponible, destacado, orden, "creado": _createdAt,
    descripcion[]{..., _type == "bloqueImagen" => {"url": imagen.asset->url}, _type == "bloqueGaleria" => {..., imagenes[]{..., "url": asset->url}}}
  },
  "blogAjustes": *[_id == "blogAjustes"][0]{mostrar, titulo, introduccion, comentarios, cusdisId},
  "entradas": *[_type == "entrada" && defined(slug.current)] | order(fecha desc){
    "slug": slug.current, titulo, fecha, categoria, resumen, respuestaDirecta, "imagen": imagen.asset->url, "alt": imagen.alt,
    galeria[]{alt, pie, "url": asset->url},
    autor, autorRol, actualizada, etiquetas, faqs[]{pregunta, respuesta}, comentarios, seoTitulo, seoDescripcion, noindex,
    cuerpo[]{..., _type == "bloqueImagen" => {"url": imagen.asset->url}, _type == "bloqueGaleria" => {..., imagenes[]{..., "url": asset->url}}}
  },
  "secciones": *[_type == "seccion" && mostrar != false] | order(orden asc){
    orden, lugar, titulo,
    contenido[]{..., _type == "bloqueImagen" => {"url": imagen.asset->url}, _type == "bloqueGaleria" => {..., imagenes[]{..., "url": asset->url}}}
  },
  "paginas": *[_type == "pagina" && mostrar != false && defined(slug.current)] | order(orden asc, _createdAt desc){
    "slug": slug.current, titulo, tipo, subtitulo, "imagen": imagen.asset->url, "alt": imagen.alt,
    mostrar, mostrarEnMenu, orden, textoMenu, mostrarContacto, textoBotonContacto, mostrarNewsletter,
    seoTitulo, seoDescripcion, noindex, faqs[]{pregunta, respuesta},
    cuerpo[]{..., _type == "bloqueImagen" => {"url": imagen.asset->url}, _type == "bloqueGaleria" => {..., imagenes[]{..., "url": asset->url}}}
  },
  "enlaces": *[_id == "enlaces"][0]{
    mostrar, titulo, bio, "imagen": imagen.asset->url, "alt": imagen.alt,
    botones[]{etiqueta, url, destacado},
    mostrarWhatsapp, mostrarUltimasEntradas, mostrarRedes, noindex
  },
  "textos": *[_type == "textosSeccion" && _id in ["textos-documentales", "textos-descubre", "textos-directorio", "textos-agenda", "textos-colabora"]]{_id, titulo, texto, nota, textoBoton},
  "paginasSeccion": *[_type == "paginaSeccion" && _id in ["pagina-seccion-documentales", "pagina-seccion-descubre"]]{_id, mostrar, titulo, subtitulo, intro, seoDescripcion, vacioTitulo, vacioTexto, llamadaTitulo, llamadaTexto, llamadaBoton},
  "documentales": *[_type == "documental" && defined(titulo)] | order(fecha desc){titulo, resumen, duracion, fecha, "imagen": imagen.asset->url, "alt": imagen.alt, urlVideo, destacado},
  "descubre": *[_type == "tarjetaDescubre" && defined(titulo)] | order(orden asc){orden, titulo, descripcion, icono, "imagen": imagen.asset->url, "alt": imagen.alt, enlace},
  "directorio": *[_type == "fichaDirectorio" && autorizado == true && defined(nombre)] | order(nombre asc){nombre, tipo, descripcion, conLocal, telefono, web, instagram, "imagen": imagen.asset->url, "alt": imagen.alt},
  "agenda": *[_type == "evento" && defined(titulo) && defined(fecha)] | order(fecha asc){titulo, fecha, fin, todoElDia, categoria, lugar, organiza, descripcion, enlace}
}`;

// Robledo Online: rellena lo que falte en cada sección para que la web nunca se rompa
const s = (v: unknown) => (typeof v === 'string' ? v : '');
const enlaceValido = (u: unknown) => (typeof u === 'string' && /^(\/|https:\/\/)/.test(u.trim()) ? u.trim() : '');

function normalizarTextos(lista: any[]): Record<ClaveSeccion, TextosSeccion> {
  const base = datos.textos as Record<ClaveSeccion, TextosSeccion>;
  const salida = { ...base };
  for (const t of lista ?? []) {
    const clave = String(t?._id ?? '').replace(/^drafts\./, '').replace(/^textos-/, '') as ClaveSeccion;
    if (!(clave in base)) continue;
    // Un campo vacío en el panel significa «no mostrar»; solo se usa el de ejemplo si el campo no existe
    salida[clave] = {
      titulo: t.titulo ?? base[clave].titulo,
      texto: t.texto ?? '',
      nota: t.nota ?? '',
      textoBoton: t.textoBoton ?? '',
    };
  }
  return salida;
}

// Igual que los textos: si falta la ficha en el panel se usan los de negocio.json; un campo vacío significa «no mostrar»
function normalizarPaginas(lista: any[]): Record<ClavePagina, PaginaSeccion> {
  const base = datos.paginasSeccion as Record<ClavePagina, PaginaSeccion>;
  const salida = { documentales: { ...base.documentales }, descubre: { ...base.descubre } };
  for (const p of lista ?? []) {
    const clave = String(p?._id ?? '').replace(/^drafts\./, '').replace(/^pagina-seccion-/, '') as ClavePagina;
    if (!(clave in base)) continue;
    const b = base[clave];
    salida[clave] = {
      mostrar: p.mostrar !== false,
      titulo: s(p.titulo) || b.titulo,
      subtitulo: s(p.subtitulo), intro: s(p.intro), seoDescripcion: s(p.seoDescripcion) || b.seoDescripcion,
      vacioTitulo: s(p.vacioTitulo), vacioTexto: s(p.vacioTexto),
      llamadaTitulo: s(p.llamadaTitulo), llamadaTexto: s(p.llamadaTexto), llamadaBoton: s(p.llamadaBoton) || b.llamadaBoton,
    };
  }
  return salida;
}

const normalizarDocumental = (x: any): Documental => ({
  titulo: s(x.titulo), resumen: s(x.resumen), duracion: s(x.duracion), fecha: s(x.fecha),
  imagen: optimizada(x.imagen, 'w=600&auto=format'), alt: s(x.alt),
  urlVideo: /^https:\/\//.test(s(x.urlVideo)) ? x.urlVideo : '', destacado: x.destacado === true,
});
const normalizarTarjeta = (x: any): TarjetaDescubre => ({
  orden: typeof x.orden === 'number' ? x.orden : 1, titulo: s(x.titulo), descripcion: s(x.descripcion),
  icono: s(x.icono) || 'patrimonio', imagen: optimizada(x.imagen, 'w=700&auto=format'), alt: s(x.alt), enlace: enlaceValido(x.enlace),
});
const normalizarFicha = (x: any): FichaDirectorio => ({
  nombre: s(x.nombre), tipo: s(x.tipo), descripcion: s(x.descripcion), conLocal: x.conLocal === true,
  telefono: s(x.telefono), web: enlaceValido(x.web), instagram: enlaceValido(x.instagram),
  imagen: optimizada(x.imagen, 'w=400&h=400&fit=crop&auto=format'), alt: s(x.alt),
});
// «Todo el día»: la fecha (y el fin) pasan a AAAA-MM-DD, sin hora; así la web no enseña hora y el calendario guarda el día entero.
const normalizarEvento = (x: any): Evento => {
  const fecha = x.todoElDia && s(x.fecha) ? diaMadrid(s(x.fecha)) : s(x.fecha);
  const fin = x.todoElDia && s(x.fin) ? diaMadrid(s(x.fin)) : s(x.fin);
  return normalizarEventoBase({ ...x, fecha, fin });
};
const normalizarEventoBase = (x: any): Evento => ({
  titulo: s(x.titulo), fecha: s(x.fecha), fin: s(x.fin) > s(x.fecha) ? s(x.fin) : '',
  categoria: CATEGORIAS_EVENTO.some((k) => k.valor === x.categoria) ? x.categoria : 'otros', lugar: s(x.lugar), organiza: s(x.organiza), descripcion: s(x.descripcion), enlace: enlaceValido(x.enlace),
});

// Documental destacado de la portada: el más reciente marcado como destacado (con vídeo)
export function documentalDestacado(c: Contenido): Documental | undefined {
  return [...c.documentales].sort((a, b) => b.fecha.localeCompare(a.fecha)).find((d) => d.destacado && d.urlVideo);
}

// Eventos desde hoy (la web se recompila al publicar en Netlify)
export function proximosEventos(c: Contenido, cuantos = 3): Evento[] {
  const hoy = new Date().toISOString().slice(0, 10);
  return [...c.agenda].filter((e) => e.fecha.slice(0, 10) >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, cuantos);
}

// WhatsApp para enlaces wa.me: solo cifras y con prefijo de país.
// Acepta «650 35 04 05», «+34 650-350-405» o «0034650350405»; a un número español de 9 cifras le pone el 34.
export function numeroWhatsapp(n: unknown): string {
  let d = String(n ?? '').replace(/\D/g, '').replace(/^00/, '');
  if (/^[6789]\d{8}$/.test(d)) d = `34${d}`;
  return d.length >= 10 ? d : '';
}

// Mensajes de WhatsApp ya escritos para cada botón. «ficha» pide lo mismo que el experimento E1 (MEMORIA.md).
export const MENSAJES_WHATSAPP = {
  colabora: 'Hola, quiero colaborar con Robledo Online',
  servicios: 'Hola, quiero información sobre los servicios de Robledo Online.\n\n· Nombre:\n· A qué me dedico:\n· Qué me interesa:',
  ficha: 'Hola, quiero aparecer en el directorio de Robledo Online.\n\n· Nombre:\n· A qué me dedico:\n· Cómo contactarme (teléfono, web o Instagram):\n· ¿Tengo local? (sí / no, y dónde):\n\nTe mando también de 1 a 3 fotos.',
  evento: 'Hola, quiero enviar un evento para la agenda de Robledo Online.\n\n· Qué es:\n· Día y hora:\n· Lugar:\n· Quién lo organiza:\n· Enlace o cartel (si lo hay):',
  contacto: 'Hola, te escribo desde la web de Robledo Online:',
  historia: 'Hola, conozco una historia, un lugar o una persona de Robledo que podría salir en Robledo Online:',
} as const;

// Enlace wa.me con el mensaje ya escrito; si no hay WhatsApp en el panel, baja al formulario de contacto.
export function enlaceWhatsapp(c: Contenido, mensaje: keyof typeof MENSAJES_WHATSAPP): { url: string; externo: boolean } {
  return c.negocio.whatsapp
    ? { url: `https://wa.me/${c.negocio.whatsapp}?text=${encodeURIComponent(MENSAJES_WHATSAPP[mensaje])}`, externo: true }
    : { url: '/#contacto', externo: false };
}

// Páginas de «Descubre Robledo»: /descubre/<título de la tarjeta>. Si la tarjeta tiene su propio enlace en el panel, manda ese.
// En cada página salen las entradas del blog cuya categoría se llama igual que la tarjeta (p. ej. «Historia y patrimonio»).
export const slugDescubre = (t: TarjetaDescubre) => slugEtiqueta(t.titulo);
export const urlDescubre = (t: TarjetaDescubre) => t.enlace || `/descubre/${slugDescubre(t)}`;

// Lo que aún no tiene contenido no se enseña en menús ni en la portada (decisión de Mónica, 09/12/2026).
// Las páginas siguen existiendo, para no romper enlaces; solo dejan de anunciarse.
export const hayDocumentales = (c: Contenido) => c.documentales.length > 0;
export const hayComerYDormir = (c: Contenido) => c.directorio.some((x) => x.tipo === 'hosteleria' || x.tipo === 'alojamiento');
export const tieneContenidoDescubre = (c: Contenido, t: TarjetaDescubre) =>
  Boolean(t.enlace) || (c.blog.mostrar && c.blog.entradas.some((e) => slugEtiqueta(e.categoria) === slugDescubre(t)));
export function descubreConContenido(c: Contenido): TarjetaDescubre[] {
  return [...c.descubre].sort((a, b) => a.orden - b.orden).filter((t) => tieneContenidoDescubre(c, t));
}
// Páginas propias (/audiovisuales y /descubre): salen en el menú si tienen contenido o si en el panel
// está marcado «Mostrar en el menú aunque aún no tenga contenido» (pedido por Mónica el 10/12/2026).
export const mostrarDocumentales = (c: Contenido) => hayDocumentales(c) || c.paginasSeccion.documentales.mostrar;
export const mostrarDescubre = (c: Contenido) => descubreConContenido(c).length > 0 || c.paginasSeccion.descubre.mostrar;
// Tarjetas que se anuncian: todas si la página se muestra aunque esté vacía; si no, solo las que tienen contenido
export const tarjetasDescubreVisibles = (c: Contenido) =>
  c.paginasSeccion.descubre.mostrar ? [...c.descubre].sort((a, b) => a.orden - b.orden) : descubreConContenido(c);

// Tipos de evento de la agenda (mismo orden y valores que en studio/schemas/index.ts)
export const CATEGORIAS_EVENTO = [
  { valor: 'cultura', nombre: 'Cultura' },
  { valor: 'naturaleza', nombre: 'Naturaleza' },
  { valor: 'fiestas', nombre: 'Fiestas' },
  { valor: 'otros', nombre: 'Otros' },
] as const;

// ---------- Agenda: fechas en hora de Madrid, identificador estable y «Añadir a mi calendario» ----------
const ZONA = 'Europe/Madrid';
const soloDia = (f: string) => /^\d{4}-\d{2}-\d{2}$/.test(f);

// Día del evento en hora de Madrid (AAAA-MM-DD). Las fechas de Sanity llegan en UTC.
export function diaMadrid(f: string): string {
  if (soloDia(f)) return f;
  const d = new Date(f);
  return Number.isNaN(d.getTime()) ? f.slice(0, 10) : d.toLocaleDateString('sv-SE', { timeZone: ZONA });
}
export function horaMadrid(f: string): string {
  if (soloDia(f) || !f) return '';
  const d = new Date(f);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('es-ES', { timeZone: ZONA, hour: '2-digit', minute: '2-digit' });
}

// Identificador para enlaces (#ev-…) y para el archivo .ics: fecha, hora y título.
export function idEvento(e: Evento): string {
  const slug = e.titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  return `${diaMadrid(e.fecha)}-${horaMadrid(e.fecha).replace(':', '')}-${slug || 'evento'}`.replace(/--+/g, '-');
}

// Eventos sin terminar a fecha de hoy (cuentan los que acaban hoy o más tarde)
export function eventosVigentes(c: Contenido): Evento[] {
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: ZONA });
  return [...c.agenda].filter((e) => diaMadrid(e.fin || e.fecha) >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

// Formato de fecha para calendarios: 20261212T170000Z (UTC) o 20261212 (día entero)
const utc = (f: string) => new Date(f).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const diaSinGuiones = (f: string) => f.replace(/-/g, '');
const diaSiguiente = (f: string) => { const d = new Date(`${f}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
function rangoCalendario(e: Evento): [string, string] {
  if (soloDia(e.fecha)) return [diaSinGuiones(e.fecha), diaSinGuiones(diaSiguiente(e.fin && soloDia(e.fin) ? e.fin : e.fecha))];
  // Sin hora de fin, 1 hora por defecto (como hace Google Calendar), para que no salga un evento de 0 minutos
  const fin = e.fin || new Date(new Date(e.fecha).getTime() + 60 * 60 * 1000).toISOString();
  return [utc(e.fecha), utc(fin)];
}
const textoDetalles = (e: Evento) => [e.descripcion, e.organiza && `Organiza: ${e.organiza}`, e.enlace].filter(Boolean).join('\n\n');

// Teléfono español fácil de leer: «+34650350405» → «+34 650 35 04 05». Si no es un número español de 9 cifras, se deja como está.
export function telefonoLegible(tel: string): string {
  const m = tel.replace(/[^\d+]/g, '').match(/^(\+34|0034)?(\d{3})(\d{2})(\d{2})(\d{2})$/);
  return m ? `${m[1] ? '+34 ' : ''}${m[2]} ${m[3]} ${m[4]} ${m[5]}` : tel;
}

// Enlace para guardar el evento en Google Calendar (sin cuenta ni cookies en nuestra web)
export function enlaceGoogleCalendar(e: Evento): string {
  const [ini, fin] = rangoCalendario(e);
  const p = new URLSearchParams({ action: 'TEMPLATE', text: e.titulo, dates: `${ini}/${fin}`, ctz: ZONA });
  const detalles = textoDetalles(e);
  if (detalles) p.set('details', detalles);
  if (e.lugar) p.set('location', e.lugar);
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

// Archivo .ics (iPhone, Outlook y cualquier calendario). Líneas CRLF y plegadas a 75 caracteres, como pide el estándar.
const escaparIcs = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const plegar = (linea: string) => {
  const trozos: string[] = [];
  let resto = linea;
  while (resto.length > 74) { trozos.push(resto.slice(0, 74)); resto = resto.slice(74); }
  trozos.push(resto);
  return trozos.join('\r\n ');
};
export function icsEvento(e: Evento, dominio: string): string {
  const [ini, fin] = rangoCalendario(e);
  const todoElDia = soloDia(e.fecha);
  const lineas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Robledo Online//Agenda//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${idEvento(e)}@${dominio}`,
    `DTSTAMP:${utc(new Date().toISOString())}`,
    todoElDia ? `DTSTART;VALUE=DATE:${ini}` : `DTSTART:${ini}`,
    todoElDia ? `DTEND;VALUE=DATE:${fin}` : `DTEND:${fin}`,
    `SUMMARY:${escaparIcs(e.titulo)}`,
    ...(e.lugar ? [`LOCATION:${escaparIcs(e.lugar)}`] : []),
    ...(textoDetalles(e) ? [`DESCRIPTION:${escaparIcs(textoDetalles(e))}`] : []),
    ...(e.enlace ? [`URL:${e.enlace}`] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lineas.map(plegar).join('\r\n') + '\r\n';
}

// Página /comer-y-dormir (para visitantes): qué tipos de ficha salen en cada bloque.
export const COMER_Y_DORMIR = [
  { clave: 'comer', titulo: 'Dónde comer', tipos: ['hosteleria'], vacio: 'Aún no hay bares ni restaurantes en el directorio' },
  { clave: 'dormir', titulo: 'Dónde dormir', tipos: ['alojamiento'], vacio: 'Aún no hay alojamientos en el directorio' },
] as const;

// Las 4 familias del directorio (portada y /directorio). «Comercios» reúne también hostelería, alojamientos y servicios.
// El tipo concreto de cada ficha (Hostelería, Profesional…) se sigue viendo en su etiqueta.
export const FAMILIAS_DIRECTORIO = [
  { clave: 'comercios', nombre: 'Comercios', pregunta: '¿Tienes un comercio en Robledo?', tipos: ['comercio', 'hosteleria', 'alojamiento', 'profesional'], descripcion: 'Tiendas, bares, restaurantes, alojamientos y servicios' },
  { clave: 'artesanos', nombre: 'Artesanos', pregunta: '¿Haces artesanía en Robledo?', tipos: ['artesano'], descripcion: 'Oficios y piezas hechas a mano' },
  { clave: 'artistas', nombre: 'Artistas', pregunta: '¿Eres artista de Robledo?', tipos: ['artista'], descripcion: 'Pintura, música, fotografía, escritura…' },
  { clave: 'asociaciones', nombre: 'Asociaciones', pregunta: '¿Formas parte de una asociación de Robledo?', tipos: ['asociacion'], descripcion: 'Culturales, vecinales, deportivas…' },
] as const;
export type FamiliaDirectorio = (typeof FAMILIAS_DIRECTORIO)[number];
export const familiaDeTipo = (tipo: string) => FAMILIAS_DIRECTORIO.find((f) => (f.tipos as readonly string[]).includes(tipo)) ?? FAMILIAS_DIRECTORIO[0];

export const nombresTipoDirectorio: Record<string, string> = {
  comercio: 'Comercio', hosteleria: 'Hostelería', alojamiento: 'Alojamiento', profesional: 'Profesional', artesano: 'Artesanía', artista: 'Arte', asociacion: 'Asociación',
};

// Rellena lo que falte en una entrada para que la web nunca se rompa
function normalizar(e: any, cuerpoHtml: string): Entrada {
  const modoComentarios = e.comentarios === 'activados' || e.comentarios === 'desactivados' ? e.comentarios : 'heredar';
  return {
    slug: e.slug, titulo: e.titulo, fecha: e.fecha,
    categoria: e.categoria ?? '', resumen: e.resumen ?? '', respuestaDirecta: e.respuestaDirecta ?? '',
    imagen: optimizada(e.imagen, 'w=800&auto=format'), alt: e.alt ?? '',
    galeria: (e.galeria ?? [])
      .map((g: any) => ({ url: optimizada(g?.url, 'w=800&auto=format'), alt: g?.alt ?? '', pie: g?.pie ?? '' }))
      .filter((g: FotoGaleria) => Boolean(g.url)),
    autor: e.autor ?? '', autorRol: e.autorRol ?? '', actualizada: e.actualizada ?? '',
    etiquetas: (e.etiquetas ?? []).filter(Boolean),
    faqs: (e.faqs ?? []).filter((f: any) => f?.pregunta && f?.respuesta),
    comentarios: modoComentarios,
    seoTitulo: e.seoTitulo ?? '', seoDescripcion: e.seoDescripcion ?? '',
    noindex: e.noindex === true,
    cuerpoHtml,
  };
}

// Rellena lo que falte en un producto para que la web nunca se rompa
function normalizarProducto(p: any, descripcionHtml: string): Producto {
  return {
    slug: p.slug, nombre: p.nombre, categoria: p.categoria, resumen: p.resumen ?? '',
    imagen: optimizada(p.imagen, 'w=800&auto=format'), alt: p.alt ?? '',
    precio: typeof p.precio === 'number' ? p.precio : null, precioTexto: p.precioTexto ?? '',
    enlacePago: /^https:\/\//.test(p.enlacePago ?? '') ? p.enlacePago : '',
    disponible: p.disponible !== false, destacado: p.destacado === true, orden: p.orden ?? 1, creado: p.creado ?? '',
    descripcionHtml,
  };
}

// Rellena lo que falte en una página o landing de campaña para que la web nunca se rompa
function normalizarPagina(p: any, cuerpoHtml: string): Pagina {
  const slug = String(p.slug ?? '').trim().toLowerCase();
  return {
    slug,
    titulo: p.titulo ?? '',
    tipo: p.tipo === 'landing' ? 'landing' : 'pagina',
    subtitulo: p.subtitulo ?? '',
    imagen: optimizada(p.imagen, 'w=1000&auto=format'),
    alt: p.alt ?? '',
    mostrar: p.mostrar !== false,
    mostrarEnMenu: p.mostrarEnMenu === true,
    orden: typeof p.orden === 'number' ? p.orden : 1,
    textoMenu: p.textoMenu ?? '',
    mostrarContacto: p.mostrarContacto !== false,
    textoBotonContacto: p.textoBotonContacto ?? '',
    mostrarNewsletter: p.mostrarNewsletter === true,
    seoTitulo: p.seoTitulo ?? '',
    seoDescripcion: p.seoDescripcion ?? '',
    noindex: p.noindex === true,
    faqs: (p.faqs ?? []).filter((f: any) => f?.pregunta && f?.respuesta),
    cuerpoHtml,
  };
}

export const urlEnlaceValida = (u: unknown): u is string =>
  typeof u === 'string' && /^(\/|https:\/\/)/.test(u.trim());

function normalizarEnlaces(e: any): EnlacesConfig {
  const base = datos.enlaces;
  const src = { ...base, ...(e ?? {}) };
  return {
    mostrar: src.mostrar === true,
    titulo: src.titulo ?? '',
    bio: src.bio ?? '',
    imagen: src.imagen ? optimizada(src.imagen, 'w=400&h=400&fit=crop&auto=format') : '',
    alt: src.alt ?? '',
    botones: (src.botones ?? [])
      .filter((b: any) => b?.etiqueta && urlEnlaceValida(b?.url))
      .map((b: any) => ({ etiqueta: String(b.etiqueta), url: String(b.url).trim(), destacado: b.destacado === true })),
    mostrarWhatsapp: src.mostrarWhatsapp !== false,
    mostrarUltimasEntradas: src.mostrarUltimasEntradas !== false,
    mostrarRedes: src.mostrarRedes !== false,
    noindex: src.noindex === true,
  };
}

function normalizarResenas(r: any): ResenasConfig {
  const base = datos.resenas;
  const src = { ...base, ...(r ?? {}) };
  const esHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\//.test(u.trim());
  return {
    mostrar: src.mostrar === true,
    titulo: src.titulo || base.titulo,
    texto: src.texto ?? '',
    urlDejarResena: esHttps(src.urlDejarResena) ? src.urlDejarResena.trim() : '',
    textoBotonResena: src.textoBotonResena || 'Dejar una reseña',
    perfiles: (src.perfiles ?? [])
      .filter((p: any) => p?.plataforma && esHttps(p?.url))
      .map((p: any) => ({
        plataforma: String(p.plataforma),
        nombrePersonalizado: String(p.nombrePersonalizado ?? ''),
        url: String(p.url).trim(),
        nota: String(p.nota ?? ''),
        total: String(p.total ?? ''),
      })),
    lista: (src.lista ?? [])
      .filter((x: any) => x?.autor && x?.texto)
      .map((x: any) => ({
        autor: String(x.autor),
        detalleAutor: String(x.detalleAutor ?? ''),
        estrellas: Math.min(5, Math.max(1, Math.round(Number(x.estrellas) || 5))),
        texto: String(x.texto),
        fecha: String(x.fecha ?? ''),
        fuente: String(x.fuente ?? 'Google Maps'),
        fuentePersonalizada: String(x.fuentePersonalizada ?? ''),
        urlFuente: esHttps(x.urlFuente) ? String(x.urlFuente).trim() : '',
      })),
  };
}

// «Terrazas y jardín» -> «terrazas-y-jardin»: dirección de la página de cada etiqueta
export function slugEtiqueta(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function desdeSanity(): Promise<Contenido> {
  const cliente = createClient({ projectId, dataset, apiVersion: '2025-01-01', useCdn: false });
  const r = await cliente.fetch(consulta);
  // Si falta un apartado en el panel, se usa el de ejemplo para que la web nunca se rompa
  return {
    ...datos,
    esEjemplo: false,
    negocio: { ...datos.negocio, ...r.negocio, whatsapp: numeroWhatsapp(r.negocio?.whatsapp) },
    portada: { ...datos.portada, ...r.portada, imagen: r.portada?.imagen ? optimizada(r.portada.imagen, 'w=1000&auto=format') : datos.portada.imagen, alt: r.portada?.alt ?? '' },
    servicios: r.servicios,
    sobre: { ...datos.sobre, ...r.sobre, puntos: r.sobre?.puntos ?? [], imagen: optimizada(r.sobre?.imagen, 'w=480&h=480&fit=crop&auto=format'), alt: r.sobre?.alt ?? '' },
    resenas: normalizarResenas(r.resenas),
    preguntas: r.preguntas,
    contacto: { ...datos.contacto, ...r.contacto },
    newsletter: { ...datos.newsletter, ...r.newsletter },
    consultaWhatsapp: { ...datos.consultaWhatsapp, ...r.consultaWhatsapp },
    reservas: { ...datos.reservas, ...Object.fromEntries(Object.entries(r.reservas ?? {}).filter(([, v]) => v !== null)) },
    buscadores: { ...datos.buscadores, ...r.buscadores, imagenCompartir: optimizada(r.buscadores?.imagenCompartir, 'w=1200&h=630&fit=crop&fm=jpg&q=80') },
    legal: { ...datos.legal, ...r.legal },
    catalogo: {
      ...datos.catalogo,
      ...r.catalogoAjustes,
      categorias: (r.categorias ?? []).map((k: any) => ({ ...k, descripcion: k.descripcion ?? '', orden: k.orden ?? 1, imagen: optimizada(k.imagen, 'w=800&auto=format'), alt: k.alt ?? '' })),
      productos: (r.productos ?? []).map(({ descripcion, ...p }: any) => normalizarProducto(p, aHtml(descripcion))),
    },
    blog: {
      ...datos.blog,
      ...r.blogAjustes,
      entradas: r.entradas.map(({ cuerpo, ...e }: any) => normalizar(e, aHtml(cuerpo))),
    },
    secciones: (r.secciones ?? []).map((x: any) => ({ orden: x.orden ?? 1, lugar: x.lugar ?? 'antes-contacto', titulo: x.titulo ?? '', html: aHtml(x.contenido) })),
    paginas: (r.paginas ?? []).map(({ cuerpo, ...p }: any) => normalizarPagina(p, aHtml(cuerpo))),
    enlaces: normalizarEnlaces(r.enlaces),
    textos: normalizarTextos(r.textos),
    paginasSeccion: normalizarPaginas(r.paginasSeccion),
    documentales: (r.documentales ?? []).map(normalizarDocumental),
    // Si aún no hay tarjetas en el panel, se usan las tres de ejemplo
    descubre: (r.descubre?.length ? r.descubre : datos.descubre).map(normalizarTarjeta),
    directorio: (r.directorio ?? []).map(normalizarFicha),
    agenda: (r.agenda ?? []).map(normalizarEvento),
  } as Contenido;
}

// Datos de ejemplo: los párrafos de negocio.json pasan a HTML y no hay secciones extra
function desdeArchivo(): Contenido {
  return {
    ...datos,
    resenas: normalizarResenas(datos.resenas),
    blog: { ...datos.blog, entradas: datos.blog.entradas.map(({ cuerpo, ...e }) => normalizar(e, parrafosAHtml(cuerpo))) },
    catalogo: { ...datos.catalogo, productos: datos.catalogo.productos.map(({ descripcion, ...p }) => normalizarProducto(p, parrafosAHtml(descripcion))) },
    secciones: [],
    paginas: (datos.paginas ?? []).map(({ cuerpo, ...p }) => normalizarPagina(p, parrafosAHtml(cuerpo))),
    enlaces: normalizarEnlaces(datos.enlaces),
    textos: normalizarTextos([]),
    paginasSeccion: normalizarPaginas([]),
    documentales: (datos.documentales as any[]).map(normalizarDocumental),
    descubre: datos.descubre.map(normalizarTarjeta),
    directorio: (datos.directorio as any[]).map(normalizarFicha),
    agenda: (datos.agenda as any[]).map(normalizarEvento),
  };
}

export async function getContenido(): Promise<Contenido> {
  return projectId ? desdeSanity() : desdeArchivo();
}

// Entradas del blog, de la más reciente a la más antigua.
export function entradasOrdenadas(c: Contenido) {
  return [...c.blog.entradas].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

// Categorías distintas usadas en el blog, con su slug y nombre original.
export function categoriasBlog(c: Contenido): { slug: string; nombre: string }[] {
  const mapa = new Map<string, string>();
  for (const e of entradasOrdenadas(c)) {
    const slug = slugEtiqueta(e.categoria);
    if (slug && !mapa.has(slug)) mapa.set(slug, e.categoria);
  }
  return [...mapa.entries()].map(([slug, nombre]) => ({ slug, nombre }));
}

// Decide si una entrada muestra comentarios según el ajuste de la entrada y el general del blog.
export function comentariosVisibles(c: Contenido, e: Entrada): boolean {
  return e.comentarios === 'activados' || (e.comentarios !== 'desactivados' && Boolean(c.blog.comentarios));
}

// El catálogo solo existe en la web si está activado y tiene al menos un producto con categoría.
export function catalogoVisible(c: Contenido) {
  return c.catalogo.mostrar && productosPublicos(c).length > 0;
}

// Productos cuya categoría existe, ordenados por categoría y por orden.
export function productosPublicos(c: Contenido) {
  const orden = new Map(c.catalogo.categorias.map((k, i) => [k.slug, i]));
  return c.catalogo.productos
    .filter((p) => orden.has(p.categoria))
    .sort((a, b) => orden.get(a.categoria)! - orden.get(b.categoria)! || a.orden - b.orden || b.creado.localeCompare(a.creado));
}

// Para la portada: los marcados como destacados o, si no hay ninguno, los 6 más recientes.
export function productosPortada(c: Contenido) {
  const todos = productosPublicos(c);
  const marcados = todos.filter((p) => p.destacado);
  const lista = marcados.length > 0 ? marcados : [...todos].sort((a, b) => b.creado.localeCompare(a.creado));
  return lista.slice(0, 8);
}

export function precioProducto(p: Producto): string {
  if (p.precioTexto) return p.precioTexto;
  return p.precio === null ? '' : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(p.precio);
}

// Hay venta online si la tienda está activada y algún producto público tiene enlace de pago
export const hayVenta = (c: Contenido) => catalogoVisible(c) && c.catalogo.tienda === true && productosPublicos(c).some((p) => p.enlacePago);

export const urlProducto = (p: Producto) => `/catalogo/${p.categoria}/${p.slug}`;
export const urlConsulta = (p: Producto) => `/?consulta=${encodeURIComponent(p.nombre)}#contacto`;

// Redes sociales rellenadas en el panel (solo enlaces https), listas para mostrar
export function redesSociales(n: Contenido['negocio']): { nombre: string; url: string }[] {
  const lista = [
    ['Instagram', n.instagram], ['YouTube', n.youtube], ['TikTok', n.tiktok],
    ['Facebook', n.facebook], [n.otraRedNombre || 'Otra red', n.otraRed],
  ] as const;
  return lista.flatMap(([nombre, url]) => (typeof url === 'string' && /^https:\/\//.test(url) ? [{ nombre, url }] : []));
}

// Subpáginas y landings publicadas con slug válido (sin colisión con rutas fijas del kit)
export function paginasPublicas(c: Contenido): Pagina[] {
  return c.paginas.filter((p) => p.mostrar && p.slug && !RUTAS_RESERVADAS.has(p.slug));
}

// Subpáginas que deben aparecer en la navegación principal
export function paginasMenu(c: Contenido): Pagina[] {
  return paginasPublicas(c)
    .filter((p) => p.mostrarEnMenu)
    .sort((a, b) => a.orden - b.orden || a.titulo.localeCompare(b.titulo, 'es'));
}
