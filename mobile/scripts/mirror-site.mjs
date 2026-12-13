#!/usr/bin/env node
/*
 * Mirror static site assets into www/ so they ship bundled in the app.
 *
 * Usage:
 *   node scripts/mirror-site.mjs <sourceDir> [--out <wwwDir>]
 *   QP_SITE_DIR=<sourceDir> node scripts/mirror-site.mjs
 *
 * Safety properties:
 * - Local filesystem copy only. It never fetches the network, never reads
 *   environment secrets, and never calls any API.
 * - Allowlist of static-asset extensions; anything else is skipped.
 * - Denylist for secret-shaped filenames (.env*, *secret*, *key*, *.pem,
 *   keystores, credentials) even if the extension is allowlisted.
 * - The shell files www/index.html and www/app.js are preserved: a
 *   mirrored root index.html/app.js is skipped, not copied over them.
 * - Writes www/mirror-manifest.json (path, bytes, sha256) for review.
 *   The manifest is gitignored build output.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ALLOWED_EXT = new Set([
  '.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.txt', '.xml',
  '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.avif',
  '.woff', '.woff2', '.ttf', '.otf',
  '.mp3', '.ogg', '.wav', '.mp4', '.webm',
]);

const DENY_NAME = /(^\.env($|\.)|secret|credential|passwd|password|private[-_]?key|api[-_]?key|access[-_]?token|\.pem$|\.key$|\.keystore$|\.jks$|\.p12$)/i;
const DENY_DIR = new Set(['node_modules', '.git', '.wrangler', '.next', 'dist-server']);
const PRESERVE = new Set(['index.html', 'app.js']); // shell files at www root
const MAX_FILE_BYTES = 25 * 1024 * 1024;

function parseArgs(argv) {
  const args = { source: process.env.QP_SITE_DIR || '', out: '' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') args.out = argv[++i] || '';
    else if (!argv[i].startsWith('--') && !args.source) args.source = argv[i];
  }
  return args;
}

function walk(dir, base, out, copied, skipped) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    const rel = relative(base, abs);
    if (entry.isDirectory()) {
      if (DENY_DIR.has(entry.name) || entry.name.startsWith('.')) {
        skipped.push({ path: rel, reason: 'denied directory' });
        continue;
      }
      walk(abs, base, out, copied, skipped);
      continue;
    }
    if (!entry.isFile()) {
      skipped.push({ path: rel, reason: 'not a regular file' });
      continue;
    }
    if (DENY_NAME.test(entry.name)) {
      skipped.push({ path: rel, reason: 'secret-shaped filename' });
      continue;
    }
    if (!ALLOWED_EXT.has(extname(entry.name).toLowerCase())) {
      skipped.push({ path: rel, reason: 'extension not allowlisted' });
      continue;
    }
    if (!rel.includes(sep) && PRESERVE.has(rel)) {
      skipped.push({ path: rel, reason: 'shell file preserved' });
      continue;
    }
    const size = statSync(abs).size;
    if (size > MAX_FILE_BYTES) {
      skipped.push({ path: rel, reason: `over ${MAX_FILE_BYTES} bytes` });
      continue;
    }
    const dest = join(out, rel);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(abs, dest);
    const sha256 = createHash('sha256').update(readFileSync(dest)).digest('hex');
    copied.push({ path: rel.split(sep).join('/'), bytes: size, sha256 });
  }
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const args = parseArgs(process.argv.slice(2));
  if (!args.source) {
    console.error('Usage: node scripts/mirror-site.mjs <sourceDir> [--out <wwwDir>]');
    console.error('   or: QP_SITE_DIR=<sourceDir> node scripts/mirror-site.mjs');
    process.exit(2);
  }
  const source = resolve(args.source);
  const out = resolve(args.out || join(here, '..', 'www'));
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    console.error(`Source directory not found: ${source}`);
    process.exit(2);
  }
  if (source === out || out.startsWith(source + sep)) {
    console.error('Refusing: output www/ must not be inside the source directory.');
    process.exit(2);
  }
  mkdirSync(out, { recursive: true });
  const copied = [];
  const skipped = [];
  walk(source, source, out, copied, skipped);
  copied.sort((a, b) => a.path.localeCompare(b.path));
  writeFileSync(
    join(out, 'mirror-manifest.json'),
    JSON.stringify({ source, copied, skipped }, null, 2) + '\n',
  );
  console.log(`Mirrored ${copied.length} file(s) into ${out}; skipped ${skipped.length}.`);
  for (const s of skipped) console.log(`  skip ${s.path} (${s.reason})`);
}

main();
