/* node _build/build.cjs — збирає сторінки з _build/pages.cjs і sitemap.xml.
   Форма, підвал і шапка беруться з index.html, щоб контакти були в одному місці. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), SITE = 'https://avtoshop.store/';
const V = '20261223-4';
const { pages, UPDATED, UPDATED_UA } = require('./pages.cjs');
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

/* шляхи з кореня: сторінки лежать у підпапках */
const rooted = h => h.replace(/(src|href|data-video|data-video-sm)="(assets|media)\//g, '$1="/$2/').replace(/srcset="media([^"]*), media/g, 'srcset="/media$1, /media').replace(/href="\.\/"/g, 'href="/"');
const cut = (from, to) => { const a = index.indexOf(from), b = index.indexOf(to, a); if (a < 0 || b < 0) throw new Error('Не знайдено блок ' + from); return index.slice(a, b + to.length); };
const form = rooted(cut('<section class="lot-submit"', '</section>'))
  .replace(/<p class="eyebrow">04 · Telegram<\/p>/, '<p class="eyebrow">Заявка</p>');
const foot = rooted(cut('<footer class="foot">', '</footer>')).replace(/href="#(copart|catalog)"/g, 'href="/#$1"');

const head = p => {
  const url = SITE + p.slug + '/';
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Головна', item: SITE },
    { '@type': 'ListItem', position: 2, name: p.crumb, item: url }] };
  const org = { '@id': SITE + '#org' };
  const main = p.type === 'Service'
    ? { '@type': 'Service', '@id': url + '#service', name: p.crumb, serviceType: 'Підбір і доставка авто зі США', description: p.desc, url, provider: org, areaServed: { '@type': 'Country', name: 'Україна' } }
    : p.type === 'WebApplication'
    ? { '@type': 'WebApplication', '@id': url + '#app', name: p.crumb, description: p.desc, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: 'uk', isAccessibleForFree: true, provider: org }
    : { '@type': 'Article', '@id': url + '#article', headline: plain(p.h1), description: p.desc, inLanguage: 'uk', datePublished: '2026-12-23', dateModified: UPDATED, author: org, publisher: org, image: SITE + p.img, mainEntityOfPage: url };
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE + '#org', name: 'AMERICAN DREAM', url: SITE, logo: SITE + 'assets/kibertracklogo.webp', telephone: '+380731183220', sameAs: ['https://t.me/akim0905'] },
    { '@type': 'WebPage', '@id': url + '#page', url, name: p.title, description: p.desc, inLanguage: 'uk', dateModified: UPDATED, isPartOf: { '@id': SITE + '#website' } },
    crumbs, main,
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }] };
  return `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:type" content="${p.type === 'Article' ? 'article' : 'website'}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + p.img}">
<meta property="og:locale" content="uk_UA">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="preload" href="/assets/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
</head>`;
};

