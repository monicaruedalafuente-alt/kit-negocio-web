// Resumen estructurado en Markdown (/llms.txt) para asistentes de IA y motores de respuesta (AEO).
// Se genera automáticamente a partir del contenido del panel si está activado en «Google, IA y buscadores».
import type { APIRoute } from 'astro';
import {
  getContenido,
  entradasOrdenadas,
  catalogoVisible,
  productosPublicos,
  precioProducto,
  urlProducto,
  paginasPublicas,
  hayDocumentales,
  hayComerYDormir,
  descubreConContenido,
  urlDescubre,
  eventosVigentes,
  idEvento,
  diaMadrid,
  horaMadrid,
  telefonoLegible,
  FAMILIAS_DIRECTORIO,
  nombresTipoDirectorio,
} from '../lib/contenido';

export const GET: APIRoute = async ({ site }) => {
  const c = await getContenido();
  if (c.buscadores.publicarLlmsTxt === false) {
    return new Response('No disponible\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  const base = (site ?? new URL('https://ejemplo.netlify.app')).origin;
  const n = c.negocio;
  // Formato recomendado por llmstxt.org: título (H1), resumen en cita, párrafo breve y secciones (H2) con listas
  // de enlaces «- [nombre](url): nota». Solo se anuncian las secciones que ya tienen contenido.
  const fechaLarga = (f: string) => new Date(`${diaMadrid(f)}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const lineas: string[] = [
    `# ${n.nombre}`,
    '',
    ...(n.descripcion ? [`> ${n.descripcion}`, ''] : []),
    ...(c.sobre.mostrar && c.sobre.texto ? [c.sobre.texto, ''] : []),
    ...(n.zona ? [`Zona: ${n.zona}. Proyecto independiente, no institucional.`, ''] : []),
    '## Secciones',
    `- [Directorio](${base}/directorio/): comercios, artesanos, artistas y asociaciones de Robledo de Chavela, también quienes no tienen local, con su contacto directo.`,
    `- [Agenda](${base}/agenda/): actividades de asociaciones, negocios, artistas y del municipio.`,
    ...(hayDocumentales(c) ? [`- [${c.paginasSeccion.documentales.titulo}](${base}/audiovisuales/): piezas cortas sobre la gente, la historia y los lugares de Robledo.`] : []),
    ...descubreConContenido(c).map((t) => `- [${t.titulo}](${t.enlace || `${base}${urlDescubre(t)}/`})${t.descripcion ? `: ${t.descripcion}` : ''}`),
    ...(hayComerYDormir(c) ? [`- [Dónde comer y dormir](${base}/comer-y-dormir/): bares, restaurantes y alojamientos del pueblo.`] : []),
    `- [Qué hago](${base}/que-hacemos/): qué ofrece ${n.nombre} a vecinos, visitantes, negocios y asociaciones, y cómo participar.`,
    '',
  ];

  const eventos = eventosVigentes(c);
  if (eventos.length > 0) {
    lineas.push('## Próximos eventos');
    for (const e of eventos.slice(0, 20)) {
      const hora = horaMadrid(e.fecha);
      const datos = [fechaLarga(e.fecha) + (hora ? `, ${hora}` : ''), e.lugar, e.organiza && `organiza ${e.organiza}`].filter(Boolean).join(' · ');
      lineas.push(`- [${e.titulo}](${base}/agenda/#ev-${idEvento(e)}): ${datos}`);
    }
    lineas.push('');
  }

  if (c.directorio.length > 0) {
    lineas.push('## Fichas del directorio');
    for (const f of c.directorio) {
      const familia = FAMILIAS_DIRECTORIO.find((x) => (x.tipos as readonly string[]).includes(f.tipo));
      const tipo = nombresTipoDirectorio[f.tipo] || f.tipo;
      lineas.push(`- [${f.nombre}](${base}/directorio/${familia ? `#${familia.clave}` : ''}): ${tipo}${f.descripcion ? `. ${f.descripcion}` : ''}`);
    }
    lineas.push('');
  }

  lineas.push('## Contacto');
  if (n.whatsapp) lineas.push(`- [WhatsApp](https://wa.me/${n.whatsapp}): la forma más rápida de contactar${c.portada.horarioMensajes ? ` (${c.portada.horarioMensajes.replace(/^Respondo por WhatsApp /, '')})` : ''}.`);
  if (n.email) lineas.push(`- [Email](mailto:${n.email}): ${n.email}`);
  if (n.telefono) lineas.push(`- [Teléfono](tel:${n.telefono.replace(/[^\d+]/g, '')}): ${telefonoLegible(n.telefono)}`);
  lineas.push(`- [Formulario de contacto](${base}/#contacto)`, '');

  if (c.resenas.mostrar && (c.resenas.perfiles.length > 0 || c.resenas.lista.length > 0)) {
    lineas.push(`## ${c.resenas.titulo || 'Reseñas y perfiles verificados'}`);
    for (const p of c.resenas.perfiles) {
      const nombre = p.plataforma === 'Otro' && p.nombrePersonalizado ? p.nombrePersonalizado : p.plataforma;
      const detalle = [p.nota, p.total].filter(Boolean).join(' · ');
      lineas.push(`- Perfil en [${nombre}](${p.url})${detalle ? `: ${detalle}` : ''}`);
    }
    for (const r of c.resenas.lista) {
      const fuente = r.fuente === 'Otro' && r.fuentePersonalizada ? r.fuentePersonalizada : r.fuente;
      const ctx = r.detalleAutor ? ` (${r.detalleAutor})` : '';
      lineas.push(`- «${r.texto}» — ${r.autor}${ctx}${fuente ? ` [${fuente}]` : ''}`);
    }
    lineas.push('');
  }

  if (c.preguntas.length > 0) {
    lineas.push('## Preguntas frecuentes');
    for (const p of c.preguntas) {
      lineas.push(`- **${p.pregunta}** ${p.respuesta}`);
    }
    lineas.push('');
  }

  const paginas = paginasPublicas(c).filter((p) => !p.noindex);
  if (paginas.length > 0) {
    lineas.push('## Páginas');
    for (const p of paginas) {
      const desc = p.subtitulo ? `: ${p.subtitulo}` : '';
      lineas.push(`- [${p.titulo}](${base}/${p.slug})${desc}`);
    }
    lineas.push('');
  }

  if (c.enlaces.mostrar && !c.enlaces.noindex) {
    lineas.push(`## Enlaces\n- [Página de enlaces](${base}/enlaces): accesos rápidos y redes de ${n.nombre}.\n`);
  }

  const entradas = c.blog.mostrar ? entradasOrdenadas(c).filter((e) => !e.noindex) : [];
  if (entradas.length > 0) {
    lineas.push(`## ${c.blog.titulo || 'Blog'}`);
    for (const e of entradas) {
      const sintesis = e.respuestaDirecta || e.resumen;
      const cat = e.categoria ? ` [${e.categoria}]` : '';
      lineas.push(`- [${e.titulo}](${base}/blog/${e.slug})${cat}: ${sintesis}`);
    }
    lineas.push('');
  }

  if (catalogoVisible(c)) {
    lineas.push(`## ${c.catalogo.titulo || 'Catálogo'}`);
    for (const p of productosPublicos(c)) {
      const precio = precioProducto(p);
      const etqPrecio = precio ? ` (${precio})` : '';
      lineas.push(`- [${p.nombre}](${base}${urlProducto(p)})${etqPrecio}: ${p.resumen}`);
    }
    lineas.push('');
  }

  lineas.push('## Optional', `- [Aviso legal](${base}/aviso-legal/)`, `- [Política de privacidad](${base}/privacidad/)`, '');

  return new Response(lineas.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
