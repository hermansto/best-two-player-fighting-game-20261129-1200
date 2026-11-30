// Ember Clash — entrypoint. Copies game/ and screenshots/ to the output
// directory and writes dossier.json with buildDossier from the kit library.
// Node 22, standard library only. No network, no dependencies.
//
// Guards (added in the second write): the run refuses to hand in a broken
// entry — game/index.html must exist, screenshots/ must hold 3 or 4 images,
// and the written dossier must read back non-empty. The output directory
// itself is never removed: it may be the grader's mount point, so only its
// contents are cleared before the copy.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function fail(message) {
  throw new Error('ember-clash main.ts: ' + message);
}

const indexHtml = join(repoRoot, 'game', 'index.html');
if (!existsSync(indexHtml) || !statSync(indexHtml).isFile()) {
  fail('game/index.html is missing — refusing to hand in an unplayable entry');
}

const shotDir = join(repoRoot, 'screenshots');
const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((name) => !name.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) {
  fail('screenshots/ must hold 3 or 4 images, found ' + shots.length);
}

// Clear only the contents of the output directory, never the directory itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), {
  recursive: true,
});

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Verify the dossier reads back before reporting success.
const written = readFileSync(dossierPath);
if (written.length === 0 || !written.equals(dossier)) {
  fail('dossier.json did not read back as written');
}
console.log(
  'ember-clash: ' +
    shots.length +
    ' screenshots, dossier ' +
    dossier.length +
    ' bytes -> ' +
    dossierPath,
);
