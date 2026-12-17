// Offline smoke test for the generated, unminified static pages. Run after build.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { publicSites, siteURL, featured, resources, more } from './sites.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const assets = new Set();
const highlights = featured.concat(resources.flatMap(group => group.links));
const values = (text, pattern) => Array.from(text.matchAll(pattern), m => m[1]);
assert.equal(read('CNAME').trim(), 'www.patoloji.dev');

for (const [lang, file] of [['en', 'index.html'], ['tr', 'tr.html']]) {
  const html = read(file);
  assert.ok(html.includes(`<html lang="${lang}">`), file);
  assert.doesNotMatch(html, /cloudflareaccess\.com|\/cdn-cgi\/access\/|[?&](?:token|redirect_uri)=/i);

  const ids = values(html, /\sid="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, `Duplicate id in ${file}`);
  for (const ref of values(html, /(?:\shref="#|\saria-(?:labelledby|controls)=")([^"]*)"/g)) {
    assert.ok(ids.includes(ref), `Missing anchor or symbol #${ref} in ${file}`);
  }
  for (const ref of values(html, /\s(?:data-src|src|href)="([^"#]+)"/g)) {
    if (!ref.startsWith('https://')) assets.add(ref);
  }
  const links = values(html, /<a\s[^>]*?href="([^"]+)"/g);
  const local = (en, tr) => lang === 'tr' && tr ? tr : en;
  const projects = highlights.map(p => local(...p.href)).concat(more.map(p => p[2]));
  assert.equal(new Set(projects).size, projects.length, 'Duplicate project URL');
  for (const url of ['https://www.serdarbalci.com/', 'https://www.serdarbalci.com/links/', ...projects]) {
    assert.ok(links.includes(url), `Missing ${url} in ${file}`);
  }

  // Check the initial project section independently of the directory and expanded list.
  const initial = html.split('id="projects"')[1].split('<ul id="more"')[0];
  const direct = values(initial, /<a\s[^>]*?href="([^"]+)"/g);
  assert.deepEqual(direct, highlights.map(p => local(...p.href)), file);
  for (const url of [
    'https://www.parapathology.com/', 'https://www.patolojinotlari.com/',
    'https://www.patolojiatlasi.com/', 'https://www.histopathologyatlas.com/',
    'https://www.serdarbalci.com/ClinicoPathJamoviModule/', 'https://www.youtube.com/@SERDARBALCIMD',
    siteURL(local('atolye/en/', 'atolye/')), siteURL(local('eyeballing/en/', 'gozkarari/tr/')),
    siteURL(local('ai-workshop/en/', 'yapayzeka/tr/')),
  ]) {
    assert.ok(direct.includes(url), `Missing direct link to ${url} in ${file}`);
  }
  const directory = html.split('id="directory"')[1]?.split('</section>')[0];
  assert.ok(directory && directory.includes('id="public"'), file);
  const expected = publicSites.flatMap(([, , en, tr]) => {
    const primary = siteURL(local(en, tr));
    if (!tr || new URL(siteURL(en)).host === new URL(siteURL(tr)).host) return [primary];
    return [primary, siteURL(local(tr, en))];
  });
  const actual = values(directory, /<a\s[^>]*?href="([^"]+)"/g);
  assert.equal(new Set(actual).size, actual.length, `Duplicate site URL in ${file}`);
  assert.deepEqual(actual, expected, `Unexpected directory destinations in ${file}`);

  // Include alternate hosts and searchable metadata, even when a link is hidden.
  const allowedHosts = new Set(['www.patoloji.dev', ...expected.map(url => new URL(url).host)]);
  for (const host of html.match(/[a-z0-9-]+\.patoloji\.dev/gi) ?? []) {
    assert.ok(allowedHosts.has(host), `Unlisted site in ${file}`);
  }
  assert.doesNotMatch(html, /#private\b|id="private"|Private sites|Özel siteler/i);
}
const css = existsSync(new URL('site.css', root)) ? read('site.css') : '';
for (const url of values(css, /url\(\s*["']?([^"')\s]+)/g)) {
  if (!url.startsWith('data:')) assets.add(url);
}
const missing = [...assets].filter(file => !existsSync(new URL(file, root)));
assert.deepEqual(missing, [], 'Missing local assets');
console.log(`Both languages passed. Checked ${assets.size} assets, ${highlights.length} highlights, ${more.length} additional links and ${publicSites.length} directory entries per page.`);
