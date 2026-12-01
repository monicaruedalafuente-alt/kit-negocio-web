// Un archivo .ics por evento vigente (/agenda/<id>.ics): lo abren iPhone, Outlook y cualquier calendario.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getContenido, eventosVigentes, idEvento, icsEvento, type Evento } from '../../lib/contenido';

export const getStaticPaths: GetStaticPaths = async () => {
  const c = await getContenido();
  return eventosVigentes(c).map((e) => ({ params: { evento: idEvento(e) }, props: { e } }));
};

export const GET: APIRoute = ({ props, site }) => {
  const e = props.e as Evento;
  return new Response(icsEvento(e, site?.host ?? 'robledoonline.com'), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
