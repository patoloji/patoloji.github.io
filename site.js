const select = selector => document.querySelector(selector);
const turkish = document.documentElement.lang === 'tr';

// Three-state color theme toggle (auto -> light -> dark) + mobile theme-color sync
const themeBtn = select('.theme-toggle');
const darkMedia = matchMedia('(prefers-color-scheme: dark)');
const themeColorMetas = [...document.querySelectorAll('meta[name="theme-color"]')];
const themeColors = { light: '#fcfbfc', dark: '#16141b' };

function syncThemeColor(mode) {
  const effective = mode === 'auto' ? (darkMedia.matches ? 'dark' : 'light') : mode;
  for (const meta of themeColorMetas) {
    meta.setAttribute('content', themeColors[effective]);
  }
}

if (themeBtn) {
  const modes = ['auto', 'light', 'dark'];
  const labels = turkish
    ? { auto: 'Renk teması: otomatik (açık temaya geç)', light: 'Renk teması: açık (koyu temaya geç)', dark: 'Renk teması: koyu (otomatik temaya geç)' }
    : { auto: 'Color theme: auto (switch to light)', light: 'Color theme: light (switch to dark)', dark: 'Color theme: dark (switch to auto)' };

  function readTheme() {
    try {
      const saved = localStorage.getItem('patoloji-theme');
      return saved === 'light' || saved === 'dark' ? saved : 'auto';
    } catch {
      return 'auto';
    }
  }

  function applyTheme(mode, persist = false) {
    if (mode === 'auto') {
      delete document.documentElement.dataset.theme;
      if (persist) {
        try { localStorage.removeItem('patoloji-theme'); } catch {}
      }
    } else {
      document.documentElement.dataset.theme = mode;
      if (persist) {
        try { localStorage.setItem('patoloji-theme', mode); } catch {}
      }
    }
    themeBtn.dataset.themeMode = mode;
    themeBtn.setAttribute('aria-label', labels[mode]);
    themeBtn.title = labels[mode];
    syncThemeColor(mode);
  }

  applyTheme(readTheme(), false);
  themeBtn.hidden = false;
  themeBtn.addEventListener('click', () => {
    const current = themeBtn.dataset.themeMode || 'auto';
    const next = modes[(modes.indexOf(current) + 1) % modes.length];
    applyTheme(next, true);
  });
  darkMedia.addEventListener('change', () => {
    if ((themeBtn.dataset.themeMode || 'auto') === 'auto') syncThemeColor('auto');
  });
}

