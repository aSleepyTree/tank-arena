import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const sources = {
  v1: ['engines/v1/game.js', 'TankTroubleGame', 'BOT_HELPERS'],
  v2: ['engines/v2/game_v2.js', 'TankTroubleV2Game', 'BOT_HELPERS_V2'],
  ood: ['engines/ood/unitank_game.js', 'UniTankGame', 'UNITANK_HELPERS'],
};

export async function ratedWorlds(engine) {
  if (engine !== 'ood') return [null];
  const { PRESETS } = await import('./engines/ood/spec.js');
  const names = [
    'OOD_ICE_FAST', 'OOD_HEAVY_BOUNCE', 'OOD_RICOCHET_TURBO', 'OOD_RECOIL_POWERUPS',
    'OOD_LETHAL_WALL', 'OOD_BOUNCE_WALL', 'OOD_XLAND_ZONES',
  ];
  const mocks = JSON.parse(readFileSync(new URL('./engines/ood/mock_ood_worlds.json', import.meta.url), 'utf8'));
  return [
    ...names.map(name => ({ name, overrides: PRESETS[name] })),
    ...Object.values(mocks).flatMap(group => Object.entries(group).map(([name, overrides]) => ({ name, overrides }))),
  ];
}

export async function runRatedDuels(engine, jobs, maxWorkers, { measureTiming = false } = {}) {
  const nWorkers = Math.min(maxWorkers, os.availableParallelism?.() ?? os.cpus().length, jobs.length);
  if (nWorkers < 1) throw new Error('A rated run needs at least one match.');
  const buckets = Array.from({ length: nWorkers }, () => []);
  jobs.forEach((job, index) => buckets[index % nWorkers].push(job));
  const rows = await Promise.all(buckets.map(group => new Promise((resolve, reject) => {
    let transferred = false;
    const runner = new Worker(new URL(import.meta.url), { workerData: { engine, jobs: group, measureTiming } });
    runner.once('message', result => { transferred = true; resolve(result); });
    runner.once('error', reject);
    runner.once('exit', code => {
      if (!transferred) reject(new Error(`Rated worker exited before returning results (${code}).`));
    });
  })));
  return { rows: rows.flat(), nWorkers };
}

if (!isMainThread) {
  const { engine, jobs, measureTiming } = workerData;
  const [path, gameClass, helperName] = sources[engine];
  const module = await import(pathToFileURL(root + path).href);
  const Game = module[gameClass], helpers = module[helperName];
  const blind = engine === 'ood';
  const maxRoundTime = blind ? 30 : 40;
  const settings = { maxRoundTime, recordEvents: false };
  const bots = new Map();
  async function loadBot(path) {
    if (!bots.has(path)) bots.set(path, (await import(pathToFileURL(path).href)).default);
    return bots.get(path).create();
  }

  const out = [];
  for (const job of jobs) {
    const [candidate, anchor] = await Promise.all([loadBot(job.candPath), loadBot(job.ancPath)]);
    const slot = job.swap ? 'green' : 'red';
    const other = job.swap ? 'red' : 'green';
    const options = blind ? { spec: job.world.overrides, hideConfig: true } : { enablePowerups: false };
    const game = new Game({ ...settings, ...options, seed: job.seed });
    let ms = 0, ticks = 0;
    while (!game.roundOver && game.tick < maxRoundTime * 60) {
      const s = blind ? game.getBotState(slot, { blind: true }) : game.getBotState(slot);
      const a = blind ? game.getBotState(other, { blind: true }) : game.getBotState(other);
      const start = measureTiming ? performance.now() : 0;
      let cmd, opponent;
      try {
        cmd = candidate.decide(s, helpers);
        if (measureTiming && game.tick > 0) { ms += performance.now() - start; ticks++; }
        opponent = anchor.decide(a, helpers);
      } catch (error) {
        throw new Error(`Bot error at seed ${job.seed}, world ${job.world?.name ?? engine}, tick ${game.tick}, ${job.candPath} vs ${job.ancPath}.`, { cause: error });
      }
      game.step({ [slot]: cmd, [other]: opponent });
    }
    out.push({
      anchorId: job.anchorId,
      win: game.winner === slot ? 'cand' : game.winner === other ? 'anc' : 'draw',
      sk: Number(Boolean(game.stats[slot]?.selfKilled)),
      ms, ticks,
    });
  }
  parentPort.postMessage(out);
}
