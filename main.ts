import { readdir, mkdir, copyFile, writeFile, lstat, realpath, rm } from 'node:fs/promises';
import { dirname, resolve, sep, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/** Deterministic, offline staging entry for Node 22. The official kit owns dossier generation. */
const sourceRoot = dirname(fileURLToPath(import.meta.url));
const requestedRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(sourceRoot, 'dist'));
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const inside = (child, parent) => child === parent || child.startsWith(parent + sep);
async function canonicalTarget(path) {
  try { return await realpath(path); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const parent = dirname(path);
    if (parent === path) throw error;
    return join(await canonicalTarget(parent), path.slice(parent.length + 1));
  }
}
const canonicalSource = await realpath(sourceRoot);
const outputRoot = await canonicalTarget(requestedRoot);
if (inside(canonicalSource, outputRoot)) {
  throw new Error('Output directory cannot replace the source directory or any ancestor.');
}
for (const name of ['game', 'screenshots', 'vendor', '.git', '.agents', '.codex', '.aws']) {
  if (inside(outputRoot, join(canonicalSource, name))) {
    throw new Error(`Output directory overlaps protected source path: ${name}`);
  }
}
async function listFiles(root, prefix = '') {
  const names = (await readdir(join(root, prefix))).sort();
  const files = [];
  for (const name of names) {
    const local = join(prefix, name);
    const info = await lstat(join(root, local));
    if (info.isSymbolicLink()) throw new Error(`Source symlink is not allowed: ${local}`);
    if (info.isDirectory()) files.push(...await listFiles(root, local));
    else if (info.isFile()) files.push(local);
  }
  return files.sort();
}
// Read and validate all inputs before mutating output. Only these two folders are staged.
const staged = [];
for (const folder of ['game', 'screenshots']) {
  staged.push({ folder, files: await listFiles(join(canonicalSource, folder)) });
}
const shots = staged.find(item => item.folder === 'screenshots').files;
if (shots.length !== 4 || shots.some(file => !/\.jpg$/i.test(file))) {
  throw new Error('Exactly four JPG screenshots are required.');
}
for (const file of shots) {
  if ((await lstat(join(canonicalSource, 'screenshots', file))).size > caps.screenshots.max_bytes) {
    throw new Error(`Screenshot exceeds its size cap: ${file}`);
  }
}
await mkdir(outputRoot, { recursive: true });
for (const { folder, files } of staged) {
  const target = join(outputRoot, folder);
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  for (const file of files) {
    const destination = join(target, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join(canonicalSource, folder, file), destination);
  }
}
const dossier = buildDossier(outputRoot, caps);
await writeFile(join(outputRoot, 'dossier.json'), dossier);
console.log(`Staged ${staged.reduce((count, item) => count + item.files.length, 0)} files; dossier.json written.`);