// Keep the mobile menu usable as ordinary navigation before enhancement.
const bar = select('.bar');
const menu = select('.menu');
const mobile = matchMedia('(max-width: 56rem)');
function setMenu(open) {
  bar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) select('nav a').focus();
}
menu.hidden = false;
bar.classList.add('enhanced');
menu.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
bar.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bar.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
bar.addEventListener('focusout', event => {
  if (!bar.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('click', event => {
  if (!bar.contains(event.target) || event.target.closest('a')) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));

// Build the index from the same links that visitors can follow without JavaScript.
const input = select('#site-search');
const searchClear = select('.search-clear');
const result = select('#result');
const filterSummary = select('#filter-summary');
const emptyEl = select('#empty');
const emptyAllBtn = select('#empty-all-topics');
const emptyClearBtn = select('#empty-clear');
const resourcesEl = select('#resources');
const toolbarEl = select('.directory-toolbar');
const topicPills = [...document.querySelectorAll('.topic-pill')];
let activeTopic = 'all';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
const groups = [...document.querySelectorAll('.resources section')].map(section => {
  const topic = section.querySelector('h3').textContent;
  const entries = [...section.querySelectorAll('li')].map(item => {
    const hosts = [...item.querySelectorAll('a')].map(a => a.hostname);
    const text = [topic, item.dataset.terms, item.querySelector('small').textContent, ...hosts].join(' ');
    return { item, key: normalize(text) };
  });
  return { section, entries };
});
const validTopics = new Set(groups.map(({ section }) => section.id));

function syncTopicPills() {
  for (const pill of topicPills) {
    pill.setAttribute('aria-pressed', String(pill.dataset.topic === activeTopic));
  }
}

function syncFilterUrl(rawQuery) {
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  try {
    const url = new URL(location.href);
    if (activeTopic !== 'all') url.searchParams.set('topic', activeTopic);
    else url.searchParams.delete('topic');
    if (rawQuery) url.searchParams.set('q', rawQuery);
    else url.searchParams.delete('q');
    const next = url.pathname + url.search + url.hash;
    if (next !== location.pathname + location.search + location.hash) {
      history.replaceState(null, '', next);
    }
  } catch {}
}

function filterResources({ syncUrl = true } = {}) {
  const rawQuery = input.value.trim();
  const words = rawQuery ? normalize(rawQuery).split(/\s+/) : [];
  let count = 0;

  for (const { section, entries } of groups) {
    const topicAllowed = activeTopic === 'all' || section.id === activeTopic;
    let matches = 0;
    for (const { item, key } of entries) {
      const visible = topicAllowed && words.every(word => key.includes(word));
      item.hidden = !visible;
      if (visible) matches++;
    }
    section.hidden = matches === 0;
    if (matches > 0 && section.classList.contains('reveal')) {
      section.classList.add('is-visible');
    }
    count += matches;
  }

  resourcesEl.classList.toggle('single-topic', activeTopic !== 'all');
  if (searchClear) searchClear.hidden = !input.value;
  emptyEl.hidden = count !== 0;

  if (emptyAllBtn) {
    if (count === 0 && activeTopic !== 'all' && words.length > 0) {
      let allMatches = 0;
      for (const { entries } of groups) {
        for (const { key } of entries) {
          if (words.every(word => key.includes(word))) allMatches++;
        }
      }
      if (allMatches > 0) {
        emptyAllBtn.textContent = turkish
          ? `Tüm konularda ${allMatches} eşleşmeyi göster`
          : `Show ${allMatches} ${allMatches === 1 ? 'match' : 'matches'} across all topics`;
        emptyAllBtn.hidden = false;
      } else {
        emptyAllBtn.hidden = true;
      }
    } else {
      emptyAllBtn.hidden = true;
    }
  }

  const statusText = turkish
    ? `${count} kaynak bulundu.`
    : `${count} ${count === 1 ? 'resource' : 'resources'} found.`;
  result.textContent = statusText;
  if (filterSummary) {
    const filtering = activeTopic !== 'all' || rawQuery !== '';
    filterSummary.textContent = filtering ? statusText : '';
  }
  if (syncUrl) syncFilterUrl(rawQuery);
}

function clearFilter() {
  const hadQuery = Boolean(input.value);
  const hadTopic = activeTopic !== 'all';
  if (!hadQuery && !hadTopic) return;
  input.value = '';
  activeTopic = 'all';
  syncTopicPills();
  filterResources();
}

select('search').hidden = false;
if (toolbarEl) toolbarEl.hidden = false;

// Restore shareable filter state from URL query string on load.
try {
  const params = new URLSearchParams(location.search);
  const topicParam = params.get('topic');
  const queryParam = params.get('q');
  if (topicParam && validTopics.has(topicParam)) activeTopic = topicParam;
  if (queryParam) input.value = queryParam;
  if (activeTopic !== 'all' || queryParam) {
    syncTopicPills();
    filterResources({ syncUrl: false });
  }
} catch {}

input.addEventListener('input', () => filterResources());
input.addEventListener('keydown', event => {
  if (event.key === 'Escape' && input.value) {
    event.preventDefault();
    input.value = '';
    filterResources();
  } else if (event.key === 'Escape') {
    input.blur();
  }
});

if (searchClear) {
  searchClear.addEventListener('click', () => {
    input.value = '';
    filterResources();
    input.focus();
  });
}

for (const pill of topicPills) {
  pill.addEventListener('click', () => {
    activeTopic = pill.dataset.topic;
    syncTopicPills();
    filterResources();
  });
}

if (emptyAllBtn) {
  emptyAllBtn.addEventListener('click', () => {
    activeTopic = 'all';
    syncTopicPills();
    filterResources();
  });
}

if (emptyClearBtn) {
  emptyClearBtn.addEventListener('click', () => {
    clearFilter();
    input.focus();
  });
}

// Keyboard shortcut: press "/" outside inputs or open dialogs to focus search.
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target && (target.matches('input, textarea, select, [contenteditable="true"]') || target.closest('dialog[open]'))) return;
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  input.focus();
  input.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// Restore a hidden group before the browser follows a topic link.
for (const link of document.querySelectorAll('nav a, .actions a[href^="#"]')) {
  link.addEventListener('click', clearFilter);
}
window.addEventListener('hashchange', () => {
  if (groups.some(({ section }) => '#' + section.id === location.hash)) clearFilter();
});
window.addEventListener('pageshow', () => filterResources({ syncUrl: false }));
for (const link of document.querySelectorAll('.language a')) {
  const sync = () => { link.hash = document.getElementById(location.hash.slice(1)) ? location.hash : ''; };
  sync();
  link.addEventListener('click', sync);
}

// Active nav indicator using IntersectionObserver (no scroll listeners).
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
if ('IntersectionObserver' in window && navLinks.length) {
  const linkById = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const visibleSections = new Set();
  const navOrder = [...linkById.keys()];

  function updateActiveNav() {
    const activeId = navOrder.find(id => visibleSections.has(id));
    for (const [id, link] of linkById) {
      if (id === activeId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  const navObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleSections.add(entry.target.id);
      else visibleSections.delete(entry.target.id);
    }
    updateActiveNav();
  }, { rootMargin: '-20% 0px -65% 0px' });

  for (const id of navOrder) {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  }
}

// Motivated scroll reveals for below-fold content only (safe with JS off or reduced motion).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const targets = [...document.querySelectorAll('.featured li, .resources > section')];
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.08 });

  const fold = window.innerHeight * 0.92;
  targets.forEach((el, index) => {
    if (el.getBoundingClientRect().top > fold) {
      el.style.setProperty('--delay', `${(index % 3) * 70}ms`);
      el.classList.add('reveal');
      revealObserver.observe(el);
    }
  });
}

