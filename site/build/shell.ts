import type { Plugin } from 'vite';
import { origin, pages, shareImage, type Page } from './pages';

/*
 * The parts every page shares. An HTML file in site/ asks for them with a comment:
 *   <!--@head-->    title, description, canonical, share tags and icons
 *   <!--@header-->  skip link, name and menu
 *   <!--@footer-->  footer
 *   <!--@arrow-->   <!--@star-->   <!--@app-store-->
 * They are filled in when the site is built, so the pages read fine without scripts.
 */

const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const star = '<svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><path d="m40 0 8 28 26-15-15 27 21 8-28 7-12 25-8-28L6 67l15-27L0 32l28-7z"/></svg>';
/* A picture and no button: there is nothing to press before the release. The words beside it say so, also to a screen reader. */
const appStore = '<div class="store-availability"><img class="store-badge" src="/vendor/app-store-badge.svg" width="120" height="40" alt="" /><p><strong>Noch nicht im App Store</strong>Die Veröffentlichung wird vorbereitet.</p></div>';
const mark = '<svg class="shell-mark" viewBox="0 0 100 100" width="36" height="36" aria-hidden="true"><rect width="100" height="100" rx="28" fill="#334f40"/><path d="M34 28v32q0 13 13 13h23" fill="none" stroke="#f7f5ed" stroke-width="9" stroke-linecap="round"/><circle cx="69" cy="33" r="6.5" fill="#ccde94"/></svg>';

interface Item { slug: string; label: string; stands?: 'out'; phone?: true }
/* On a computer the name leads home and the footer to Datenschutz. In the phone menu every page has its own line. */
const menu: Item[] = [
  { slug: '', label: 'Startseite', phone: true },
  { slug: 'native', label: 'App-Einblicke' },
  { slug: '#plus', label: 'Free & Plus' },
  { slug: 'release', label: 'Version 1.0' },
  { slug: 'support', label: 'Hilfe' },
  { slug: 'privacy', label: 'Datenschutz', phone: true },
  { slug: 'walkthrough', label: 'Demo', stands: 'out' },
];
const footerLinks = [
  { slug: 'walkthrough', label: 'Demo' },
  { slug: 'native', label: 'App-Einblicke' },
  { slug: 'release', label: 'Version 1.0' },
  { slug: 'support', label: 'Hilfe & Kontakt' },
  { slug: 'privacy', label: 'Datenschutz' },
];
/* The same order, icons and links stand on the sites of these apps. The icons bring their own corners. The soft hyphen shows only where the long word has no room, as on a tablet. */
const otherApps = [
  { name: 'Tabbit', icon: 'tabbit', url: 'https://tabbit.alexplatret.com/', line: 'KI-Autovervoll\u00ADständigung für deinen ganzen Mac.' },
  { name: 'Side Eye', icon: 'side-eye', url: 'https://side-eye.alexplatret.com/', line: 'Dreizehn Werkzeuge am Rand deines Macs.' },
  { name: 'Backstage', icon: 'backstage', url: 'https://backstage.alexplatret.com/', line: 'Ein versteckter zweiter Benutzer auf deinem Mac, für KI.' },
];

const text = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const address = (page: Page) => `${origin}/${page.slug}`;
const missing = (page: Page) => page.slug === '404';
/*
 * Pages link to each other relatively, so the copy under /lernspur-preview/ works too.
 * The 404 page can be shown at any depth, so it names the full address.
 */
const link = (page: Page, slug: string) => `${missing(page) ? origin : '.'}/${slug}`;
const anchor = (page: Page) => (item: Item) => {
  const style = item.phone ? ' class="shell-only-phone"' : item.stands ? ' class="shell-out"' : '';
  return `<a${style} href="${page.slug === '' && item.slug === '' ? '#' : link(page, item.slug)}"${item.slug === page.slug ? ' aria-current="page"' : ''}>${text(item.label)}${item.stands ? arrow : ''}</a>`;
};

function head(page: Page): string {
  const title = text(page.title);
  const description = text(page.description);
  const basics = `<meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f3eb" />
    <title>${title}</title>
    <meta name="description" content="${description}" />`;
  if (missing(page)) return `${basics}
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(mark.replace('<svg class="shell-mark"', '<svg xmlns="http://www.w3.org/2000/svg"'))}" />`;
  return `${basics}
    <link rel="canonical" href="${address(page)}" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <link rel="apple-touch-icon" href="/app-icon.png" />
    <meta property="og:site_name" content="Lernspur" />
    <meta property="og:locale" content="de_CH" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${address(page)}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${shareImage.url}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="${shareImage.width}" />
    <meta property="og:image:height" content="${shareImage.height}" />
    <meta property="og:image:alt" content="${text(shareImage.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${shareImage.url}" />
    <meta name="twitter:image:alt" content="${text(shareImage.alt)}" />`;
}

