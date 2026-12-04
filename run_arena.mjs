#!/usr/bin/env node
// Unified Pure-CPU Arena Runner (V1 Classic / V2 Inertia / 4-FFA / OOD 27-World Blind UniTank)
// Usage examples:
//   node run_arena.mjs --list
//   node run_arena.mjs --engine v1  --red v1_fast  --green llm_v1_t1_a --games 20 --workers 4
//   node run_arena.mjs --engine v2  --red v2_fast  --green llm_v2_t1_a --games 20 --workers 4
//   node run_arena.mjs --engine v1  --mode ffa --bots llm_v1_t1_c,llm_v1_t1_a,llm_v1_t1_e,llm_v1_t2_a --games 20 --workers 4
//   node run_arena.mjs --engine ood --world all_mock_v1 --red ood_fast --green ut_v43_u3 --games 16 --workers 4

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import os from 'node:os';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MANIFEST = JSON.parse(readFileSync(resolve(ROOT, 'bots_manifest.json'), 'utf8'));
const MOCK_WORLDS = JSON.parse(readFileSync(resolve(ROOT, 'engines/ood/mock_ood_worlds.json'), 'utf8'));
const OOD_PRESET_NAMES = [
  'OOD_ICE_FAST', 'OOD_HEAVY_BOUNCE', 'OOD_RICOCHET_TURBO',
  'OOD_RECOIL_POWERUPS', 'OOD_LETHAL_WALL', 'OOD_BOUNCE_WALL', 'OOD_XLAND_ZONES',
];
const FFA_SLOTS = ['red', 'green', 'blue', 'purple'];
const DEFAULT_MATCHES = {
  v1: { red: 'v1_fast', green: 'llm_v1_t1_a', ffa: 'llm_v1_t1_c,llm_v1_t1_a,llm_v1_t1_e,llm_v1_t2_a' },
  v2: { red: 'v2_fast', green: 'llm_v2_t1_a', ffa: 'llm_v2_t1_a,llm_v2_t1_b,llm_v2_t1_c,llm_v2_t2_c' },
  ood: { red: 'ood_fast', green: 'ut_v43_u3' },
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
  throw new Error(`Bot not found: "${spec}". Run "node run_arena.mjs --list" to see built-in bot IDs.`);
}

function resolveOodWorlds(worldArg, PRESETS) {
  const allMock = { ...MOCK_WORLDS.MOCK_OOD_V1, ...MOCK_WORLDS.MOCK_OOD_V2, ...MOCK_WORLDS.MOCK_OOD_V3 };
  if (!worldArg || worldArg === 'all_presets') return OOD_PRESET_NAMES.map((w) => ({ name: w, overrides: PRESETS[w] }));
  if (worldArg === 'all_mock_v1') return Object.entries(MOCK_WORLDS.MOCK_OOD_V1).map(([name, overrides]) => ({ name, overrides }));
  if (worldArg === 'all_mock_v2') return Object.entries(MOCK_WORLDS.MOCK_OOD_V2).map(([name, overrides]) => ({ name, overrides }));
  if (worldArg === 'all_mock_v3') return Object.entries(MOCK_WORLDS.MOCK_OOD_V3).map(([name, overrides]) => ({ name, overrides }));
  if (worldArg === 'all_27') {
    return [
      ...OOD_PRESET_NAMES.map((w) => ({ name: w, overrides: PRESETS[w] })),
      ...Object.entries(allMock).map(([name, overrides]) => ({ name, overrides })),
    ];
  }
  if (PRESETS[worldArg]) return [{ name: worldArg, overrides: PRESETS[worldArg] }];
  if (allMock[worldArg]) return [{ name: worldArg, overrides: allMock[worldArg] }];
  throw new Error(`Unknown OOD world "${worldArg}". Use --list to see all 27 worlds.`);
}

function parseArgs(argv) {
  const out = {
    engine: 'v1', mode: '1v1', world: 'all_presets',
    games: 10, workers: 1, seed: 100001, maxTicks: 2400, list: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--list' || a === '-l') out.list = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a.startsWith('--') && i + 1 < argv.length) {
      const k = a.slice(2), v = argv[++i];
      if (['games', 'workers', 'seed', 'maxTicks'].includes(k)) out[k] = Number(v);
      else out[k] = v;
    }
  }
  return out;
}