// The inset covers 20% of the source image. Clip the focus point to the
// circular field and compensate for CSS background-position's free space.
const figure = select('figure');
const dial = select('.dial');
const field = select('.field');
const photo = select('.field img');
const slides = [...document.querySelectorAll('.captions a')];
const scopeBar = select('.scope-bar');
const stainTabs = [...document.querySelectorAll('.stain-tab')];
let slide = 0;
let x = 62;
let y = 45;
function magnify(left, top) {
  const scale = Math.max(1, Math.hypot(left - 50, top - 50) / 36);
  x = 50 + (left - 50) / scale;
  y = 50 + (top - 50) / scale;
  dial.style.setProperty('--x', x + '%');
  dial.style.setProperty('--y', y + '%');
  dial.style.setProperty('--lens-x', (x - 10) / .8 + '%');
  dial.style.setProperty('--lens-y', (y - 10) / .8 + '%');
}
function markInteracted() {
  if (figure) figure.classList.add('interacted');
}
function setSlide(index) {
  slides[slide].hidden = true;
  if (stainTabs[slide]) stainTabs[slide].setAttribute('aria-pressed', 'false');
  slide = (index + slides.length) % slides.length;
  const item = slides[slide];
  item.hidden = false;
  if (stainTabs[slide]) stainTabs[slide].setAttribute('aria-pressed', 'true');
  const thumb = item.dataset.thumb;
  const full = item.dataset.src;
  photo.src = thumb || full;
  photo.srcset = thumb ? `${thumb} 512w, ${full} 1016w` : '';
  photo.alt = item.textContent.trim();
  dial.style.setProperty('--slide', `url("${full}")`);
  magnify(62, 45);
}
select('.slide-nav').hidden = false;
if (scopeBar) scopeBar.hidden = false;
select('.slide-nav button:first-child').addEventListener('click', () => setSlide(slide - 1));
select('.slide-nav button:last-child').addEventListener('click', () => setSlide(slide + 1));
for (const tab of stainTabs) {
  tab.addEventListener('click', () => setSlide(Number(tab.dataset.slide)));
}
let frame;
function point(event) {
  markInteracted();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const box = field.getBoundingClientRect();
    magnify(100 * (event.clientX - box.left) / box.width, 100 * (event.clientY - box.top) / box.height);
  });
}
field.addEventListener('pointermove', point);
field.addEventListener('pointerdown', point);
field.tabIndex = 0;
field.setAttribute('role', 'group');
field.setAttribute('aria-label', turkish
  ? 'Büyüteci ok tuşlarıyla taşıyın. Ortalamak için Home tuşuna basın.'
  : 'Move the magnifier with the arrow keys. Press Home to center it.');
