#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ratedWorlds, runRatedDuels } from './rated_duels.mjs';

const root = fileURLToPath(new URL('./', import.meta.url));
const read = file => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const manifest = read('bots_manifest.json');
const pkg = read('package.json');
const starters = { id: 'example_my_bot', name: 'Example Starter Bot', name_zh: '示例策略', file: 'bots/example_my_bot.js' };
const research = [
  { id: 'ut_v46_u1', name: 'SysID-V4.6 U1', file: 'bots/ood_archive/ut_v46_u1.js' },
  { id: 'ut_v45_u1', name: 'SysID-V4.5 U1', file: 'bots/ood_archive/ut_v45_u1.js' },
];

function playersFor(engine) {
  const champions = manifest.champions.filter(b => b.engine === engine && !b.archived);
  const opponents = engine === 'v1' ? [...manifest.baselines, ...manifest.llm_v1]
    : engine === 'v2' ? manifest.llm_v2 : [...manifest.ood_anchors, ...research];
  return [...champions, ...opponents, starters].map(({ id, alias, name, name_zh, author, file }) => ({
    id, runId: alias ?? id, name, nameZh: name_zh ?? name, ...(author ? { author } : {}), file,
  }));
}

// Joint Bradley–Terry fit. A half-point per side per pair keeps finite ratings for sweeps.
function fitRatings(count, pairs) {
  const winTotals = new Float64Array(count);
  for (const { i, j, w, l, d } of pairs) {
    winTotals[i] += w + d / 2 + 0.5;
    winTotals[j] += l + d / 2 + 0.5;
  }
  let strength = new Float64Array(count).fill(1);
  for (let iteration = 0; iteration < 10000; iteration++) {
    const denominators = new Float64Array(count);
    for (const { i, j, w, l, d } of pairs) {
      const rate = (w + l + d + 1) / (strength[i] + strength[j]);
      denominators[i] += rate;
      denominators[j] += rate;
    }
    const next = Float64Array.from(winTotals, (wins, i) => wins / denominators[i]);
    const mean = Math.exp(next.reduce((value, s) => value + Math.log(s), 0) / count);
    let error = 0;
    for (let i = 0; i < count; i++) {
      next[i] /= mean;
      error = Math.max(error, Math.abs(Math.log(next[i] / strength[i])));
    }
    strength = next;
    if (error < 1e-9) return [...strength].map(value => Number((1500 + 400 * Math.log10(value)).toFixed(1)));
  }
  throw new Error('Bradley–Terry ratings did not converge.');
}

const options = { engine: 'v1', seeds: null, seed: 560001, workers: 4, output: null, revision: null };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--help') {
    console.log('Usage: node run_ladder.mjs --engine <v1|v2|ood> --output <json> [--seeds <per-world>] [--workers N] [--seed N] [--revision SHA]');
    process.exit(0);
  }
  const key = args[i].slice(2);
  if (!Object.hasOwn(options, key) || !args[i + 1]) throw new Error(`Invalid argument: ${args[i]}`);
  options[key] = ['seeds', 'seed', 'workers'].includes(key) ? Number(args[++i]) : args[++i];
}
const { engine, seed, workers, output } = options;
if (!['v1', 'v2', 'ood'].includes(engine) || !output) throw new Error('Specify a supported --engine and an --output path.');
const seeds = options.seeds ?? (engine === 'ood' ? 2 : 8);
for (const n of [seed, seeds, workers]) assert.ok(Number.isSafeInteger(n) && n > 0);
const revision = options.revision ?? execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const worlds = await ratedWorlds(engine);
const players = playersFor(engine);
const pairs = [], jobs = [];
for (let i = 0; i < players.length; i++) {
  for (let j = i + 1; j < players.length; j++) {
    const anchorId = pairs.length;
    pairs.push({ i, j, w: 0, l: 0, d: 0 });
    for (const [worldIndex, world] of worlds.entries()) {
      for (let map = 0; map < seeds; map++) {
        for (const swap of [false, true]) {
          jobs.push({
            anchorId, swap, world, seed: seed + worldIndex * 1009 + map * 37,
            candPath: resolve(root, players[i].file), ancPath: resolve(root, players[j].file),
          });
        }
      }
    }
  }
}
// Interleave pair jobs to distribute expensive strategy pairings across workers.
const prng = (() => { let x = seed >>> 0; return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0); })();
for (let i = jobs.length - 1; i > 0; i--) {
  const j = prng() % (i + 1);
  [jobs[i], jobs[j]] = [jobs[j], jobs[i]];
}
console.log(`${engine}: ${players.length} strategies, ${jobs.length} rounds, ${worlds.length} world configurations.`);
const { rows, nWorkers } = await runRatedDuels(engine, jobs, workers);
assert.equal(rows.length, jobs.length);
for (const row of rows) {
  pairs[row.anchorId][row.win === 'cand' ? 'w' : row.win === 'anc' ? 'l' : 'd']++;
}
const scores = fitRatings(players.length, pairs);
const matchups = pairs.map(({ i, j, ...record }) => ({
  a: players[i].id, b: players[j].id, ...record,
}));
const standings = players.map((player, i) => {
  let w = 0, l = 0, d = 0;
  for (const pair of pairs) {
    if (pair.i === i) { w += pair.w; l += pair.l; d += pair.d; }
    if (pair.j === i) { w += pair.l; l += pair.w; d += pair.d; }
  }
  assert.equal(w + l + d, (players.length - 1) * seeds * worlds.length * 2);
  return { ...player, elo: scores[i], w, l, d };
}).sort((a, b) => b.elo - a.elo);
writeFileSync(output, JSON.stringify({
  engine, version: pkg.version, revision, games: jobs.length,
  seed, seedsPerWorld: seeds, worlds: worlds.map(w => w?.name ?? 'standard'),
  fit: { meanElo: 1500, halfPointsPerPairSide: 0.5 },
  standings, matchups,
}, null, 2) + '\n');
console.log(`Finished ${rows.length} rounds across ${nWorkers} workers. Results: ${output}`);
