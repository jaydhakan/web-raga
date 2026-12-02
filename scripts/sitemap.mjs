// Writes public/sitemap.xml from the routes and the package slugs (no dependencies; runs before `vite build`).
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://ragainternational.com'; // keep in sync with siteConfig.siteUrl (src/constants/site.ts)
const packages = readFileSync(new URL('../src/data/packages.ts', import.meta.url), 'utf8');
const slugs = [...packages.matchAll(/slug: '([^']+)'/g)].map((m) => m[1]);
const paths = ['/', '/packages', ...slugs.map((slug) => `/packages/${slug}`), '/gallery', '/reviews', '/about', '/faq', '/contact'];
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml: ${paths.length} URLs`);
