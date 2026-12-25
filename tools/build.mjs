// Cross-platform build (Windows, macOS, Linux; used by the GitHub Pages workflow).
//   node tools/build.mjs            bundle the page scripts, then copy the public site into _site/
//   node tools/build.mjs --no-bundle  copy only (uses the committed assets/js/dist)
// Only the files a visitor needs are copied, so docs, tools, research notes and JS source
// are never served. tools/build.cmd (double-click on Windows) still only re-bundles.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');

// Published ratings may only come from approved customer reviews. A demonstration review stops the build.
const { RATINGS, REVIEWS } = await import('../assets/js/data/ratings.js');
if (/demonstration|"demo"|sample customer/i.test(JSON.stringify([RATINGS, REVIEWS]))) throw new Error('assets/js/data/ratings.js holds demonstration reviews. Nothing was built.');
for (const [id, r] of Object.entries(RATINGS)) if (r.counts.reduce((a, b) => a + b, 0) !== (REVIEWS[id] || []).length) throw new Error(`The rating of ${id} does not match its reviews. Nothing was built.`);

if (!process.argv.includes('--no-bundle')) {
  const pages = readdirSync(join(root, 'assets/js/pages')).filter((f) => f.endsWith('.js')).map((f) => `assets/js/pages/${f}`);
  execSync(`npx --yes esbuild@0.24.0 ${pages.join(' ')} --bundle --format=iife --target=es2019 --minify --outdir=assets/js/dist`, { cwd: root, stdio: 'inherit' });
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of readdirSync(root)) if (f.endsWith('.html')) cpSync(join(root, f), join(out, f));
for (const dir of ['assets/css', 'assets/fonts', 'assets/img', 'assets/images', 'assets/videos', 'assets/js/dist']) {
  if (existsSync(join(root, dir))) cpSync(join(root, dir), join(out, dir), { recursive: true });
}

// Stamp the CSS and script addresses with a version, so returning visitors never mix a new page with old styles.
for (const f of readdirSync(out)) {
  if (!f.endsWith('.html')) continue;
  const html = readFileSync(join(out, f), 'utf8').replace(/(assets\/(?:css|js\/dist)\/[\w-]+\.(?:css|js))"/g, (_, path) =>
    `${path}?v=${createHash('sha256').update(readFileSync(join(out, path))).digest('hex').slice(0, 8)}"`);
  writeFileSync(join(out, f), html);
}

// Security headers file (used by hosts that support _headers; harmless elsewhere).
writeFileSync(join(out, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);

const count = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(d, e.name)) : 1), 0);
console.log(`Built _site/ with ${count(out)} files.`);
