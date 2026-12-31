// Run with Node.js 18+ from any directory. Only the HTML is generated.
import { readFileSync, writeFileSync } from 'node:fs';
import { featured, resources } from './sites.mjs';

const here = path => new URL(path, import.meta.url);
const symbols = readFileSync(here('icons.svg'), 'utf8');
const used = new Set();
function icon(name) {
  used.add(name);
  return `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
}

function page(lang) {
  const tr = lang === 'tr';
  const t = (english, turkish) => (tr && turkish) || english;
  const title = t('Digital pathology resources · patoloji.dev', 'Dijital patoloji kaynakları · patoloji.dev');
  const description = t('Explore whole-slide images, learn tissue analysis in QuPath and find statistical tools for clinical research.',
    'Dijital lamları inceleyin, QuPath ile doku analizini öğrenin ve klinik araştırmalar için istatistik araçlarını keşfedin.');
  const external = icon('arrow-up-right');
  const brand = `<a href="#top" class="brand" aria-label="patoloji.dev"><img width="36" height="36" src="favicon.svg" alt="">patoloji<span>.dev</span></a>`;
  const searchLabel = t('Search all resources', 'Tüm kaynaklarda ara');
  const atlas = featured.find(project => project.image === 'atlas');
  const maxRows = Math.max(...resources.map(group => group.links.length)) + 1;
  const totalCount = resources.reduce((sum, group) => sum + group.links.length, 0);
  // Titles and summaries carry the meaning. The adjacent illustrations are decorative.
  const thumbnail = image => `<img class="thumbnail" src="media/${image}.webp" width="224" height="224" loading="lazy" alt="">`;
  const resourceLink = ({image, name, href, detail, lang: itemLang}) => {
    const url = t(...href);
    const alternate = href.length > 1 ? href[tr ? 0 : 1] : null;
    const language = tr ? 'en' : 'tr';
    const label = t(...name);
    const descriptionId = `description-${image.split('/').pop()}`;
    let badge = '';
    if (alternate) {
      badge = `<a class="alias" hreflang="${language}" href="${alternate}"
            aria-label="${language.toUpperCase()} · ${label}" aria-describedby="${descriptionId}">${language.toUpperCase()}</a>`;
    } else if (!tr && itemLang === 'tr') {
      badge = `<span class="lang-tag" aria-label="Turkish">TR</span>`;
    } else if (!tr && itemLang === 'both') {
      badge = `<span class="lang-tag" aria-label="English and Turkish">EN/TR</span>`;
    } else if (tr && itemLang === 'en') {
      badge = `<span class="lang-tag" aria-label="İngilizce">EN</span>`;
    } else if (tr && itemLang === 'both') {
      badge = `<span class="lang-tag" aria-label="Türkçe ve İngilizce">TR/EN</span>`;
    }
    return `<li data-terms="${name.join(' ')}">
          <a class="resource-link" href="${url}">
            ${thumbnail(image)}
            <span><strong>${label} ${external}</strong><small id="${descriptionId}">${t(...detail)}</small></span>
          </a>${badge}
        </li>`;
  };
  const slides = [
    ['he2','HE','H&E',t('Gastric mucosa','Mide mukozası'),'H&E'],
    ['cd3','CD3','CD3',t('Gastric mucosa','Mide mukozası'),'CD3'],
    ['cd20','CD20','CD20',t('Gastric mucosa','Mide mukozası'),'CD20'],
    ['he','HE','H&E',t('Gastric surface','Mide yüzeyi'),t('Surface','Yüzey')],
    ['he3','HE','H&E',t('Surface detail','Yüzey ayrıntısı'),t('Detail','Ayrıntı')],
  ];
  const body = `
  <a class="skip" href="#main">${t('Skip to content','İçeriğe geç')}</a>
  <header id="top">
    <div class="wrap bar">
      ${brand}
      <nav id="navigation" aria-label="${t('Main','Ana menü')}">
        <a href="#atlases">${t('Atlases','Atlaslar')}</a>
        <a href="#courses">${t('Courses &amp; videos','Kurslar ve videolar')}</a>
        <a href="#statistics">${t('Statistics','İstatistik')}</a>
        <a href="#tools">${t('Tools','Araçlar')}</a>
      </nav>
      <div class="tools">
        <div class="language">
          ${icon('globe')}
          <a lang="en" hreflang="en" href="index.html" aria-label="English"${tr ? '' : ' aria-current="page"'}>EN</a>
          <span aria-hidden="true">/</span>
          <a lang="tr" hreflang="tr" href="tr.html" aria-label="Türkçe"${tr ? ' aria-current="page"' : ''}>TR</a>
        </div>
        <button type="button" class="theme-toggle" hidden aria-label="${t('Color theme: automatic','Renk teması: otomatik')}" data-theme-mode="auto">
          <span class="theme-icon" data-mode="auto">${icon('circle-half')}</span>
          <span class="theme-icon" data-mode="light">${icon('sun')}</span>
          <span class="theme-icon" data-mode="dark">${icon('moon')}</span>
        </button>
        <button type="button" class="menu" hidden aria-controls="navigation" aria-expanded="false" aria-label="${t('Menu','Menü')}">${icon('list')}${icon('x')}</button>
      </div>
    </div>
  </header>
  <main id="main">
    <section class="hero" aria-labelledby="topic">
      <div class="wrap intro">
        <div class="overview">
          <p class="eyebrow">${t('Education &amp; research','Eğitim ve araştırma')}</p>
          <h1 id="topic">${t('Digital <em>pathology</em>','Dijital <em>patoloji</em>')}</h1>
          <p class="lead">${description}</p>
          <div class="actions">
            <a class="button primary" href="${t(...atlas.href)}">${t('Open atlas','Atlası aç')} <span class="btn-icon" aria-hidden="true">${external}</span></a>
            <a class="button" href="#public">${t('All resources','Tüm kaynaklar')} <span class="btn-icon" aria-hidden="true">${icon('arrow-down')}</span></a>
          </div>
        </div>
        <figure aria-label="${t('Virtual microscope','Sanal mikroskop')}">
          <div class="scope">
            <div class="dial">
              <div class="field">
                <img src="media/he2-512.webp" srcset="media/he2-512.webp 512w, media/he2.webp 1016w" sizes="(max-width: 48rem) 65vw, 31vw" width="512" height="512" fetchpriority="high" decoding="async" alt="${t('Gastric mucosa','Mide mukozası')} · H&amp;E">
              </div>
              <div class="lens" aria-hidden="true"></div>
              <span class="reticle" aria-hidden="true"></span>
            </div>
            <div class="marks" aria-hidden="true"><i></i><i></i></div>
          </div>
          <figcaption>
            <div class="captions" aria-live="polite" aria-atomic="true">
              ${slides.map(([file,slug,stain,label],i)=>`<a data-src="media/${file}.webp" data-thumb="media/${file}-512.webp" href="https://images.patolojiatlasi.com/lymphocytic-gastritis/${slug}.html"${i ? ' hidden':''}><b>${stain.replace('&','&amp;')}</b> <span>${label}</span> ${external}</a>`).join('\n              ')}
            </div>
            <div class="slide-nav" hidden>
              <button type="button" aria-label="${t('Previous field','Önceki alan')}">${icon('arrow-left')}</button>
              <button type="button" aria-label="${t('Next field','Sonraki alan')}">${icon('arrow-right')}</button>
            </div>
          </figcaption>
          <div class="scope-bar" hidden>
            <div class="stain-tabs" role="group" aria-label="${t('Select stain or field','Boya veya alan seçin')}">
              ${slides.map(([, , , , chip], i) => `<button type="button" class="stain-tab" data-slide="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">${chip}</button>`).join('\n              ')}
            </div>
            <p class="scope-hint" aria-hidden="true">${t('Move cursor to inspect','İncelemek için gezdirin')}</p>
          </div>
        </figure>
      </div>
    </section>
    <section class="wrap section" id="projects" aria-labelledby="project-heading">
      <h2 id="project-heading">${t('Featured resources','Öne çıkan kaynaklar')}</h2>
      <ul class="featured" role="list">
        ${featured.map(({name,image,href,copy})=>`<li>
          <a href="${t(...href)}">
            <div class="cover"><img src="media/${image}.webp" alt="" width="960" height="480"></div>
            <div class="featured-body">
              <h3>${t(...name)} ${external}</h3>
              <p>${t(...copy)}</p>
            </div>
          </a>
          <button class="preview-button" type="button" hidden data-model="${image}" aria-haspopup="dialog" aria-controls="model-viewer">
            ${icon('cube')}${t('View in 3D','3B incele')}<span class="sr-only"> · ${t(...name)}</span>
          </button>
        </li>`).join('\n        ')}
      </ul>
    </section>
    <section class="wrap section directory" id="directory" aria-labelledby="directory-heading">
      <div class="directory-head" id="public">
        <h2 id="directory-heading">${t('Resource directory','Kaynak dizini')}</h2>
        <search hidden>
          <label for="site-search">${icon('magnifying-glass')}<span class="sr-only">${searchLabel}</span>
            <input id="site-search" type="search" placeholder="${searchLabel}" autocomplete="off" aria-controls="resources">
            <kbd class="search-kbd" aria-hidden="true">/</kbd>
            <button type="button" class="search-clear" hidden aria-label="${t('Clear search','Aramayı temizle')}">${icon('x')}</button>
          </label>
        </search>
      </div>
      <div class="directory-toolbar" hidden>
        <div class="topic-filters" role="group" aria-label="${t('Filter by topic','Konuya göre filtrele')}">
          <button type="button" class="topic-pill" data-topic="all" aria-pressed="true">${t('All','Tümü')} <span class="count">${totalCount}</span></button>
          ${resources.map(({id,title,icon: symbol,links})=>`<button type="button" class="topic-pill" data-topic="${id}" aria-pressed="false">${icon(symbol)}${t(...title)} <span class="count">${links.length}</span></button>`).join('\n          ')}
        </div>
        <p id="filter-summary" class="filter-summary" aria-hidden="true"></p>
      </div>
      <p id="result" role="status" class="sr-only"></p>
      <p id="empty" hidden><span id="empty-message">${t('No matching resources.', 'Eşleşen kaynak yok.')}</span> <button type="button" id="empty-all-topics" hidden></button> <button type="button" id="empty-clear">${t('Clear search','Aramayı temizle')}</button></p>
      <div id="resources" class="resources" style="--rows: ${maxRows}">
        ${resources.map(({id,title,icon: symbol,links})=>`<section id="${id}" aria-labelledby="${id}-heading">
          <h3 id="${id}-heading">${icon(symbol)}${t(...title)}</h3>
          <ul role="list">
            ${links.map(resourceLink).join('\n            ')}
          </ul>
        </section>`).join('\n        ')}
      </div>
    </section>
  </main>
  <footer>
    <div class="wrap">
      ${brand}
      <p>${t('For education and research only.','Yalnızca eğitim ve araştırma amaçlıdır.')}</p>
      <a class="website" href="https://www.serdarbalci.com/">
        ${thumbnail('resources/website')}
        <span>serdarbalci.com ${external}<small>${t('More articles and talks on pathology.', 'Patoloji üzerine diğer yazılar ve sunumlar.')}</small></span>
      </a>
      <a href="#top">${t('Back to top','Yukarı dön')} ${icon('arrow-up')}</a>
    </div>
  </footer>
  <dialog id="model-viewer" closedby="any" aria-labelledby="model-title">
    <div class="model-header">
      <h2 id="model-title"></h2>
      <form method="dialog"><button aria-label="${t('Close preview','Ön izlemeyi kapat')}" autofocus>${icon('x')}</button></form>
    </div>
    <div class="model-stage">
      <img src="media/atlas.webp" alt="" width="960" height="480">
      <canvas tabindex="0" hidden role="group" aria-describedby="model-help"></canvas>
      <div class="model-controls" hidden>
        <button type="button" data-view="left" aria-label="${t('Rotate left','Sola döndür')}">${icon('arrow-left')}</button>
        <button type="button" data-view="right" aria-label="${t('Rotate right','Sağa döndür')}">${icon('arrow-right')}</button>
        <button type="button" data-view="reset">${t('Reset','Sıfırla')}</button>
        <button type="button" data-view="out" aria-label="${t('Zoom out','Uzaklaştır')}">${icon('minus')}</button>
        <button type="button" data-view="in" aria-label="${t('Zoom in','Yakınlaştır')}">${icon('plus')}</button>
      </div>
    </div>
    <div class="model-info">
      <div>
        <p id="model-copy"></p>
        <p id="model-help" role="status"></p>
      </div>
      <a class="button">${t('Open resource','Kaynağı aç')} ${external}</a>
    </div>
  </dialog>`;
  const sprite = symbols.split('\n').filter(line => used.has(line.match(/id="([^"]+)"/)?.[1])).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#fcfbfc" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#16141b" media="(prefers-color-scheme: dark)">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://www.patoloji.dev/${tr ? 'tr.html' : ''}">
  <link rel="alternate" hreflang="en" href="https://www.patoloji.dev/">
  <link rel="alternate" hreflang="tr" href="https://www.patoloji.dev/tr.html">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${tr ? 'tr_TR' : 'en_US'}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="https://www.patoloji.dev/${tr ? 'tr.html' : ''}">
  <meta property="og:image" content="https://www.patoloji.dev/media/og-${tr ? 'tr' : 'en'}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: `https://www.patoloji.dev/${tr ? 'tr.html' : ''}`,
    inLanguage: lang,
    isPartOf: {
      '@type': 'WebSite',
      name: 'patoloji.dev',
      url: 'https://www.patoloji.dev/',
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: totalCount,
    },
  })}</script>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preload" href="fonts/dm-sans-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/newsreader-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
  <script>try{var t=localStorage.getItem('patoloji-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}</script>
  <link rel="stylesheet" href="site.css">
  <script defer src="site.js"></script>
</head>
<body>
  <svg width="0" height="0" class="symbols" aria-hidden="true">
${sprite}
  </svg>${body}
</body>
</html>
`;
}

for (const lang of ['en', 'tr']) {
  const html = page(lang);
  for (const name of used) {
    if (!html.includes(`<symbol id="${name}"`)) throw Error(`Icon missing: ${name}`);
  }
  writeFileSync(here(lang === 'en' ? '../index.html' : '../tr.html'), html);
}

// Branded bilingual 404 page using root-relative URLs for nested GitHub Pages paths.
const notFoundIcons = ['arrow-right', 'globe'];
const notFoundSprite = symbols.split('\n').filter(line => notFoundIcons.includes(line.match(/id="([^"]+)"/)?.[1])).join('\n');
const notFoundHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#fcfbfc" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#16141b" media="(prefers-color-scheme: dark)">
  <meta name="robots" content="noindex">
  <title>Page not found · patoloji.dev</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/dm-sans-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/newsreader-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
  <script>try{var t=localStorage.getItem('patoloji-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}</script>
  <link rel="stylesheet" href="/site.css">
</head>
<body>
  <svg width="0" height="0" class="symbols" aria-hidden="true">
${notFoundSprite}
  </svg>
  <header>
    <div class="wrap bar">
      <a href="/" class="brand" aria-label="patoloji.dev"><img width="36" height="36" src="/favicon.svg" alt="">patoloji<span>.dev</span></a>
      <div class="tools">
        <div class="language">
          <svg class="icon" aria-hidden="true"><use href="#globe"/></svg>
          <a lang="en" hreflang="en" href="/" aria-label="English">EN</a>
          <span aria-hidden="true">/</span>
          <a lang="tr" hreflang="tr" href="/tr.html" aria-label="Türkçe">TR</a>
        </div>
      </div>
    </div>
  </header>
  <main class="wrap not-found">
    <div class="not-found-shell">
      <div class="not-found-card">
        <p class="eyebrow">404</p>
        <h1>Page not <em>found</em></h1>
        <p class="lead">The address you opened does not exist or may have moved. Aradığınız sayfa bulunamadı veya taşınmış olabilir.</p>
        <div class="actions">
          <a class="button primary" href="/">English home <span class="btn-icon" aria-hidden="true"><svg class="icon" aria-hidden="true"><use href="#arrow-right"/></svg></span></a>
          <a class="button" href="/tr.html">Türkçe ana sayfa <span class="btn-icon" aria-hidden="true"><svg class="icon" aria-hidden="true"><use href="#arrow-right"/></svg></span></a>
        </div>
      </div>
    </div>
  </main>
</body>
</html>
`;
writeFileSync(here('../404.html'), notFoundHtml);
