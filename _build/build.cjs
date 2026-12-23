/* node _build/build.cjs — збирає сторінки з _build/pages.cjs, /ru/ з _build/ru.cjs та index.html, sitemap.xml і llms.txt.
   Форма, підвал і шапка беруться з index.html, щоб контакти були в одному місці.
   Українська і російська пари мають однаковий слаг: /slug/ і /ru/slug/. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), SITE = 'https://avtoshop.store/';
const V = '20261223-5';
const { pages, ru: ruPages, UPDATED, UPDATED_UA } = require('./pages.cjs');
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

/* шляхи з кореня: сторінки лежать у підпапках */
const rooted = h => h.replace(/(src|href|data-video|data-video-sm)="(assets|media)\//g, '$1="/$2/').replace(/srcset="media([^"]*), media/g, 'srcset="/media$1, /media').replace(/href="\.\/"/g, 'href="/"');
if (index.split('?v=' + V).length < 3) throw new Error('У index.html інша версія css/js, потрібна ' + V);

const UI = {
  uk: { lang: 'uk', base: '', pages, locale: 'uk_UA', updated: UPDATED_UA, home: 'Головна', service: 'Підбір і доставка авто зі США', country: 'Україна', skip: 'До основного вмісту', toHome: 'AMERICAN DREAM — на головну', logo: 'AMERICAN DREAM — авто з США', menu: 'Основне меню', burger: 'Меню', lead: 'Залишити заявку', here: 'Ви тут', faq: 'Питання', more: 'Читайте також', upd: 'Оновлено', note: 'Матеріал довідковий: остаточну суму платежів визначає митниця.',
    nav: [['avto-zi-ssha-pid-klyuch', 'Під ключ'], ['skilky-koshtuye-pryhnaty-avto-zi-ssha', 'Скільки коштує'], ['kalkulyator-rozmytnennya-avto', 'Калькулятор'], ['elektromobili-zi-ssha', 'Електромобілі'], ['yak-kupyty-avto-na-copart-iaai', 'Copart та IAAI']] },
  ru: { lang: 'ru', base: 'ru/', pages: ruPages, locale: 'ru_UA', updated: UPDATED_UA.replace('грудня', 'декабря').replace('січня', 'января').replace('лютого', 'февраля'), home: 'Главная', service: 'Подбор и доставка авто из США', country: 'Украина', skip: 'Перейти к содержанию', toHome: 'AMERICAN DREAM: на главную', logo: 'AMERICAN DREAM: авто из США', menu: 'Основное меню', burger: 'Меню', lead: 'Оставить заявку', here: 'Вы здесь', faq: 'Вопросы', more: 'Читайте также', upd: 'Обновлено', note: 'Материал справочный: окончательную сумму платежей определяет таможня.',
    nav: ['avto-zi-ssha-pid-klyuch', 'skilky-koshtuye-pryhnaty-avto-zi-ssha', 'kalkulyator-avto-zi-ssha', 'kalkulyator-rozmytnennya-avto', 'yak-kupyty-avto-na-copart-iaai'].map(s => [s, ruPages.find(p => p.slug === s).nav]) },
};
const paired = slug => ruPages.some(p => p.slug === slug);
for (const p of ruPages) if (!pages.some(x => x.slug === p.slug)) throw new Error('Немає української пари: ' + p.slug);
/* path: '' для головної або 'slug/' */
const pathOf = slug => slug ? slug + '/' : '';
const alternates = slug => !slug || paired(slug) ? [['uk', SITE + pathOf(slug)], ['ru', SITE + 'ru/' + pathOf(slug)], ['x-default', SITE + pathOf(slug)]] : [];
const hreflang = slug => alternates(slug).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">\n`).join('');
const langSwitch = (u, slug) => u.lang === 'uk'
  ? `<span class="nav__lang"><span aria-current="true">UA</span><a href="/ru/${paired(slug) ? pathOf(slug) : ''}" hreflang="ru" lang="ru" aria-label="Русская версия">RU</a></span>`
  : `<span class="nav__lang"><a href="/${pathOf(slug)}" hreflang="uk" lang="uk" aria-label="Українська версія">UA</a><span aria-current="true">RU</span></span>`;
const navLinks = (u, slug) => `<nav class="nav__links" aria-label="${u.menu}">${u.nav.map(([s, t]) => `<a href="/${u.base}${s}/"${s === slug ? ' aria-current="page"' : ''}>${t}</a>`).join('')}${langSwitch(u, slug)}</nav>`;
const guide = (u, p) => `<a class="guide" href="/${u.base}${p.slug}/"><strong>${p.card}</strong><span>${p.cardText}</span>${ARROW}</a>`;

/* ---- російська головна: index.html + словник index.ru.cjs; меню, гайди й підвал із ru.cjs */
const ruHome = (() => {
  const u = UI.ru, dict = new Map(require('./index.ru.cjs')), used = new Set();
  const tr = s => {
    if (!/[а-яёіїєґ]/i.test(s)) return s;
    const key = s.replace(/\s+/g, ' ').trim();
    if (!dict.has(key)) throw new Error('Немає перекладу в index.ru.cjs: «' + key + '»');
    used.add(key);
    return s.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + dict.get(key) + b);
  };
  const swap = (html, re, to) => { if (html.split(re).length < 2) throw new Error('index.html: не знайдено ' + re); return html.replace(re, () => to); };
  const li = (h, t) => `<li><a href="${h}">${t}</a></li>`;
  const lis = slugs => slugs.map(s => { const p = ruPages.find(x => x.slug === s); return li('/ru/' + s + '/', p.crumb); });
  const inFoot = ['avto-zi-ssha-pid-klyuch', 'kalkulyator-avto-zi-ssha', 'kalkulyator-rozmytnennya-avto'];
  let html = rooted(index.replace(/\r\n/g, '\n'));
  let ld;
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, j) => { ld = JSON.parse(j); return '<!--LD-->'; });
  const keep = [];
  const hold = s => '<!--K' + (keep.push(s) - 1) + '-->';
  html = swap(html, /<nav class="nav__links"[\s\S]*?<\/nav>/, hold(navLinks(u, '')));
  html = swap(html, /<div class="guides">[\s\S]*?<\/div>/, hold(`<div class="guides">\n      ${[...ruPages].sort((a, b) => !b.nav - !a.nav).map(p => guide(u, p)).join('\n      ')}\n    </div>`));
  const lists = [[li('#copart', 'Выбор лота'), li('#catalog', 'Автомобили'), ...lis(inFoot)], lis(ruPages.map(p => p.slug).filter(s => !inFoot.includes(s)))];
  let k = 0;
  html = html.replace(/(<\/h4><ul>)[\s\S]*?(<\/ul>)/g, (m, a, b) => k < 2 ? a + hold('\n          ' + lists[k++].join('\n          ') + '\n        ') + b : m);
  if (k !== 2) throw new Error('index.html: змінився підвал');
  html = html.replace(/\?text=([^"]*)"/g, (m, q) => '?text=' + encodeURIComponent(tr(decodeURIComponent(q))) + '"');
  html = html.replace(/>([^<]+)</g, (m, s) => '>' + tr(s) + '<').replace(/ ([\w-]+)="([^"]*)"/g, (m, a, v) => ` ${a}="${tr(v)}"`);
  /* адреси */
  html = swap(html, '<html lang="uk">', '<html lang="ru">');
  html = swap(html, /<link rel="alternate" hreflang[\s\S]*?x-default"[^>]*>\n/, hreflang(''));
  html = swap(html, `<link rel="canonical" href="${SITE}">`, `<link rel="canonical" href="${SITE}ru/">`);
  html = swap(html, `<meta property="og:url" content="${SITE}">`, `<meta property="og:url" content="${SITE}ru/">`);
  html = swap(html, 'content="uk_UA"', `content="${u.locale}"`);
  html = html.replace(/href="\/"/g, 'href="/ru/"').replace(/href="\/?([a-z0-9-]+)\/"/g, (m, s) => {
    if (s === 'ru') return m;
    if (!paired(s)) throw new Error('index.html: посилання без російської пари: ' + s);
    return `href="/ru/${s}/"`;
  });
  /* schema */
  const walk = v => typeof v === 'string' ? tr(v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, walk(b)])) : v;
  ld = walk(ld);
  for (const g of ld['@graph']) {
    if (g['@type'] === 'WebPage') { g['@id'] = SITE + 'ru/#page'; g.url = SITE + 'ru/'; g.inLanguage = 'ru'; }
    if (g['@type'] === 'FAQPage') g['@id'] = SITE + 'ru/#faq';
  }
  html = html.replace('<!--LD-->', () => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`).replace(/<!--K(\d+)-->/g, (m, i) => keep[i]);
  const extra = [...dict.keys()].filter(x => !used.has(x));
  if (extra.length) throw new Error('Зайві рядки в index.ru.cjs: ' + extra.join(' | '));
  return html.replace(/[ \t]+$/gm, '');
})();

/* форма й підвал для внутрішніх сторінок */
const cut = (html, from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error('Не знайдено блок ' + from); return html.slice(a, b + to.length); };
for (const u of [UI.uk, UI.ru]) {
  const html = u.lang === 'uk' ? index : ruHome;
  u.form = rooted(cut(html, '<section class="lot-submit"', '</section>')).replace(/<p class="eyebrow">04 · Telegram<\/p>/, '<p class="eyebrow">Заявка</p>');
  u.foot = rooted(cut(html, '<footer class="foot">', '</footer>')).replace(/href="#(copart|catalog)"/g, `href="/${u.base}#$1"`);
}

const head = (p, u) => {
  const url = SITE + u.base + p.slug + '/';
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: u.home, item: SITE + u.base },
    { '@type': 'ListItem', position: 2, name: p.crumb, item: url }] };
  const org = { '@id': SITE + '#org' };
  const main = p.type === 'Service'
    ? { '@type': 'Service', '@id': url + '#service', name: p.crumb, serviceType: u.service, description: p.desc, url, provider: org, areaServed: { '@type': 'Country', name: u.country } }
    : p.type === 'WebApplication'
    ? { '@type': 'WebApplication', '@id': url + '#app', name: p.crumb, description: p.desc, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: u.lang, isAccessibleForFree: true, provider: org }
    : { '@type': 'Article', '@id': url + '#article', headline: plain(p.h1), description: p.desc, inLanguage: u.lang, datePublished: '2026-12-23', dateModified: UPDATED, author: org, publisher: org, image: SITE + p.img, mainEntityOfPage: url };
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE + '#org', name: 'AMERICAN DREAM', url: SITE, logo: SITE + 'assets/kibertracklogo.webp', telephone: '+380731183220', sameAs: ['https://t.me/akim0905'] },
    { '@type': 'WebPage', '@id': url + '#page', url, name: p.title, description: p.desc, inLanguage: u.lang, dateModified: UPDATED, isPartOf: { '@id': SITE + '#website' } },
    crumbs, main,
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }] };
  return `<!doctype html>
<html lang="${u.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
${hreflang(p.slug)}<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:type" content="${p.type === 'Article' ? 'article' : 'website'}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + p.img}">
<meta property="og:locale" content="${u.locale}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="preload" href="/assets/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
</head>`;
};

const nav = (u, slug) => `<a class="skip" href="#main">${u.skip}</a>
<header class="nav nav--over" data-open="false">
  <div class="wrap nav__in">
    <a class="logo nav__brand" href="/${u.base}" aria-label="${u.toHome}"><img class="logo__image" src="/assets/logo-nav.webp" width="122" height="42" alt="${u.logo}" decoding="async"><span class="logo__word">AMERICAN DREAM</span></a>
    ${navLinks(u, slug)}
    <a class="btn btn--sm nav__cta" href="#telegram"><span>${u.lead}</span></a>
    <button class="nav__burger" type="button" aria-expanded="false" aria-label="${u.burger}">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>`;

const cards = (u, p) => {
  const rel = (p.rel || []).map(r => { const x = u.pages.find(y => y.slug === r); if (!x) throw new Error('rel: ' + r); return x; });
  return [...new Set(rel.concat(u.pages.filter(x => x !== p)))].slice(0, 4).map(x => guide(u, x)).join('\n      ');
};

const render = (p, u) => `${head(p, u)}
<body>
${nav(u, p.slug)}
<main id="main">

