// main.ts — hand-in program for Ember Clash (best-two-player-fighting-game-20261129-1200).
//
// What it does, in order:
//   1. Works out where this repository lives (the folder holding this file)
//      and where the grader wants the hand-in (MAKEFUN_OUTPUT_DIR, or /output).
//   2. Empties that output folder's *contents* only — the folder itself is
//      the grader's mount point and must never be removed.
//   3. Copies game/ and screenshots/ from the repository into the output.
//   4. Writes dossier.json there with buildDossier from vendor/makefun-game.ts.
//   5. Validates the hand-in before exiting: the dossier on disk must parse,
//      name the makefun/dossier/v1 schema, list exactly the screenshots that
//      were copied, and match a second buildDossier call byte for byte; the
//      copied game/index.html must be byte-identical to the repository's.
//      Any mismatch fails the run instead of handing in a broken entry.
//
// Node 22, standard library only. No network, no installs, no build step.

import { buildDossier } from "./vendor/makefun-game.ts";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  return "/output";
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function clearContentsOnly(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function countEntries(dir: string): number {
  let total = 0;
  const walk = (d: string): void => {
    for (const name of readdirSync(d)) {
      total += 1;
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
    }
  };
  walk(dir);
  return total;
}

function fail(message: string): never {
  throw new Error(`hand-in validation failed: ${message}`);
}

function validateHandIn(root: string, out: string, dossier: Uint8Array): void {
  // The copied entry point must be byte-identical to the repository's.
  const repoIndex = readFileSync(join(root, "game", "index.html"));
  const outIndex = readFileSync(join(out, "game", "index.html"));
  if (sha256(repoIndex) !== sha256(outIndex)) fail("game/index.html differs after copying");

  // The dossier on disk must be exactly the bytes buildDossier produced,
  // and a second build from the same output must agree with it.
  const onDisk = readFileSync(join(out, "dossier.json"));
  if (!onDisk.equals(Buffer.from(dossier))) fail("dossier.json on disk differs from the bytes just built");
  const rebuilt = buildDossier(out, DOSSIER_CAPS);
  if (!Buffer.from(rebuilt).equals(Buffer.from(dossier))) fail("dossier.json is not reproducible from the output");

  // The dossier must carry the schema and exactly the screenshots copied.
  const parsed = JSON.parse(onDisk.toString("utf8")) as { schema?: unknown; images?: { name: string }[] };
  if (parsed.schema !== "makefun/dossier/v1") fail(`dossier schema is ${String(parsed.schema)}`);
  const copiedShots = readdirSync(join(out, "screenshots"))
    .filter((n) => !n.startsWith("."))
    .sort();
  const listedShots = (parsed.images ?? []).map((i) => i.name).sort();
  if (copiedShots.length < 3 || copiedShots.length > 4) fail(`expected 3-4 screenshots, found ${copiedShots.length}`);
  if (JSON.stringify(copiedShots) !== JSON.stringify(listedShots)) {
    fail(`dossier lists ${listedShots.join(",")} but screenshots/ holds ${copiedShots.join(",")}`);
  }
}

function main(): void {
  const root = repoRoot();
  const out = outputDir();

  const gameDir = join(root, "game");
  const shotsDir = join(root, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) {
    throw new Error("game/index.html is missing from the repository");
  }
  if (!existsSync(shotsDir)) {
    throw new Error("screenshots/ is missing from the repository");
  }

  clearContentsOnly(out);
  cpSync(gameDir, join(out, "game"), { recursive: true });
  cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, "dossier.json"), dossier);
  validateHandIn(root, out, dossier);

  const shotCount = readdirSync(join(out, "screenshots")).filter((n) => !n.startsWith(".")).length;
  console.log(
    `Ember Clash handed in: ${countEntries(join(out, "game"))} game entries, ` +
      `${shotCount} screenshots, dossier.json ${dossier.length} bytes -> ${out}`,
  );
}

main();