function quantile(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

if (isMainThread) {
  const args = parseArgs(process.argv.slice(2));
  const botIndex = buildBotIndex();

  if (args.help) {
    console.log(`Tank Trouble Arena — Pure-CPU Runner
Usage:
  node run_arena.mjs --list
  node run_arena.mjs --engine <v1|v2|ood> --red <id|path> --green <id|path> [options]
  node run_arena.mjs --engine <v1|v2> --mode ffa --bots <b1,b2,b3,b4> [options]

Options:
  --engine   v1 | v2 | ood                      (default: v1)
  --mode     1v1 | ffa                          (default: 1v1; ffa supports v1 & v2)
  --world    <preset|MOCK_name|all_presets|all_mock_v1|all_mock_v2|all_mock_v3|all_27>
  --red      1v1 Red bot ID or .js path         (defaults depend on engine)
  --green    1v1 Green bot ID or .js path       (defaults depend on engine)
  --bots     4-FFA comma-separated 4 bots       (defaults depend on engine)
  --games    Number of seat-balanced games      (default: 10)
  --workers  CPU worker threads                 (default: 1)
  --seed     Starting random seed               (default: 100001)`);
    process.exit(0);
  }

  if (args.list) {
    console.log('=== CHAMPIONS (Optimal Pure-CPU Search Bots) ===');
    for (const b of MANIFEST.champions) console.log(`  ${b.id.padEnd(14)} | eng=${b.engine.padEnd(3)} | Elo=${String(b.elo).padEnd(6)} | solo=${b.solo_ms}ms/t | ${b.file}`);
    console.log('\n=== NON-LLM BASELINES (Pure-JS RL & Rule) ===');
    for (const b of MANIFEST.baselines || []) console.log(`  ${b.id.padEnd(24)} | ${b.tier.padEnd(10)} | V1_Elo=${String(b.v1_elo).padStart(6)} | ${b.file}`);
    console.log('\n=== CLASSIC OPPONENTS (17 bots) ===');
    for (const b of MANIFEST.llm_v1) console.log(`  ${b.alias.padEnd(24)} | V1_Elo=${String(b.v1_elo).padStart(6)} | ${b.file}`);
    console.log('\n=== INERTIA OPPONENTS (11 bots) ===');
    for (const b of MANIFEST.llm_v2) console.log(`  ${b.alias.padEnd(24)} | V2_Elo=${String(b.v2_elo ?? '-').padStart(6)} | ${b.file}`);
    console.log('\n=== UNITANK REFERENCE OPPONENTS AND BOT TEMPLATE ===');
    for (const b of MANIFEST.ood_anchors) console.log(`  ${b.id.padEnd(24)} | anchor   | OOD_Elo=${String(b.ood_v1_elo).padStart(6)} | ${b.file}`);
    console.log(`  ${'example_my_bot'.padEnd(24)} | starter  | template       | bots/example_my_bot.js`);
    console.log('\n=== OOD WORLDS (27 total) ===');
    console.log('  all_presets (7) :', OOD_PRESET_NAMES.join(', '));
    console.log('  all_mock_v1 (8) :', Object.keys(MOCK_WORLDS.MOCK_OOD_V1).join(', '));
    console.log('  all_mock_v2 (8) :', Object.keys(MOCK_WORLDS.MOCK_OOD_V2).join(', '));
    console.log('  all_mock_v3 (4) :', Object.keys(MOCK_WORLDS.MOCK_OOD_V3).join(', '));
    process.exit(0);
  }

  if (!Object.hasOwn(DEFAULT_MATCHES, args.engine)) throw new Error('Engine must be v1, v2, or ood.');
  if (!['1v1', 'ffa'].includes(args.mode)) throw new Error('Mode must be 1v1 or ffa.');
  const defaults = DEFAULT_MATCHES[args.engine];
  args.red ??= defaults.red;
  args.green ??= defaults.green;
  args.bots ??= defaults.ffa;
  for (const key of ['games', 'workers', 'maxTicks']) {
    if (!Number.isSafeInteger(args[key]) || args[key] < 1) throw new Error(`--${key} must be a positive integer.`);
  }
  if (!Number.isSafeInteger(args.seed)) throw new Error('--seed must be an integer.');

  const maxTicks = args.engine === 'ood' && !process.argv.includes('--maxTicks') ? 1800 : args.maxTicks;
  const nWorkers = Math.max(1, Math.min(args.workers || 1, os.cpus().length, args.games));

  if (args.mode === 'ffa') {
    if (args.engine === 'ood') throw new Error('4-FFA mode supports --engine v1 or --engine v2.');
    const botSpecs = args.bots.split(',').map((s) => s.trim()).filter(Boolean);
    if (botSpecs.length !== 4) throw new Error(`4-FFA requires exactly 4 comma-separated bots, got ${botSpecs.length}.`);
    const botPaths = botSpecs.map((s) => resolveBotPath(s, botIndex));
    const jobs = Array.from({ length: args.games }, (_, i) => ({ idx: i, seed: args.seed + i * 41, rot: i % 4 }));
    const buckets = Array.from({ length: nWorkers }, () => []);
    jobs.forEach((j, idx) => buckets[idx % nWorkers].push(j));

    const t0 = performance.now();
    const rows = [];
    await new Promise((resolveDone, rejectDone) => {
      let done = 0;
      for (let w = 0; w < nWorkers; w++) {
        if (!buckets[w].length) { if (++done === nWorkers) resolveDone(); continue; }
        const worker = new Worker(new URL(import.meta.url), {
          workerData: { mode: 'ffa', engine: args.engine, botPaths, maxTicks, jobs: buckets[w] },
        });
        worker.on('message', (msg) => { rows.push(...msg); if (++done === nWorkers) resolveDone(); });
        worker.on('error', rejectDone);
      }
    });
    const wallSec = ((performance.now() - t0) / 1000).toFixed(2);
    const wins = [0, 0, 0, 0], sk = [0, 0, 0, 0], lats = [[], [], [], []];
    let draws = 0;
    for (const r of rows) {
      if (r.winIdx >= 0) wins[r.winIdx]++; else draws++;
      for (let i = 0; i < 4; i++) {
        sk[i] += r.sk[i];
        for (const x of r.lats[i]) lats[i].push(x);
      }
    }
    console.log(`\n=== 4-FFA RESULT [${args.engine.toUpperCase()}] (${rows.length} games, draws=${draws}, ${nWorkers} CPU workers, ${wallSec}s) ===`);
    for (let i = 0; i < 4; i++) {
      lats[i].sort((a, b) => a - b);
      const mean = lats[i].reduce((a, b) => a + b, 0) / Math.max(1, lats[i].length);
      console.log(`  P${i + 1} (${botSpecs[i].padEnd(22)}): 1st=${(100 * wins[i] / rows.length).toFixed(1).padStart(5)}% (${wins[i]}/${rows.length}) | SK=${(100 * sk[i] / rows.length).toFixed(1).padStart(4)}% | mean=${mean.toFixed(2)}ms p95=${quantile(lats[i], 0.95).toFixed(2)}ms`);
    }
    process.exit(0);
  }

  const { PRESETS } = await import(pathToFileURL(resolve(ROOT, 'engines/ood/spec.js')).href);
  const redPath = resolveBotPath(args.red, botIndex);
  const greenPath = resolveBotPath(args.green, botIndex);
  const worlds = args.engine === 'ood' ? resolveOodWorlds(args.world, PRESETS) : [{ name: args.engine.toUpperCase(), overrides: null }];

  const jobs = [];
  for (let i = 0; i < args.games; i++) {
    const worldIndex = i % worlds.length;
    const worldCycle = Math.floor(i / worlds.length);
    const swap = (worldIndex + worldCycle) % 2 === 1;
    jobs.push({ idx: i, seed: args.seed + i * 37, swap, world: worlds[worldIndex] });
  }
  const buckets = Array.from({ length: nWorkers }, () => []);
  jobs.forEach((j, idx) => buckets[idx % nWorkers].push(j));

  const t0 = performance.now();
  const rows = [];
  await new Promise((resolveDone, rejectDone) => {
    let done = 0;
    for (let w = 0; w < nWorkers; w++) {
      if (!buckets[w].length) { if (++done === nWorkers) resolveDone(); continue; }
      const worker = new Worker(new URL(import.meta.url), {
        workerData: { mode: '1v1', engine: args.engine, redPath, greenPath, maxTicks, jobs: buckets[w] },
      });
      worker.on('message', (msg) => { rows.push(...msg); if (++done === nWorkers) resolveDone(); });
      worker.on('error', rejectDone);
    }
  });
  const wallSec = ((performance.now() - t0) / 1000).toFixed(2);

  let wR = 0, wG = 0, d = 0, skR = 0, skG = 0;
  const latR = [], latG = [];
  for (const r of rows) {
    if (r.win === 'red') wR++; else if (r.win === 'green') wG++; else d++;
    skR += r.skR; skG += r.skG;
    for (const x of r.latR) latR.push(x);
    for (const x of r.latG) latG.push(x);
  }
  latR.sort((a, b) => a - b); latG.sort((a, b) => a - b);
  const meanR = latR.reduce((a, b) => a + b, 0) / Math.max(1, latR.length);
  const meanG = latG.reduce((a, b) => a + b, 0) / Math.max(1, latG.length);

  console.log(`\n=== MATCH RESULT [${args.engine.toUpperCase()}${args.engine === 'ood' ? ` / ${args.world}` : ''}] (${rows.length} games, ${nWorkers} CPU workers, ${wallSec}s) ===`);
  console.log(`  RED   (${args.red}): WR=${(100 * wR / rows.length).toFixed(1)}% (W${wR}/L${wG}/D${d}) | SK=${(100 * skR / rows.length).toFixed(1)}% | mean=${meanR.toFixed(2)}ms p95=${quantile(latR, 0.95).toFixed(2)}ms max=${quantile(latR, 1).toFixed(2)}ms`);
  console.log(`  GREEN (${args.green}): WR=${(100 * wG / rows.length).toFixed(1)}% (W${wG}/L${wR}/D${d}) | SK=${(100 * skG / rows.length).toFixed(1)}% | mean=${meanG.toFixed(2)}ms p95=${quantile(latG, 0.95).toFixed(2)}ms max=${quantile(latG, 1).toFixed(2)}ms`);
} else if (workerData.mode === 'ffa') {
  const { engine, botPaths, maxTicks, jobs } = workerData;
  const mods = await Promise.all(botPaths.map(async (p) => (await import(pathToFileURL(p).href)).default));
  let GameCls, helpers;
  if (engine === 'v1') {
    const ffa = await import(pathToFileURL(resolve(ROOT, 'engines/v1/game_ffa.js')).href);
    const gm = await import(pathToFileURL(resolve(ROOT, 'engines/v1/game.js')).href);
    GameCls = ffa.TankTroubleFFAGame; helpers = gm.BOT_HELPERS;
  } else {
    const ffa = await import(pathToFileURL(resolve(ROOT, 'engines/v2/game_v2_ffa.js')).href);
    const gm = await import(pathToFileURL(resolve(ROOT, 'engines/v2/game_v2.js')).href);
    GameCls = ffa.TankTroubleV2FFAGame; helpers = gm.BOT_HELPERS_V2;
  }
  const out = [];
  for (const job of jobs) {
    const g = new GameCls({ seed: job.seed, enablePowerups: false, maxRoundTime: 45, recordEvents: false });
    const insts = mods.map((m) => m.create());
    const slotOfBot = [0, 1, 2, 3].map((i) => FFA_SLOTS[(i + job.rot) % 4]);
    const lats = [[], [], [], []];
    while (!g.roundOver && g.tick < maxTicks) {
      const cmds = {};
      for (let i = 0; i < 4; i++) {
        const sl = slotOfBot[i];
        const st = g.getBotState(sl);
        const t0 = performance.now();
        cmds[sl] = insts[i].decide(st, helpers);
        if (g.tick > 0) lats[i].push(performance.now() - t0);
      }
      g.step(cmds);
    }
    const winIdx = slotOfBot.indexOf(g.winner);
    const sk = slotOfBot.map((sl) => (g.stats?.[sl]?.selfKilled ? 1 : 0));
    out.push({ winIdx, sk, lats });
  }
  parentPort.postMessage(out);
} else {
  const { engine, redPath, greenPath, maxTicks, jobs } = workerData;
  const redMod = (await import(pathToFileURL(redPath).href)).default;
  const greenMod = (await import(pathToFileURL(greenPath).href)).default;

  let GameCls, helpers;
  if (engine === 'v1') {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/v1/game.js')).href);
    GameCls = m.TankTroubleGame; helpers = m.BOT_HELPERS;
  } else if (engine === 'v2') {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/v2/game_v2.js')).href);
    GameCls = m.TankTroubleV2Game; helpers = m.BOT_HELPERS_V2;
  } else {
    const m = await import(pathToFileURL(resolve(ROOT, 'engines/ood/unitank_game.js')).href);
    GameCls = m.UniTankGame; helpers = m.UNITANK_HELPERS;
  }

  const out = [];
  for (const job of jobs) {
    const slotR = job.swap ? 'green' : 'red';
    const slotG = job.swap ? 'red' : 'green';
    const bR = redMod.create(), bG = greenMod.create();
    const g = engine === 'v1'
      ? new GameCls({ seed: job.seed, enablePowerups: false, maxRoundTime: 40, recordEvents: false })
      : engine === 'v2'
        ? new GameCls({ seed: job.seed, maxRoundTime: 40, recordEvents: false })
        : new GameCls({ spec: job.world.overrides, seed: job.seed, hideConfig: true, maxRoundTime: 30, recordEvents: false });

    const latR = [], latG = [];
    const blind = engine === 'ood';
    while (!g.roundOver && g.tick < maxTicks) {
      const sR = blind ? g.getBotState(slotR, { blind: true }) : g.getBotState(slotR);
      const sG = blind ? g.getBotState(slotG, { blind: true }) : g.getBotState(slotG);
      let t0 = performance.now();
      const cR = bR.decide(sR, helpers);
      if (g.tick > 0) latR.push(performance.now() - t0);
      t0 = performance.now();
      const cG = bG.decide(sG, helpers);
      if (g.tick > 0) latG.push(performance.now() - t0);
      g.step({ [slotR]: cR, [slotG]: cG });
    }
    const win = g.winner === slotR ? 'red' : (g.winner === slotG ? 'green' : 'draw');
    out.push({
      win,
      skR: g.stats?.[slotR]?.selfKilled ? 1 : 0,
      skG: g.stats?.[slotG]?.selfKilled ? 1 : 0,
      latR, latG,
    });
  }
  parentPort.postMessage(out);
}