<section class="hero hero--page phero" id="top">
  <div class="hero__media"><img src="/${p.img}" srcset="/${p.img.replace('.webp', '-sm.webp')} 900w, /${p.img} 1800w" sizes="100vw" width="1800" height="1012" alt="${esc(p.alt)}" fetchpriority="high" decoding="async"></div>
  <div class="hero__scrim hero__scrim--cta"></div>
  <div class="wrap hero__in">
    <nav class="crumbs crumbs--light" aria-label="${u.here}"><a href="/${u.base}">${u.home}</a> / <span aria-current="page">${p.crumb}</span></nav>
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
      <p class="eyebrow">${u.faq}</p>
      <h2 class="h2">${p.faqTitle}</h2>
    </div>
    <div class="faq" data-reveal>
      ${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p class="faq__a">${a}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap">
    <h2 class="h3">${u.more}</h2>
    <div class="guides">
      ${cards(u, p)}
    </div>
    <p class="updated">${u.upd} ${u.updated}. ${u.note}</p>
  </div>
</section>

${u.form}
</main>
${u.foot}
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js" defer></script>
<script src="/assets/app.js?v=${V}" defer></script>${p.calc ? `\n<script src="/assets/calc.js?v=${V}" defer></script>` : ''}${p.turnkey ? `\n<script src="/assets/calc.js?v=${V}" defer></script>\n<script src="/assets/turnkey.js?v=${V}" defer></script>` : ''}${p.vin ? `\n<script src="/assets/vin.js?v=${V}" defer></script>` : ''}
</body>
</html>
`;

/* ---- перевірки /ru/: без українських рядків, числа в таблицях і калькуляторі ті самі, що в парі */
const UK_WORDS = /(^|[^а-яё])(та|або|що|чи|як|це|щоб|якщо|з|й|мито|збори|вартість|ставці|авто зі|пдв|грудня|січня)(?![а-яё])/i;
const checkRu = (name, html) => {
  let s = html.replace(/<a [^>]*lang="uk"[^>]*>/g, '');
  s = s.replace(/%[0-9A-F]{2}(?:%[0-9A-F]{2})*/gi, m => { try { return decodeURIComponent(m); } catch (e) { return m; } });
  s = s.replace(/https:\/\/zakon\.rada\.gov\.ua[^"]*/g, ''); // адреси законів містять «п» і «б»
  const m = s.match(/.{0,40}[іїєґ].{0,40}/i) || plain(s).match(UK_WORDS);
  if (m) throw new Error(name + ': український рядок: ' + m[0]);
};
const numbers = html => [...html.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>|data-o="[^"]*">([^<]*)|<input[^>]* value="([^"]*)"/g)].map(m => (plain(m[1] || m[2] || m[3] || '').match(/[\d$€%.,  ]*\d[\d$€%.,  ]*/g) || []).map(x => x.replace(/\s/g, '')).join(' ')).filter(Boolean);
const checkNumbers = (slug, a, b) => {
  const x = numbers(a), y = numbers(b);
  x.forEach((v, i) => { if (v !== y[i]) throw new Error(slug + ': числа uk/ru різні: ' + v + ' / ' + y[i]); });
  if (x.length !== y.length) throw new Error(slug + ': різна кількість чисел');
  return x.length;
};

const out = new Map([['ru/', ruHome]]);
checkRu('ru/', ruHome);
for (const u of [UI.uk, UI.ru]) for (const p of u.pages) {
  const h = render(p, u).replace(/[ \t]+$/gm, ''), file = u.base + p.slug + '/';
  out.set(file, h);
  let same = '';
  if (u.lang === 'ru') { checkRu(file, h); same = ' чисел як у парі ' + checkNumbers(p.slug, out.get(p.slug + '/'), h); }
  console.log(file, 'title', p.title.length, 'desc', p.desc.length, 'words', plain(h.slice(h.indexOf('<main'), h.indexOf('lot-submit'))).split(' ').length + same);
}
/* пишемо лише тоді, коли всі перевірки пройдено */
for (const [file, h] of out) { fs.mkdirSync(path.join(ROOT, file), { recursive: true }); fs.writeFileSync(path.join(ROOT, file, 'index.html'), h); }

const urls = [['', ''], ...pages.map(p => ['', p.slug]), ['ru/', ''], ...ruPages.map(p => ['ru/', p.slug])];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([b, s]) => `  <url><loc>${SITE}${b}${pathOf(s)}</loc><lastmod>${UPDATED}</lastmod>${alternates(s).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
const list = u => u.pages.map(p => `- [${p.crumb}](${SITE}${u.base}${p.slug}/): ${p.desc}`).join('\n');
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# AMERICAN DREAM (avtoshop.store)\n\n> Підбір і доставка авто зі США в Україну: перевірка лота Copart або IAAI, розрахунок повної суми, викуп, доставка, розмитнення.\n\nКонтакти: +380 73 118 32 20, Telegram https://t.me/akim0905\n\n## Сторінки\n\n${list(UI.uk)}\n\n## Русская версия\n\n- [Авто из США в Украину](${SITE}ru/): подбор на Copart и IAAI, расчёт и доставка.\n${list(UI.ru)}\n`);
