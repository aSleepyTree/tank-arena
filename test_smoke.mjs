#!/usr/bin/env node
// Load every bundled bot and exercise all 27 OOD worlds.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TankTroubleGame, BOT_HELPERS } from './engines/v1/game.js';
import { TankTroubleV2Game, BOT_HELPERS_V2 } from './engines/v2/game_v2.js';
import { UniTankGame, UNITANK_HELPERS } from './engines/ood/unitank_game.js';
import { PRESETS, makeSpec } from './engines/ood/spec.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MANIFEST = JSON.parse(readFileSync(resolve(ROOT, 'bots_manifest.json'), 'utf8'));
const MOCK_WORLDS = JSON.parse(readFileSync(resolve(ROOT, 'engines/ood/mock_ood_worlds.json'), 'utf8'));

async function loadBot(rel) {
  const m = (await import(pathToFileURL(resolve(ROOT, rel)).href)).default;
  if (!m || typeof m.create !== 'function') throw new Error(`Invalid bot module: ${rel}`);
  return m;
}

const allBots = [
  ...MANIFEST.champions.map((b) => ({ ...b, grp: 'champion' })),
  ...(MANIFEST.baselines || []).map((b) => ({ ...b, grp: 'baseline', engine: b.engine || 'v1' })),
  ...MANIFEST.llm_v1.map((b) => ({ ...b, grp: 'llm_v1', engine: 'v1' })),
  ...MANIFEST.llm_v2.map((b) => ({ ...b, grp: 'llm_v2', engine: 'v2' })),
  ...MANIFEST.ood_anchors.map((b) => ({ ...b, grp: 'ood_anchor', engine: 'ood' })),
  { id: 'example_my_bot', grp: 'starter', engine: 'v1', file: 'bots/example_my_bot.js' },
];

const starter = await loadBot('bots/example_my_bot.js');
let passed = 0;

for (const b of allBots) {
  const mod = await loadBot(b.file);
  const inst = mod.create();
  const opp = starter.create();
  const eng = b.engine || 'v1';
  if (eng === 'v1') {
    const g = new TankTroubleGame({ seed: 101, enablePowerups: false, maxRoundTime: 10, recordEvents: false });
    for (let t = 0; t < 20 && !g.roundOver; t++) {
      g.step({ red: inst.decide(g.getBotState('red'), BOT_HELPERS), green: opp.decide(g.getBotState('green'), BOT_HELPERS) });
    }
  } else if (eng === 'v2') {
    const g = new TankTroubleV2Game({ seed: 101, maxRoundTime: 10, recordEvents: false });
    for (let t = 0; t < 20 && !g.roundOver; t++) {
      g.step({ red: inst.decide(g.getBotState('red'), BOT_HELPERS_V2), green: opp.decide(g.getBotState('green'), BOT_HELPERS_V2) });
    }
  } else {
    const g = new UniTankGame({ spec: PRESETS.OOD_ICE_FAST, seed: 101, hideConfig: true, maxRoundTime: 10, recordEvents: false });
    for (let t = 0; t < 20 && !g.roundOver; t++) {
      g.step({ red: inst.decide(g.getBotState('red', { blind: true }), UNITANK_HELPERS), green: opp.decide(g.getBotState('green', { blind: true }), UNITANK_HELPERS) });
    }
  }
  passed++;
}
console.log(`PASS bots smoke: ${passed}/${allBots.length} bots loaded & stepped 20 ticks cleanly!`);

// Verify all 27 OOD worlds with ood_fast
const oodFast = await loadBot('bots/champions/bot_ood_fast.js');
const presetNames = ['OOD_ICE_FAST', 'OOD_HEAVY_BOUNCE', 'OOD_RICOCHET_TURBO', 'OOD_RECOIL_POWERUPS', 'OOD_LETHAL_WALL', 'OOD_BOUNCE_WALL', 'OOD_XLAND_ZONES'];
const worlds = [
  ...presetNames.map((n) => [n, PRESETS[n]]),
  ...Object.entries(MOCK_WORLDS.MOCK_OOD_V1),
  ...Object.entries(MOCK_WORLDS.MOCK_OOD_V2),
  ...Object.entries(MOCK_WORLDS.MOCK_OOD_V3),
];
for (const [name, ov] of worlds) {
  const g = new UniTankGame({ spec: ov, seed: 202, hideConfig: true, maxRoundTime: 10, recordEvents: false });
  assert.deepEqual(g.spec, makeSpec(ov), `Incorrect physics in ${name}`);
  const a = oodFast.create(), b = starter.create();
  for (let t = 0; t < 15 && !g.roundOver; t++) {
    g.step({ red: a.decide(g.getBotState('red', { blind: true }), UNITANK_HELPERS), green: b.decide(g.getBotState('green', { blind: true }), UNITANK_HELPERS) });
  }
}
console.log(`PASS OOD worlds smoke: ${worlds.length}/27 heterogeneous worlds stepped cleanly!`);
console.log('ALL CPU RELEASE SMOKE CHECKS PASSED!');
