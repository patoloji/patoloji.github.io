// Run with Node.js 18+ from any directory. Only the HTML is generated.
import { readFileSync, writeFileSync } from 'node:fs';
import { publicSites, siteURL, featured, resources, more } from './sites.mjs';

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
  const title = t('Serdar Balcı, MD | Digital pathology projects · patoloji.dev',
    'Dr. Serdar Balcı | Dijital patoloji projeleri · patoloji.dev');
  const description = t('I build open-source tools and interactive learning resources for digital pathology, image analysis and clinical research.',
    'Dijital patoloji, görüntü analizi ve klinik araştırmalar için açık kaynaklı araçlar ve etkileşimli eğitim içerikleri geliştiriyorum.');
  const external = icon('arrow-up-right');
  const brand = `<a href="#top" class="brand" aria-label="patoloji.dev"><img width="36" height="36" src="favicon.svg" alt="">patoloji<span>.dev</span></a>`;
  const pub = t('Public sites', 'Açık siteler');
  const searchLabel = t('Search sites', 'Sitelerde ara');
  const resourceLink = ({name, href, language, detail}) => {
    const url = t(...href);
    const langAttr = language ? ` lang="${t(...language)}"` : '';
    const caption = detail ? t(...detail) : new URL(url).host.replace(/^www\./, '');
    const label = `<span><span${langAttr}>${t(...name)}</span><small>${caption}</small></span>`;
    return `<li><a href="${url}">${label}${external}</a></li>`;
  };
  const siteLink = ([en, turkish, primary, alternate, summary, ozet]) => {
    const url = siteURL(t(primary, alternate));
    const hosts = new Set([primary,alternate].filter(Boolean).map(path => new URL(siteURL(path)).host));
    const other = t(alternate, primary);
    return `<li data-hosts="${[...hosts].join(' ')}">
          <a href="${url}">
            <span>${t(en,turkish)}<small>${new URL(url).host}</small></span>${external}
          </a>
          <p>${t(summary,ozet)}</p>${hosts.size === 2 ? `
          <a class="alias" href="${siteURL(other)}" aria-label="${new URL(siteURL(other)).host}">${other.split('/')[0]}</a>` : ''}
        </li>`;
  };
  const slides = [
    ['he2','HE','H&E',t('Gastric mucosa','Mide mukozası')],
    ['cd3','CD3','CD3',t('Gastric mucosa','Mide mukozası')],
    ['cd20','CD20','CD20',t('Gastric mucosa','Mide mukozası')],
    ['he','HE','H&E',t('Gastric surface','Mide yüzeyi')],
    ['he3','HE','H&E',t('Surface detail','Yüzey ayrıntısı')],
  ];
  const body = `
  <a class="skip" href="#main">${t('Skip to content','İçeriğe geç')}</a>
  <header id="top">
    <div class="wrap bar">
      ${brand}
      <nav id="navigation" aria-label="${t('Main','Ana menü')}">
        <a href="#projects">${t('Projects','Projeler')}</a>
        <a href="#public">${pub}</a>
        <a href="#about">${t('About','Hakkımda')}</a>
      </nav>
      <div class="tools">
        <div class="language">
          ${icon('globe')}
          <a lang="en" hreflang="en" href="index.html" aria-label="English"${tr ? '' : ' aria-current="page"'}>EN</a>
          <span aria-hidden="true">/</span>
          <a lang="tr" hreflang="tr" href="tr.html" aria-label="Türkçe"${tr ? ' aria-current="page"' : ''}>TR</a>
        </div>
        <a class="github" href="https://github.com/sbalci" aria-label="GitHub">${icon('github-logo')}<span>GitHub</span>${external}</a>
        <button type="button" class="menu" hidden aria-controls="navigation" aria-expanded="false" aria-label="${t('Menu','Menü')}">${icon('list')}${icon('x')}</button>
      </div>
    </div>
  </header>
  <main id="main">
    <section class="hero" aria-labelledby="name">
      <div class="wrap intro">
        <div class="bio">
          <p class="eyebrow">${t('Pathologist &amp; researcher','Patoloji uzmanı ve araştırmacı')}</p>
          <h1 id="name">${t('Serdar Balcı<em>, MD</em>','<em>Dr.</em> Serdar Balcı')}</h1>
          <p class="lead">${description}</p>
          <div class="actions">
            <a class="button primary" href="https://www.serdarbalci.com/">serdarbalci.com ${external}</a>
            <a class="button" href="#projects">${t('Explore projects','Projeleri incele')} ${icon('arrow-down')}</a>
          </div>
        </div>
        <figure aria-label="${t('Virtual microscope','Sanal mikroskop')}">
          <div class="scope">
            <div class="dial">
              <div class="field">
                <img src="media/he2.webp" width="1016" height="1016" fetchpriority="high" alt="${t('Gastric mucosa','Mide mukozası')} · H&amp;E">
              </div>
              <div class="lens" aria-hidden="true"></div>
              <span class="reticle" aria-hidden="true"></span>
            </div>
            <div class="marks" aria-hidden="true"><i></i><i></i></div>
          </div>
          <figcaption>
            <div class="captions" aria-live="polite" aria-atomic="true">
              ${slides.map(([file,slug,stain,label],i)=>`<a data-src="media/${file}.webp" href="https://images.patolojiatlasi.com/lymphocytic-gastritis/${slug}.html"${i ? ' hidden':''}><b>${stain.replace('&','&amp;')}</b> <span>${label}</span> ${external}</a>`).join('\n              ')}
            </div>
            <div class="slide-nav" hidden>
              <button type="button" aria-label="${t('Previous field','Önceki alan')}">${icon('arrow-left')}</button>
              <button type="button" aria-label="${t('Next field','Sonraki alan')}">${icon('arrow-right')}</button>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
    <section class="wrap section" id="projects" aria-labelledby="project-heading">
      <h2 id="project-heading">${t('Selected projects','Seçili projeler')}</h2>
      <ul class="featured" role="list">
        ${featured.map(({name,image,href,copy})=>`<li>
          <a href="${t(...href)}">
            <div class="cover"><img src="media/${image}.webp" alt="" width="960" height="480"></div>
            <h3>${t(...name)} ${external}</h3>
            <p>${t(...copy)}</p>
          </a>
        </li>`).join('\n        ')}
      </ul>
      <div class="resources">
        ${resources.map(({title,icon: symbol,links})=>`<section>
          <h3>${icon(symbol)}${t(...title)}</h3>
          <ul role="list">
            ${links.map(resourceLink).join('\n            ')}
          </ul>
        </section>`).join('\n        ')}
      </div>
      <button type="button" class="button more-button" aria-expanded="false" aria-controls="more" hidden>
        <span>${t('More projects','Diğer projeler')}</span><span>${t('Show fewer','Daha az göster')}</span>${icon('plus')}
      </button>
      <ul id="more" role="list">
        ${more.map(([en,turkish,url])=>`<li><a href="${url}">${t(en,turkish)} ${external}</a></li>`).join('\n        ')}
      </ul>
    </section>
    <section class="wrap section directory" id="directory" aria-labelledby="directory-heading">
      <div class="directory-head" id="public">
        <h2 id="directory-heading">${t('Site directory','Site dizini')}</h2>
        <search hidden>
          <label for="site-search">${icon('magnifying-glass')}<span class="sr-only">${searchLabel}</span>
            <input id="site-search" type="search" placeholder="${searchLabel}" autocomplete="off">
          </label>
        </search>
      </div>
      <ul class="destinations" role="list">
        ${publicSites.map(siteLink).join('\n        ')}
      </ul>
      <p id="result" role="status" class="sr-only"></p>
      <p id="empty" hidden>${t('No matches in this list.', 'Bu listede eşleşme yok.')} <button type="button">${t('Clear search','Aramayı temizle')}</button></p>
    </section>
    <section class="wrap section about" id="about" aria-labelledby="about-heading">
      <img src="media/serdar-balci.webp" width="720" height="480" loading="lazy" alt="${t('Serdar Balcı in Istanbul','Serdar Balcı, İstanbul')}">
      <div>
        <h2 id="about-heading">${t('About me','Hakkımda')}</h2>
        <p>${t('I’m an associate professor of pathology in Istanbul, Türkiye. My research focuses on gastrointestinal and pancreatobiliary pathology. I develop tools that let colleagues explore digital slides, teach with real cases and analyze their own research data.',
          'İstanbul’da çalışan bir patoloji doçentiyim. Araştırmalarım sindirim sistemi, pankreas ve safra yolları patolojisine odaklanıyor. Meslektaşlarımın dijital lamları inceleyebilmesi, gerçek olgularla eğitim verebilmesi ve araştırma verilerini analiz edebilmesi için araçlar geliştiriyorum.')}</p>
        <div class="profiles">
          <a href="https://www.serdarbalci.com/links/">${t('Contact','İletişim')} ${external}</a>
          <a href="https://www.serdarbalci.com/cv/">${t('Curriculum vitae','Öz geçmiş')} ${external}</a>
          <a href="https://orcid.org/0000-0002-7852-3851">ORCID ${external}</a>
          <a href="https://www.linkedin.com/in/serdar-balci-md-pathologist/">LinkedIn ${external}</a>
        </div>
      </div>
    </section>
  </main>
  <footer>
    <div class="wrap">
      ${brand}
      <p>© Serdar Balcı · ${t('For education and research only.','Yalnızca eğitim ve araştırma amaçlıdır.')}</p>
      <a href="#top">${t('Back to top','Yukarı dön')} ${icon('arrow-up')}</a>
    </div>
  </footer>`;
  const sprite = symbols.split('\n').filter(line => used.has(line.match(/id="([^"]+)"/)?.[1])).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://www.patoloji.dev/${tr ? 'tr.html' : ''}">
  <link rel="alternate" hreflang="en" href="https://www.patoloji.dev/">
  <link rel="alternate" hreflang="tr" href="https://www.patoloji.dev/tr.html">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="https://www.patoloji.dev/${tr ? 'tr.html' : ''}">
  <meta property="og:image" content="https://www.patoloji.dev/media/atlas.webp">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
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
