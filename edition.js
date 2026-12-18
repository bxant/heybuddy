/**
 * App editions: one codebase, two builds.
 *
 *   personal    the full edition: every deck and picture (the default)
 *   commercial  the open-art edition: the same app without any card picture that is not cleared for commercial use
 *
 * HEYBUDDY_EDITION selects the edition at build time. It is read only here, for metro.config.js. In the
 * open-art edition the bundler swaps each uncleared picture for src/lib/left-out-picture.js, so the file
 * never reaches the build and its card shows "Photo coming soon" (mediaFor in src/lib/card-media.ts).
 *
 * Clearance is the `commercial` flag on each entry of assets/cards/<deck>/manifest.ts. A file in assets/cards/
 * counts as cleared only if a manifest says so, so a forgotten flag leaves a picture out instead of shipping it.
 */
const fs = require('node:fs');
const path = require('node:path');

const EDITIONS = ['personal', 'commercial'];
const CARDS_DIR = path.join(__dirname, 'assets', 'cards');
const LEFT_OUT = path.join(__dirname, 'src', 'lib', 'left-out-picture.js');

/** @param {string} [name] */
function getEdition(name = process.env.HEYBUDDY_EDITION) {
  const edition = name || 'personal';
  if (!EDITIONS.includes(edition)) {
    throw new Error(`Unknown edition "${edition}"; use one of: ${EDITIONS.join(', ')}`);
  }
  return edition;
}

/** The files a manifest's text names, split by clearance. A file used by any uncleared entry is uncleared. */
function readClearance(manifestText) {
  const text = manifestText.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const requires = (s) => [...s.matchAll(/require\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
  const uncleared = new Set();
  const cleared = new Set();
  // Entries are flat objects: { type: ..., src: require(...), commercial: true }.
  const rest = text.replace(/\{[^{}]*\}/g, (entry) => {
    const into = /\bcommercial:\s*true\b/.test(entry) ? cleared : uncleared;
    for (const file of requires(entry)) into.add(file);
    return '';
  });
  for (const file of requires(rest)) uncleared.add(file);
  for (const file of uncleared) cleared.delete(file);
  return { cleared: [...cleared], uncleared: [...uncleared] };
}

/** May this file be bundled in this edition? Only files in assets/cards/ are ever held back. */
function isPictureAllowed(file, edition) {
  if (edition === 'personal') return true;
  const inCards = path.relative(CARDS_DIR, file);
  if (inCards.startsWith('..') || path.isAbsolute(inCards)) return true;
  const [deck, ...name] = inCards.split(path.sep);
  const manifest = path.join(CARDS_DIR, deck, 'manifest.ts');
  return fs.existsSync(manifest) && readClearance(fs.readFileSync(manifest, 'utf8')).cleared.includes(name.join('/'));
}

/** Metro config that leaves the edition's disallowed pictures out of the bundle. */
function withEditionPictures(config, edition) {
  if (edition === 'personal') return config;
  const next = config.resolver.resolveRequest;
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    const found = (next ?? context.resolveRequest)(context, moduleName, platform);
    if (found.type === 'assetFiles' && !found.filePaths.every((f) => isPictureAllowed(f, edition))) {
      return { type: 'sourceFile', filePath: LEFT_OUT };
    }
    return found;
  };
  return config;
}

module.exports = { CARDS_DIR, EDITIONS, getEdition, isPictureAllowed, readClearance, withEditionPictures };
