// Produce a single self-contained HTML file from the Vite build.
//
// A normal build references ./assets/*.js as an external ES module, which the
// browser refuses to fetch over file:// (CORS). Inlining the JS and CSS into
// one file makes it open by a plain double-click, like any .html, fully offline.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const dist = resolve(root, 'dist');

let html = readFileSync(resolve(dist, 'index.html'), 'utf8');

// Drop modulepreload hints (they'd point at now-inlined chunks).
html = html.replace(/\s*<link\b[^>]*\brel="modulepreload"[^>]*>/g, '');

// Inline external module scripts. Inline module content isn't fetched, so it
// runs fine from file://.
html = html.replace(/<script\b[^>]*\bsrc="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, rel) => {
  let js = readFileSync(resolve(dist, rel), 'utf8');
  js = js.replace(/<\/script>/gi, '<\\/script>'); // never break out of the tag
  return `<script type="module">\n${js}\n</script>`;
});

// Inline stylesheets.
html = html.replace(/<link\b[^>]*\bhref="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, rel) => {
  const css = readFileSync(resolve(dist, rel), 'utf8');
  return `<style>\n${css}\n</style>`;
});

if (/src="\.\/assets\//.test(html) || /href="\.\/assets\/[^"]+\.css"/.test(html)) {
  throw new Error('inline.mjs: some assets were not inlined — check dist/index.html');
}

const name = 'CGPA-Control.html';
writeFileSync(resolve(root, name), html);
writeFileSync(resolve(dist, name), html);
console.log(`Wrote self-contained ${name} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
console.log(' ->', resolve(root, name));
