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

const more = select('#more');
const expand = select('.more-button');
expand.hidden = false;
more.hidden = true;
expand.addEventListener('click', () => {
  more.hidden = !more.hidden;
  expand.setAttribute('aria-expanded', String(!more.hidden));
  if (!more.hidden) expand.scrollIntoView({block: 'start'});
});

// Keep every destination accessible when JavaScript is disabled.
const input = select('#site-search');
const result = select('#result');
const sites = document.querySelectorAll('.destinations li');
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı','i');
function filterSites() {
  const query = normalize(input.value.trim());
  let count = 0;
  for (const item of sites) {
    item.hidden = !normalize(item.textContent + ' ' + item.dataset.hosts).includes(query);
    if (!item.hidden) count++;
  }
  select('#empty').hidden = count !== 0;
  result.textContent = turkish ? `${count} site bulundu.` : `${count} ${count === 1 ? 'site' : 'sites'} found.`;
}
select('search').hidden = false;
input.addEventListener('input', filterSites);
select('#empty button').addEventListener('click', () => {
  input.value = '';
  filterSites();
  input.focus();
});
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