/* The menu is a popover: on phones the browser opens and closes it, also without scripts. */
function header(page: Page): string {
  const home = page.slug === '';
  return `<a class="skip-link" href="#main">Zum Inhalt</a>
    <header class="shell-header">
      <a class="shell-brand" href="${home ? '#' : link(page, '')}" aria-label="lernspur, ${home ? 'nach oben' : 'zur Startseite'}">${mark}<span>lernspur</span></a>
      <nav class="shell-nav" id="menu" popover aria-label="Hauptmenü">${menu.map(anchor(page)).join('')}</nav>
      <span class="shell-status">Bald im App Store</span>
      <button class="shell-menu" type="button" popovertarget="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>Menü</button>
    </header>`;
}

/* The 404 page has to stand on its own at any depth, so it goes without the icons and this row. The role keeps the list a list in Safari, which drops it with the bullets. */
function more(page: Page): string {
  if (missing(page)) return '';
  const entry = (app: (typeof otherApps)[number]) =>
    `<li><a href="${app.url}" hreflang="en"><img src="/more/${app.icon}.webp" width="40" height="40" alt="" loading="lazy" decoding="async" /><strong>${text(app.name)}</strong> <span>${text(app.line)}</span></a></li>`;
  return `
      <section class="shell-more" aria-labelledby="more-title">
        <h2 id="more-title">Mehr von Alex</h2>
        <ul role="list">${otherApps.map(entry).join('')}</ul>
      </section>`;
}

function footer(page: Page): string {
  return `<footer class="shell-footer">
      <div><a class="shell-brand" href="${page.slug === '' ? '#' : link(page, '')}" aria-label="lernspur, ${page.slug === '' ? 'nach oben' : 'zur Startseite'}">${mark}<span>lernspur</span></a><p>Für deinen Lernweg. In deinem Tempo.</p></div>
      <nav aria-label="Weitere Seiten">${footerLinks.map(anchor(page)).join('')}<a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Nutzungsbedingungen</a><a href="https://github.com/platret/lernspur-preview">GitHub</a></nav>${more(page)}
      <p>© 2026 · Gemacht von <a href="https://alexplatret.com">Alex</a></p>
    </footer>`;
}

const pictures = 'assets/pictures/';
const fileOf = (path: string) => path.replace(/^\//, '') || 'index.html';

function securityHeaders(): string {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self' https://alexplatret.com",
  ].join('; ');
  return `/*
  Content-Security-Policy: ${policy}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=()
`;
}

export function shell(): Plugin[] {
  return [
    {
      name: 'lernspur-shell',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const page = pages[fileOf(context.path)];
          if (!page) throw new Error(`${context.path} has no entry in build/pages.ts`);
          const parts: Record<string, string> = { head: head(page), header: header(page), footer: footer(page), arrow, star, 'app-store': appStore };
          return html.replace(/<!--@([\w-]+)-->/g, (comment, name: string) => {
            if (!(name in parts)) throw new Error(`${context.path} asks for an unknown part: ${comment}`);
            return parts[name];
          });
        },
      },
    },
    {
      /* A wrong address can have any depth, where ./assets/ would not be found: the 404 page carries its styles itself. */
      name: 'lernspur-404',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html, context) {
          if (fileOf(context.path) !== '404.html' || !context.bundle) return html;
          return html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, file: string) => {
            const asset = context.bundle![file];
            if (asset?.type !== 'asset') throw new Error(`404.html: ${file} is not in the build`);
            return `<style>${String(asset.source).trim()}</style>`;
          });
        },
      },
    },
    {
      /*
       * _headers is read by Cloudflare. Each hashed file gets its own rule instead of /assets/*,
       * because that pattern would also tell browsers to keep "not found" for a year.
       * The copies of the app pictures are too many for that: Cloudflare reads at most 100 rules.
       * They share one rule and are kept for a week.
       */
      name: 'lernspur-host-files',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          const hashed = Object.keys(bundle).filter(file => file.startsWith('assets/') && !file.startsWith(pictures)).sort();
          this.emitFile({
            type: 'asset',
            fileName: '_headers',
            source: securityHeaders() + hashed.map(file => `/${file}\n  Cache-Control: public, max-age=31536000, immutable\n`).join('') + `/${pictures}*\n  Cache-Control: public, max-age=604800\n`,
          });
          const urls = Object.values(pages).filter(page => !missing(page)).map(page => `  <url><loc>${address(page)}</loc></url>`);
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
          });
        },
      },
    },
  ];
}
