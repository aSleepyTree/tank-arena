#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { ratedWorlds, runRatedDuels } from './rated_duels.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MANIFEST = JSON.parse(readFileSync(new URL('./bots_manifest.json', import.meta.url), 'utf8'));
const RATINGS = JSON.parse(readFileSync(new URL('./docs/elo-v1.1.0.json', import.meta.url), 'utf8'));

function buildBotIndex() {
  const map = new Map();
  for (const grp of ['champions', 'baselines', 'llm_v1', 'llm_v2', 'ood_anchors']) {
    for (const b of MANIFEST[grp] || []) {
      const entry = { ...b, group: grp };
      map.set(b.id, entry);
      if (b.alias) map.set(b.alias, entry);
    }
  }
  for (const { standings } of Object.values(RATINGS)) {
    for (const entry of standings) {
      if (!map.has(entry.id)) map.set(entry.id, entry);
      if (!map.has(entry.runId)) map.set(entry.runId, entry);
    }
  }
  return map;
}

function resolveBotPath(spec, botIndex) {
  if (botIndex.has(spec)) return resolve(ROOT, botIndex.get(spec).file);
  const abs = resolve(process.cwd(), spec);
  if (existsSync(abs)) return abs;
  const relRoot = resolve(ROOT, spec);
  if (existsSync(relRoot)) return relRoot;
  throw new Error(`Bot not found: "${spec}".`);
}

function fitAnchoredElo(anchorRows, prior = 0.5) {
  const scale = 400 / Math.LN10;
  let theta = anchorRows.reduce((a, r) => a + r.elo, 0) / anchorRows.length;
  for (let it = 0; it < 100; it++) {
    let grad = 0, hess = 0;
    for (const r of anchorRows) {
      const n = r.g + 2 * prior;
      const sc = r.w + 0.5 * r.d + prior;
      const p = 1 / (1 + Math.pow(10, (r.elo - theta) / 400));
      grad += sc - n * p;
      hess += n * p * (1 - p) / scale;
    }
    if (hess <= 1e-12) break;
    const step = Math.max(-80, Math.min(80, grad / hess));
    theta += step;
    if (Math.abs(step) < 1e-6) break;
  }
  let info = 0;
  for (const r of anchorRows) {
    const n = r.g + 2 * prior;
    const p = 1 / (1 + Math.pow(10, (r.elo - theta) / 400));
    info += n * p * (1 - p);
  }
  return { elo: theta, ci95: info > 0 ? 1.96 * scale / Math.sqrt(info) : 999 };
}

const args = { engine: 'v1', bot: 'example_my_bot', games: null, workers: 4, seed: 300001 };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--help' || argv[i] === '-h') {
    console.log(`Pure-CPU Anchored Elo Evaluator
Usage: node run_elo.mjs --engine <v1|v2|ood> --bot <id|path> [--games <perAnchor>] [--workers <W>] [--seed <S>]`);
    process.exit(0);
  }
  if (argv[i].startsWith('--') && i + 1 < argv.length) {
    const k = argv[i].slice(2), v = argv[++i];
    args[k] = ['games', 'workers', 'seed'].includes(k) ? Number(v) : v;
  }
}
if (!Object.hasOwn(RATINGS, args.engine)) throw new Error(`Unknown engine "${args.engine}" (use v1, v2, or ood).`);
const report = RATINGS[args.engine];
const worlds = await ratedWorlds(args.engine);
const gamesPerWorldSet = 2 * worlds.length;
args.games ??= args.engine === 'ood' ? gamesPerWorldSet : 12;
if (!Number.isSafeInteger(args.workers) || args.workers < 1) throw new Error('--workers must be a positive integer.');
if (!Number.isSafeInteger(args.seed)) throw new Error('--seed must be an integer.');
if (!Number.isSafeInteger(args.games) || args.games < 2 || args.games % gamesPerWorldSet !== 0) {
  throw new Error(`--games must be a positive multiple of ${gamesPerWorldSet} to pair both sides in every world.`);
}

const botIndex = buildBotIndex();
const candPath = resolveBotPath(args.bot, botIndex);
const ladder = report.standings.filter(a => resolveBotPath(a.id, botIndex) !== candPath);
const jobs = [];
for (let game = 0; game < args.games; game += 2) {
  const worldIndex = (game / 2) % worlds.length;
  const map = Math.floor(game / gamesPerWorldSet);
  const seed = args.seed + worldIndex * 1009 + map * 37;
  for (const anchor of ladder) {
    const ancPath = resolveBotPath(anchor.id, botIndex);
    for (const swap of [false, true]) {
      jobs.push({ anchorId: anchor.id, ancPath, candPath, swap, seed, world: worlds[worldIndex] });
    }
  }
}
const t0 = performance.now();
const { rows, nWorkers } = await runRatedDuels(args.engine, jobs, args.workers, { measureTiming: true });
const wallSec = ((performance.now() - t0) / 1000).toFixed(2);

const statsMap = Object.fromEntries(ladder.map((a) => [a.id, { id: a.id, elo: a.elo, g: 0, w: 0, l: 0, d: 0, sk: 0 }]));
let totMs = 0, totTicks = 0;
for (const r of rows) {
  const s = statsMap[r.anchorId];
  s.g++; if (r.win === 'cand') s.w++; else if (r.win === 'anc') s.l++; else s.d++;
  s.sk += r.sk; totMs += r.ms; totTicks += r.ticks;
}
const anchorRows = ladder.map((a) => statsMap[a.id]);
const fit = fitAnchoredElo(anchorRows);
const totG = rows.length, totW = anchorRows.reduce((a, r) => a + r.w, 0), totD = anchorRows.reduce((a, r) => a + r.d, 0), totSk = anchorRows.reduce((a, r) => a + r.sk, 0);

console.log(`\n=== ANCHORED ELO REPORT [${args.engine.toUpperCase()}] (${totG} games, ${nWorkers} CPU workers, ${wallSec}s) ===`);
console.log(`  Candidate : ${args.bot}`);
console.log(`  Scale     : v${report.version}, ${worlds.length} world configuration(s), ladder mean 1500.`);
console.log(`  Est. Elo  : ${fit.elo.toFixed(1)} ± ${fit.ci95.toFixed(1)} (95% CI) | Overall Score: ${(100 * (totW + 0.5 * totD) / totG).toFixed(1)}% | SK: ${(100 * totSk / totG).toFixed(1)}% | Mean: ${(totMs / Math.max(1, totTicks)).toFixed(2)} ms/t`);
console.log('\n  Anchor Breakdown:');
for (const r of anchorRows) {
  const sc = (100 * (r.w + 0.5 * r.d) / r.g).toFixed(1);
  console.log(`    vs ${botIndex.get(r.id)?.alias?.padEnd(22) ?? r.id.padEnd(22)} (Elo ${r.elo.toFixed(1).padStart(6)}): ${sc.padStart(5)}% (W${r.w}/L${r.l}/D${r.d}, SK=${r.sk})`);
}