const NAV = [['avto-zi-ssha-pid-klyuch', 'Під ключ'], ['skilky-koshtuye-pryhnaty-avto-zi-ssha', 'Скільки коштує'], ['kalkulyator-rozmytnennya-avto', 'Калькулятор'], ['elektromobili-zi-ssha', 'Електромобілі'], ['yak-kupyty-avto-na-copart-iaai', 'Copart та IAAI']];
const nav = slug => `<a class="skip" href="#main">До основного вмісту</a>
<header class="nav nav--over" data-open="false">
  <div class="wrap nav__in">
    <a class="logo nav__brand" href="/" aria-label="AMERICAN DREAM — на головну"><img class="logo__image" src="/assets/logo-nav.webp" width="122" height="42" alt="AMERICAN DREAM — авто з США" decoding="async"><span class="logo__word">AMERICAN DREAM</span></a>
    <nav class="nav__links" aria-label="Основне меню">${NAV.map(([s, t]) => `<a href="/${s}/"${s === slug ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <a class="btn btn--sm nav__cta" href="#telegram"><span>Залишити заявку</span></a>
    <button class="nav__burger" type="button" aria-expanded="false" aria-label="Меню">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>`;

const cards = slug => ((pages.find(p => p.slug === slug).rel || []).map(r => { const p = pages.find(x => x.slug === r); if (!p) throw new Error('rel: ' + r); return p; }).concat(pages.filter(p => p.slug !== slug)).filter((p, i, a) => a.indexOf(p) === i)).slice(0, 4).map(p => `<a class="guide" href="/${p.slug}/"><strong>${p.card}</strong><span>${p.cardText}</span>${ARROW}</a>`).join('\n      ');

const render = p => `${head(p)}
<body>
${nav(p.slug)}
<main id="main">

<section class="hero hero--page phero" id="top">
  <div class="hero__media"><img src="/${p.img}" srcset="/${p.img.replace('.webp', '-sm.webp')} 900w, /${p.img} 1800w" sizes="100vw" width="1800" height="1012" alt="${esc(p.alt)}" fetchpriority="high" decoding="async"></div>
  <div class="hero__scrim hero__scrim--cta"></div>
  <div class="wrap hero__in">
    <nav class="crumbs crumbs--light" aria-label="Ви тут"><a href="/">Головна</a> / <span aria-current="page">${p.crumb}</span></nav>
    <h1 class="display phero__title">${p.h1}</h1>
    <p class="phero__sub">${p.sub}</p>
    <div class="phero__cta">
      <a class="btn btn--light" href="${p.cta[0]}"><span>${p.cta[1]}</span>${ARROW}</a>
      <a class="btn btn--outline" href="${p.cta2[0]}"><span>${p.cta2[1]}</span></a>
    </div>
  </div>
</section>
${p.body(ARROW)}

<section class="section section--paper2" id="faq">
  <div class="wrap split">
    <div data-reveal>
      <p class="eyebrow">Питання</p>
      <h2 class="h2">${p.faqTitle}</h2>
    </div>
    <div class="faq" data-reveal>
      ${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p class="faq__a">${a}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap">
    <h2 class="h3">Читайте також</h2>
    <div class="guides">
      ${cards(p.slug)}
    </div>
    <p class="updated">Оновлено ${UPDATED_UA}. Матеріал довідковий: остаточну суму платежів визначає митниця.</p>
  </div>
</section>

${form}
</main>
${foot}
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js" defer></script>
<script src="/assets/app.js?v=${V}" defer></script>${p.calc ? `\n<script src="/assets/calc.js?v=${V}" defer></script>` : ''}${p.turnkey ? `\n<script src="/assets/calc.js?v=${V}" defer></script>\n<script src="/assets/turnkey.js?v=${V}" defer></script>` : ''}${p.vin ? `\n<script src="/assets/vin.js?v=${V}" defer></script>` : ''}
</body>
</html>
`;

for (const p of pages) {
  const dir = path.join(ROOT, p.slug); fs.mkdirSync(dir, { recursive: true });
  const h = render(p).replace(/[ \t]+$/gm, '');
  fs.writeFileSync(path.join(dir, 'index.html'), h);
  console.log(p.slug, 'title', p.title.length, 'desc', p.desc.length, 'words', plain(h.slice(h.indexOf('<main'), h.indexOf('lot-submit'))).split(' ').length);
}
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...pages.map(p => p.slug + '/')].map(s => `  <url><loc>${SITE}${s}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# AMERICAN DREAM (avtoshop.store)\n\n> Підбір і доставка авто зі США в Україну: перевірка лота Copart або IAAI, розрахунок повної суми, викуп, доставка, розмитнення.\n\nКонтакти: +380 73 118 32 20, Telegram https://t.me/akim0905\n\n## Сторінки\n\n${pages.map(p => `- [${p.crumb}](${SITE}${p.slug}/): ${p.desc}`).join('\n')}\n`);