field.addEventListener('keydown', event => {
  const moves = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5], Home: [50 - x, 50 - y] };
  if (!Object.hasOwn(moves, event.key)) return;
  event.preventDefault();
  markInteracted();
  const [dx, dy] = moves[event.key];
  magnify(x + dx, y + dy);
});

// Resource links stay ordinary anchors. Only an explicit preview loads Three.js.
const preview = select('#model-viewer');
if (preview?.showModal) {
  const stage = preview.querySelector('.model-stage');
  const canvas = preview.querySelector('canvas');
  const cover = preview.querySelector('img');
  const help = select('#model-help');
  const toolbar = select('.model-controls');
  const models = {
    atlas: ['Illustration of three slides with H&E staining.', 'H&E ile boyanmış üç lamın temsili görünümü.'],
    clinicopath: ['Example chart with simulated values.', 'Örnek verilerle oluşturulmuş grafik.'],
    qupath: ['Model of a microscope objective.', 'Mikroskop objektifi modeli.'],
  };
  const scripts = new Map();
  let active;
  let session = 0;

  function load(name) {
    if (!scripts.has(name)) {
      const script = document.createElement('script');
      script.src = 'media/3d/' + name + '.js';
      scripts.set(name, new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => {
          scripts.delete(name);
          script.remove();
          reject(new Error('Preview unavailable'));
        };
        document.head.append(script);
      }));
    }
    return scripts.get(name);
  }

  function stop() {
    session++;
    active?.dispose();
    active = null;
    stage.classList.remove('is-loading');
    canvas.hidden = toolbar.hidden = true;
    cover.hidden = false;
  }

  function fallback() {
    stop();
    help.textContent = turkish
      ? '3B görünüm açılamadı. Kaynağı aşağıdaki bağlantıdan inceleyebilirsiniz.'
      : '3D is unavailable. You can still open the resource below.';
  }

  async function show(button) {
    stop();
    const ticket = session;
    const id = button.dataset.model;
    const card = button.closest('li');
    const title = card.querySelector('h3').textContent.trim();
    preview.dataset.scene = id;
    cover.src = card.querySelector('img').src;
    select('#model-title').textContent = title;
    select('#model-copy').textContent = models[id][Number(turkish)];
    canvas.setAttribute('aria-label', select('#model-copy').textContent);
    preview.querySelector('a').href = card.querySelector('a').href;
    help.textContent = turkish ? '3B model yükleniyor…' : 'Loading 3D model…';
    stage.classList.add('is-loading');
    preview.showModal();

    try {
      if (!window.DecompressionStream || !window.WebGL2RenderingContext ||
          !canvas.getContext('webgl2', { alpha: true, antialias: true })) return fallback();
      await Promise.all([load('viewer'), load(id)]);
      if (ticket !== session || !preview.open) return;
      const model = await window.patoloji3D.decode(id);
      if (ticket !== session || !preview.open) return;
      active = window.patoloji3D.display(canvas, model, id);
      stage.classList.remove('is-loading');
      cover.hidden = true;
      canvas.hidden = toolbar.hidden = false;
      active.resize();
      help.textContent = turkish
        ? 'Sürükleyerek veya ok tuşlarıyla döndürün. İki parmakla ya da + ve − ile yakınlaştırıp uzaklaştırın.'
        : 'Drag or use the arrow keys to rotate. Pinch or use + and − to zoom.';
    } catch {
      if (ticket === session && preview.open) fallback();
    }
  }

  preview.addEventListener('close', () => { if (!preview.open) stop(); });
  canvas.addEventListener('webglcontextlost', () => { if (preview.open) fallback(); });
  toolbar.addEventListener('click', event => active?.move(event.target.closest('button')?.dataset.view));
  canvas.addEventListener('keydown', event => {
    const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'up',
      Home: 'reset', '+': 'in', '=': 'in', '-': 'out' };
    if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    active?.move(keys[event.key]);
  });
  for (const button of document.querySelectorAll('.preview-button')) {
    button.hidden = false;
    button.addEventListener('click', () => show(button));
  }
}
