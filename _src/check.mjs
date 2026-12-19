// Offline smoke test for the generated, unminified static pages. Run after build.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicSites, siteURL, featured, resources } from './sites.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const assets = new Set();
const entries = resources.flatMap(group => group.links);
const values = (text, pattern) => Array.from(text.matchAll(pattern), m => m[1]);
assert.equal(read('CNAME').trim(), 'www.patoloji.dev');
assets.add('media/3d/viewer.js');
assets.add('media/3d/three-license.txt');
for (const { image } of featured) {
  const path = 'media/3d/' + image + '.js';
  assets.add(path);
  const source = read(path);
  const data = source.match(/^\(window\.patolojiModels \?\?= \{\}\)\.(\w+) = "([A-Za-z0-9+/=]+)";\s*$/);
  assert.equal(data?.[1], image, 'Incorrect model wrapper for ' + path);
  const glb = gunzipSync(Buffer.from(data[2], 'base64'));
  assert.equal(glb.toString('ascii', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(8), glb.length);
  const model = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
  assert.ok(model.meshes?.length, path);
  assert.ok([...model.buffers, ...(model.images ?? [])].every(item => !item.uri), path);
}

for (const [lang, file] of [['en', 'index.html'], ['tr', 'tr.html']]) {
  const html = read(file);
  assert.ok(html.includes(`<html lang="${lang}">`), file);
  assert.doesNotMatch(html, /cloudflareaccess\.com|\/cdn-cgi\/access\/|[?&](?:token|redirect_uri)=/i);

  const ids = values(html, /\sid="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, `Duplicate id in ${file}`);
  for (const ref of values(html, /(?:\shref="#|\saria-(?:labelledby|describedby|controls)=")([^"]*)"/g)) {
    assert.ok(ids.includes(ref), `Missing anchor or symbol #${ref} in ${file}`);
  }
  for (const ref of values(html, /\s(?:data-src|src|href)="([^"#]+)"/g)) {
    if (!ref.startsWith('https://')) assets.add(ref);
  }
  const links = values(html, /<a\s[^>]*?href="([^"]+)"/g);
  const local = (en, tr) => lang === 'tr' && tr ? tr : en;
  const home = 'https://www.serdarbalci.com/';
  assert.equal(links.filter(url => url === home).length, 1);
  assert.ok(html.split('<footer>')[1]?.includes(`href="${home}"`));
  assert.doesNotMatch(html, /#about\b|class="profiles"|orcid\.org|linkedin\.com|youtube\.com\/@|\/(?:cv|links)\/"|github\.com\/[^/"]+\/?"/i);
  assert.doesNotMatch(html.split('<footer>')[0].replace(/href="[^"]*"/g, ''), /serdar|balc[ıi]/i);
  assert.ok(html.includes('<meta property="og:title" content="') && html.includes('<h1 id="topic">'));

  const featuredSection = html.split('id="projects"')[1].split('</section>')[0];
  const primary = values(featuredSection, /<a\s[^>]*?href="([^"]+)"/g);
  assert.deepEqual(primary, featured.map(p => local(...p.href)), file);
  assert.deepEqual(values(featuredSection, /data-model="([^"]+)"/g), featured.map(p => p.image));
  assert.doesNotMatch(featuredSection, /<a [^>]+>(?:(?!<\/a>)[\s\S])*<button/);
  assert.doesNotMatch(html, /<script [^>]*src="media\/3d\//, '3D must load only on request');
  assert.ok(html.includes('<dialog id="model-viewer"'));
  const directory = html.split('id="directory"')[1]?.split('</main>')[0];
  assert.ok(directory && directory.includes('id="public"'), file);
  const actual = values(directory, /<a\s[^>]*?href="([^"]+)"/g);
  const expected = entries.flatMap(({href}) => lang === 'tr' ? [...href].reverse() : href);
  assert.equal(new Set(actual).size, actual.length, `Duplicate directory URL in ${file}`);
  assert.deepEqual(actual, expected, `Unexpected directory links in ${file}`);
  assert.equal(values(directory, /class="(resource-link)"/g).length, entries.length);

  const cards = values(directory, /<a class="resource-link"[^>]*>([\s\S]*?)<\/a>/g);
  const pictures = new Set();
  for (const [i, entry] of entries.entries()) {
    const image = `media/${entry.image}.webp`;
    assert.ok(cards[i].includes(`src="${image}"`), `Missing thumbnail for ${entry.name[0]}`);
    assert.ok(entry.detail[lang === 'tr' ? 1 : 0]?.trim(), `Missing description for ${entry.name[0]}`);
    assert.ok(cards[i].includes(`>${local(...entry.detail)}</small>`), `Wrong description in ${file}`);
    pictures.add(image);
  }
  assert.equal(pictures.size, entries.length, 'Each directory entry needs a distinct image');
  assert.match(html, /<a class="website"[^>]*>\s*<img [^>]*>\s*<span>[^]*?<small>[^<]+<\/small><\/span>/);
  for (const url of [
    ...primary, 'https://www.parapathology.com/', 'https://www.patolojinotlari.com/',
    'https://www.patolojiatlasi.com/', 'https://www.histopathologyatlas.com/',
    'https://www.serdarbalci.com/ClinicoPathJamoviModule/',
    'https://www.youtube.com/channel/UCNETdP9kH4iOis3F4glLIMw',
    ...publicSites.flatMap(([, , en, tr]) => [en, tr].filter(Boolean).map(siteURL)),
  ]) {
    assert.ok(actual.includes(url), `Missing resource ${url} in ${file}`);
  }

  // Include alternate hosts and searchable metadata, even when a link is hidden.
  const allowedHosts = new Set(['www.patoloji.dev', ...publicSites.flatMap(([, , en, tr]) =>
    [en, tr].filter(Boolean).map(path => new URL(siteURL(path)).host))]);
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
console.log(`Both languages passed. Checked ${assets.size} assets, ${entries.length} resources in ${resources.length} groups and ${featured.length} highlights per page.`);
