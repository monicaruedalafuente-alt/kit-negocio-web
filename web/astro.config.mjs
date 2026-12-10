import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

// Quita del sitemap las páginas marcadas «noindex» (por ejemplo, secciones aún vacías).
// Así, cuando una sección tenga contenido, vuelve sola al sitemap en la siguiente compilación.
function sinPaginasNoindex() {
  return {
    name: 'sin-paginas-noindex',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const raiz = fileURLToPath(dir);
        const html = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? html(join(d, e.name)) : e.name === 'index.html' ? [join(d, e.name)] : []);
        const rutas = html(raiz)
          .filter((f) => /<meta name="robots" content="noindex"/.test(readFileSync(f, 'utf8')))
          .map((f) => '/' + relative(raiz, f).split(sep).slice(0, -1).join('/') + '/')
          .map((r) => r.replace(/\/\/$/, '/'));
        if (!rutas.length) return;
        for (const nombre of readdirSync(raiz).filter((n) => /^sitemap-\d+\.xml$/.test(n))) {
          const ruta = join(raiz, nombre);
          const xml = readFileSync(ruta, 'utf8').replace(/<url>.*?<\/url>/gs, (u) => {
            const loc = (u.match(/<loc>([^<]+)<\/loc>/) || [])[1];
            return loc && rutas.includes(new URL(loc).pathname) ? '' : u;
          });
          writeFileSync(ruta, xml);
        }
      },
    },
  };
}

// Sitio estático: Astro genera las páginas al compilar y Netlify publica la carpeta dist.
// El dominio sale de SITE_URL (variable de entorno de Netlify); si no existe, usa la URL que
// Netlify asigna al sitio y, en local, una de ejemplo. Se usa en sitemap, canónicas y metadatos.
const site = (process.env.SITE_URL || process.env.URL || 'https://ejemplo.netlify.app').replace(/\/$/, '');

export default defineConfig({
  site,
  // CSS dentro de cada página: el navegador no espera a descargar un archivo aparte antes de pintar (PageSpeed).
  build: { inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (url) => !/\/(gracias|newsletter-gracias|newsletter-error|404|condiciones)\/?$/.test(url),
    }),
    sinPaginasNoindex(),
  ],
});
