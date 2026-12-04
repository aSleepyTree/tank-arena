#!/usr/bin/env node
// Pure-CPU Anchored Elo Evaluator (Fixed-Anchor 1D Bradley-Terry MLE + 95% CI)
// Evaluates ANY candidate bot against the curated calibrated anchor ladder for V1 / V2 / OOD.
// Usage:
//   node run_elo.mjs --engine v1  --bot ./bots/example_my_bot.js --games 12 --workers 4
//   node run_elo.mjs --engine v2  --bot v2_fast                  --games 12 --workers 4
//   node run_elo.mjs --engine ood --bot ood_fast                 --games 16 --workers 4

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import os from 'node:os';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MANIFEST = JSON.parse(readFileSync(resolve(ROOT, 'bots_manifest.json'), 'utf8'));
const MOCK_WORLDS = JSON.parse(readFileSync(resolve(ROOT, 'engines/ood/mock_ood_worlds.json'), 'utf8'));

// Default calibrated anchor ladders per engine
const ANCHOR_LADDERS = {
  v1: [
    { id: 'v1_fast',       elo: 2427.9 },
    { id: 'alphatank_ego', elo: 2225.0 },
    { id: 'llm_v1_t1_a',   elo: 2079.1 },
    { id: 'llm_v1_t1_c',   elo: 1954.7 },
    { id: 'pro_tactician', elo: 1868.9 },
    { id: 'llm_v1_t2_a',   elo: 1722.0 },
    { id: 'llm_v1_t2_c',   elo: 1502.4 },
    { id: 'llm_v1_t3_b',   elo: 1159.1 },
  ],
  v2: [
    { id: 'v2_fast',       elo: MANIFEST.champions.find(bot => bot.id === 'v2_fast').elo },
    { id: 'llm_v2_t1_a',   elo: 1791.3 },
    { id: 'llm_v2_t1_b',   elo: 1734.5 },
    { id: 'llm_v2_t1_c',   elo: 1704.6 },
    { id: 'llm_v2_t2_c',   elo: 1400.1 },
    { id: 'llm_v2_t2_d',   elo: 1262.4 },
  ],
  ood: [
    { id: 'ood_clean',     elo: 2269.5 },
    { id: 'ut_v43_u3',     elo: 2176.8 },
    { id: 'ut_v4_u1',      elo: 2011.2 },
  ],
};

