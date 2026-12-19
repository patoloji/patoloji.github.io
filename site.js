const select = selector => document.querySelector(selector);
const turkish = document.documentElement.lang === 'tr';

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
const result = select('#result');
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı','i');
const groups = [...document.querySelectorAll('.resources section')].map(section => {
  const topic = section.querySelector('h3').textContent;
  const entries = [...section.querySelectorAll('li')].map(item => {
    const hosts = [...item.querySelectorAll('a')].map(a => a.hostname);
    const text = [topic, item.dataset.terms, item.querySelector('small').textContent, ...hosts].join(' ');
    return { item, key: normalize(text) };
  });
  return { section, entries };
});

function filterResources() {
  const words = normalize(input.value.trim()).split(/\s+/);
  let count = 0;
  for (const {section, entries} of groups) {
    let matches = 0;
    for (const {item, key} of entries) {
      item.hidden = !words.every(word => key.includes(word));
      if (!item.hidden) matches++;
    }
    section.hidden = matches === 0;
    count += matches;
  }
  select('#empty').hidden = count !== 0;
  result.textContent = turkish ? `${count} kaynak bulundu.` : `${count} ${count === 1 ? 'resource' : 'resources'} found.`;
}

function clearFilter() {
  if (!input.value) return;
  input.value = '';
  filterResources();
}
select('search').hidden = false;
input.addEventListener('input', filterResources);
select('#empty button').addEventListener('click', () => {
  clearFilter();
  input.focus();
});
// Restore a hidden group before the browser follows a topic link.
for (const link of document.querySelectorAll('nav a, .actions a[href^="#"]')) {
  link.addEventListener('click', clearFilter);
}
window.addEventListener('hashchange', () => {
  if (groups.some(({section}) => '#' + section.id === location.hash)) clearFilter();
});
window.addEventListener('pageshow', filterResources);
for (const link of document.querySelectorAll('.language a')) {
  const sync = () => { link.hash = document.getElementById(location.hash.slice(1)) ? location.hash : ''; };
  sync();
  link.addEventListener('click', sync);
}

// The inset covers 20% of the source image. Clip the focus point to the
// circular field and compensate for CSS background-position's free space.
const dial = select('.dial');
const field = select('.field');
const photo = select('.field img');
const slides = [...document.querySelectorAll('.captions a')];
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
function showSlide(step) {
  slides[slide].hidden = true;
  slide = (slide + step + slides.length) % slides.length;
  const item = slides[slide];
  item.hidden = false;
  photo.src = item.dataset.src;
  photo.alt = item.textContent.trim();
  dial.style.setProperty('--slide', `url("${item.dataset.src}")`);
  magnify(62,45);
}
select('.slide-nav').hidden = false;
select('.slide-nav button:first-child').addEventListener('click', () => showSlide(-1));
select('.slide-nav button:last-child').addEventListener('click', () => showSlide(1));
let frame;
function point(event) {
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
  const moves = {ArrowLeft:[-5,0], ArrowRight:[5,0], ArrowUp:[0,-5], ArrowDown:[0,5], Home:[50-x,50-y]};
  if (!Object.hasOwn(moves, event.key)) return;
  event.preventDefault();
  const [dx,dy] = moves[event.key];
  magnify(x+dx,y+dy);
});

// Resource links stay ordinary anchors. Only an explicit preview loads Three.js.
const preview = select('#model-viewer');
if (preview?.showModal) {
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
    preview.showModal();

    try {
      if (!window.DecompressionStream || !window.WebGL2RenderingContext ||
          !canvas.getContext('webgl2', { alpha: true, antialias: true })) return fallback();
      await Promise.all([load('viewer'), load(id)]);
      if (ticket !== session || !preview.open) return;
      const model = await window.patoloji3D.decode(id);
      if (ticket !== session || !preview.open) return;
      active = window.patoloji3D.display(canvas, model, id);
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
    const keys = { ArrowLeft:'left', ArrowRight:'right', ArrowDown:'down', ArrowUp:'up',
      Home:'reset', '+':'in', '=':'in', '-':'out' };
    if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    active?.move(keys[event.key]);
  });
  for (const button of document.querySelectorAll('.preview-button')) {
    button.hidden = false;
    button.addEventListener('click', () => show(button));
  }
}
