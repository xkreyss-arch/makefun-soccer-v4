// COUNTER — make.fun entry program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ to the output directory and
// writes /output/dossier.json with the vendored make.fun library.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Rules the program itself must never break (grader-only failures in this
// series): paths resolve from import.meta.url, never from the working
// directory; argv is ignored — no argument means the default grader mode,
// never an error; the output directory itself is never removed, renamed
// or chmodded (only entries inside it are ever cleared).
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fresh output: clear only the entries INSIDE the output directory.
mkdirSync(out, { recursive: true });
for (const entry of ['game', 'screenshots', 'dossier.json']) {
  const target = join(out, entry);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`COUNTER: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