function buildBotIndex() {
  const map = new Map();
  for (const grp of ['champions', 'baselines', 'llm_v1', 'llm_v2', 'ood_anchors']) {
    for (const b of MANIFEST[grp] || []) {
      const entry = { ...b, group: grp };
      map.set(b.id, entry);
      if (b.alias) map.set(b.alias, entry);
    }
  }
  map.set('example_my_bot', { id: 'example_my_bot', group: 'example', file: 'bots/example_my_bot.js' });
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

function shuffleDeterministic(arr, seed = 20261202) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fitAnchoredElo(anchorRows, prior = 0.05) {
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

if (isMainThread) {
  const args = { engine: 'v1', bot: 'example_my_bot', games: 10, workers: 4, seed: 300001 };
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
  for (const key of ['games', 'workers']) {
    if (!Number.isSafeInteger(args[key]) || args[key] < 1) throw new Error(`--${key} must be a positive integer.`);
  }
  if (!Number.isSafeInteger(args.seed)) throw new Error('--seed must be an integer.');
  const botIndex = buildBotIndex();
  const candPath = resolveBotPath(args.bot, botIndex);
  if (!Object.hasOwn(ANCHOR_LADDERS, args.engine)) throw new Error(`Unknown engine "${args.engine}" (use v1, v2, or ood).`);
  const ladder = ANCHOR_LADDERS[args.engine].filter((a) => resolveBotPath(a.id, botIndex) !== candPath);

  const oodWorlds = Object.entries(MOCK_WORLDS.MOCK_OOD_V1).map(([name, overrides]) => ({ name, overrides }));
  const worlds = args.engine === 'ood' ? oodWorlds : [null];
  const jobs = [];
  for (let ai = 0; ai < ladder.length; ai++) {
    const anc = ladder[ai];
    const ancPath = resolveBotPath(anc.id, botIndex);
    for (let g = 0; g < args.games; g++) {
      const worldIndex = g % worlds.length;
      const worldCycle = Math.floor(g / worlds.length);
      jobs.push({
        anchorId: anc.id, ancPath, swap: (worldIndex + worldCycle) % 2 === 1,
        seed: args.seed + ai * 1000 + g * 37, world: worlds[worldIndex],
      });
    }
  }
  shuffleDeterministic(jobs, args.seed);

  const nWorkers = Math.max(1, Math.min(args.workers || 1, os.cpus().length, jobs.length));
  const buckets = Array.from({ length: nWorkers }, () => []);
  jobs.forEach((j, i) => buckets[i % nWorkers].push(j));

  const t0 = performance.now();
  const rows = [];
  await new Promise((res, rej) => {
    let done = 0;
    for (let w = 0; w < nWorkers; w++) {
      if (!buckets[w].length) { if (++done === nWorkers) res(); continue; }
      const worker = new Worker(new URL(import.meta.url), {
        workerData: { engine: args.engine, candPath, jobs: buckets[w] },
      });
      worker.on('message', (msg) => { rows.push(...msg); if (++done === nWorkers) res(); });
      worker.on('error', rej);
    }
  });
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
  console.log('  Scale     : Provisional. Anchor ratings are from the previous physics version.');
  console.log(`  Est. Elo  : ${fit.elo.toFixed(1)} ± ${fit.ci95.toFixed(1)} (95% CI) | Overall Score: ${(100 * (totW + 0.5 * totD) / totG).toFixed(1)}% | SK: ${(100 * totSk / totG).toFixed(1)}% | Mean: ${(totMs / Math.max(1, totTicks)).toFixed(2)} ms/t`);
  console.log('\n  Anchor Breakdown:');
  for (const r of anchorRows) {
    const sc = (100 * (r.w + 0.5 * r.d) / r.g).toFixed(1);
    console.log(`    vs ${r.id.padEnd(22)} (Elo ${r.elo.toFixed(1).padStart(6)}): ${sc.padStart(5)}% (W${r.w}/L${r.l}/D${r.d}, SK=${r.sk})`);
  }
} else {
  const { engine, candPath, jobs } = workerData;
  const candMod = (await import(pathToFileURL(candPath).href)).default;
  const ancCache = new Map();
  let GameCls, helpers, maxTicks = 2400;
  if (engine === 'v1') {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/v1/game.js')).href);
    GameCls = m.TankTroubleGame; helpers = m.BOT_HELPERS;
  } else if (engine === 'v2') {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/v2/game_v2.js')).href);
    GameCls = m.TankTroubleV2Game; helpers = m.BOT_HELPERS_V2;
  } else {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/ood/unitank_game.js')).href);
    GameCls = m.UniTankGame; helpers = m.UNITANK_HELPERS; maxTicks = 1800;
  }

  const out = [];
  for (const job of jobs) {
    if (!ancCache.has(job.ancPath)) ancCache.set(job.ancPath, (await import(pathToFileURL(job.ancPath).href)).default);
    const bC = candMod.create(), bA = ancCache.get(job.ancPath).create();
    const slC = job.swap ? 'green' : 'red', slA = job.swap ? 'red' : 'green';
    const g = engine === 'v1'
      ? new GameCls({ seed: job.seed, enablePowerups: false, maxRoundTime: 40, recordEvents: false })
      : engine === 'v2'
        ? new GameCls({ seed: job.seed, maxRoundTime: 40, recordEvents: false })
        : new GameCls({ spec: job.world.overrides, seed: job.seed, hideConfig: true, maxRoundTime: 30, recordEvents: false });
    let ms = 0, ticks = 0;
    const blind = engine === 'ood';
    while (!g.roundOver && g.tick < maxTicks) {
      const sC = blind ? g.getBotState(slC, { blind: true }) : g.getBotState(slC);
      const sA = blind ? g.getBotState(slA, { blind: true }) : g.getBotState(slA);
      const t0 = performance.now();
      const cC = bC.decide(sC, helpers);
      if (g.tick > 0) { ms += performance.now() - t0; ticks++; }
      const cA = bA.decide(sA, helpers);
      g.step({ [slC]: cC, [slA]: cA });
    }
    const win = g.winner === slC ? 'cand' : (g.winner === slA ? 'anc' : 'draw');
    out.push({ anchorId: job.anchorId, win, sk: g.stats?.[slC]?.selfKilled ? 1 : 0, ms, ticks });
  }
  parentPort.postMessage(out);
}
