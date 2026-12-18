#!/usr/bin/env node
/**
 * Export one edition as a static web app into dist/<edition>/, then check which card pictures and clips it contains.
 *
 * Usage: node scripts/build-web.mjs <personal|commercial>
 *
 * The check compares file contents, so it holds whatever names the bundler gives the files. It fails when a
 * commercial build contains an uncleared file (clips and their posters included), or when any build is missing a file it should have.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import editions from '../edition.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const edition = editions.getEdition(process.argv[2]);
const outDir = path.join(root, 'dist', edition);

fs.rmSync(outDir, { recursive: true, force: true });
const expo = spawnSync(
  process.execPath,
  [path.join(root, 'node_modules/expo/bin/cli'), 'export', '--platform', 'web', '--output-dir', path.join('dist', edition)],
  { cwd: root, stdio: 'inherit', env: { ...process.env, HEYBUDDY_EDITION: edition } },
);
if (expo.status !== 0) process.exit(expo.status ?? 1);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name));
const hash = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

const built = new Set(walk(outDir).map(hash));
const pictures = walk(editions.CARDS_DIR).filter((f) => path.basename(f) !== 'manifest.ts');
const allowed = pictures.filter((f) => editions.isPictureAllowed(f, edition));
const heldBack = pictures.filter((f) => !allowed.includes(f));
const problems = [
  ...allowed.filter((f) => !built.has(hash(f))).map((f) => `missing from the build: ${path.relative(root, f)}`),
  ...heldBack.filter((f) => built.has(hash(f))).map((f) => `must not be in the build: ${path.relative(root, f)}`),
];
if (problems.length) {
  console.error(`\n${edition} edition: picture and clip check FAILED\n${problems.join('\n')}`);
  fs.rmSync(outDir, { recursive: true, force: true }); // never leave a bad build around to be shipped
  process.exit(1);
}
const count = (files) => {
  const clips = files.filter((f) => /\.(mp4|webm)$/.test(f)).length;
  return `${files.length - clips} pictures and ${clips} clips`;
};
console.log(`\n${edition} edition: ${count(allowed)} included, ${count(heldBack)} left out. Built in dist/${edition}/`);
