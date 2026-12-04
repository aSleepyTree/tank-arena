import assert from 'node:assert/strict';
import { TankTroubleGame } from './engines/v1/game.js';
import { TankTroubleFFAGame } from './engines/v1/game_ffa.js';
import { TankTroubleV2Game } from './engines/v2/game_v2.js';
import { TankTroubleV2FFAGame } from './engines/v2/game_v2_ffa.js';
import { UniTankGame } from './engines/ood/unitank_game.js';
import { buildExactWorld } from './bots/champions/shared/exact_world.js';
import {
  closestPowerupTank, getMuzzlePosition, stepBulletPhysics, sweepWall, trackTankImpact,
} from './engines/v1/physics.js';

const vertical = (x, y1 = 0, y2 = 500) => ({ x1: x, y1, x2: x, y2, orientation: 'V' });
const wall = vertical(72);

for (const Engine of [TankTroubleGame, TankTroubleFFAGame, TankTroubleV2Game, TankTroubleV2FFAGame, UniTankGame]) {
  const game = new Engine({ seed: 100890 });
  game.maze.walls = [wall];
  Object.assign(game.getTank('red'), { x: 56.5, y: 100, angle: -0.986 });
  game.step({ red: { shoot: true } });
  const shot = game.bullets[0];
  assert.ok(shot && shot.x < 72, `${Engine.name} spawns a glancing shot on the correct side`);
  for (let i = 0; i < 8; i++) game.step({});
  assert.ok(game.bullets.every(b => b.x < 72), `${Engine.name} keeps shots on the correct side`);

  const contact = new Engine({ seed: 100890 });
  contact.maze.walls = [vertical(0)];
  Object.assign(contact.getTank('red'), { x: 15.5, y: 100 });
  Object.assign(contact.getTank('green'), { x: 35, y: 100 });
  contact.step({});
  assert.ok(contact.getTank('red').x >= 15.5 - 1e-6, `${Engine.name} does not push tanks into walls`);
  assert.ok(contact.getTank('green').x - contact.getTank('red').x >= 26 - 0.001);
}

for (const Engine of [TankTroubleGame, UniTankGame]) {
  const game = new Engine({ seed: 100890 });
  game.maze.walls = [];
  Object.assign(game.getTank('red'), { x: 90, y: 100, angle: 0, weapon: 'laser' });
  Object.assign(game.getTank('green'), { x: 140, y: 100, angle: Math.PI, weapon: 'laser' });
  game.step({ red: { shoot: true }, green: { shoot: true } });
  assert.equal(game.winner, 'draw', `${Engine.name} resolves same-tick laser shots for both tanks`);

  for (const weapon of ['laser', 'frag', 'gatling']) {
    const blocked = new Engine({ seed: 100890 });
    blocked.maze.walls = [wall];
    Object.assign(blocked.getTank('red'), { x: 56.5, y: 100, angle: -1.0004, weapon });
    Object.assign(blocked.getTank('green'), { x: 89, y: 53, angle: 0 });
    blocked.step({ red: { shoot: true } });
    blocked.step({});
    assert.ok(blocked.getTank('green').alive, `${Engine.name}: ${weapon} does not hit through a wall`);
    assert.ok(blocked.bullets.every(b => b.x < 72));
    assert.ok(blocked.lasers.every(laser => laser.points.every(point => point.x < 72)));
  }
}

const end = { x1: 72, y1: 72, x2: 144, y2: 72, orientation: 'H' };
assert.equal(sweepWall(64, 66.5, 4, 0, end, 6), null, 'round cap leaves its square corner open');
assert.ok(sweepWall(65, 65, 8, 8, end, 6)?.nx < 0, 'actual cap reflects on its local normal');

const projectile = { x: 60, y: 100, vx: 1200, vy: 600, radius: 3.5, bounces: 0, owner: 'red', age: 1 };
const target = { id: 'green', x: 69.5, y: 103, radius: 0.5, alive: true };
const impact = trackTankImpact([target], projectile, 0.14);
stepBulletPhysics(projectile, 1 / 60, [wall], 5, impact);
assert.deepEqual(impact.hits, [target], 'the incoming leg registers a hit near the reflection vertex');

const far = { ...target, x: 45 }, near = { ...target, x: 35 };
const ordering = trackTankImpact([far, near], projectile, 0.14);
ordering.visitSegment(0, 103, 60, 103, false);
assert.deepEqual(ordering.hits, [near], 'projectiles hit the closest target first');

const items = [{ x: 35, y: 20, radius: 13, weapon: 'normal', alive: true },
  { x: 55, y: 20, radius: 13, weapon: 'normal', alive: true }];
assert.equal(closestPowerupTank(items, { x: 45, y: 20, radius: 10 }), null);
assert.equal(closestPowerupTank(items, { x: 48, y: 20, radius: 10 }), items[1]);

const special = { x: 60, y: 100, vx: 300, vy: 0, radius: 3.5, bounces: 0 };
const phased = { ...special };
stepBulletPhysics(phased, 0.13, [wall, vertical(96)], 5, { wallMode: 'phase1' });
assert.equal(phased.phasedWall, true);
assert.equal(phased.bounces, 1);
assert.ok(phased.x > 72 && phased.x < 96);
const absorbed = { ...special };
stepBulletPhysics(absorbed, 0.13, [wall], 5, { wallMode: 'absorb' });
assert.equal(absorbed.absorbed, true);
assert.ok(absorbed.x <= 66);

const maze = new TankTroubleGame({ seed: 100890 }).maze;
const predictor = buildExactWorld(maze);
const tank = { x: 56.5, y: 100, angle: -0.986, radius: 13 };
assert.deepEqual(predictor.muzzle(tank.x, tank.y, tank.angle), getMuzzlePosition(maze, tank, 20, 3.5));
const simulated = { ...special, r: special.radius, rem: 10, age: 0 };
const actual = { ...simulated };
predictor.stepBulletExact(simulated, 0.09);
stepBulletPhysics(actual, 0.09, maze.walls, maze.wallThickness);
for (const key of ['x', 'y', 'vx', 'vy', 'bounces']) assert.equal(simulated[key], actual[key]);
console.log('PASS collision regressions across five engine modes, plus strategy geometry parity.');

const siege = new TankTroubleFFAGame({ seed: 100890, slots: 9, siege: true });
assert.equal(siege.tanks.length, 9);
assert.deepEqual(siege.getBotState('green').enemies.map(t => t.id), ['red']);
assert.equal(siege.getBotState('red').enemies.length, 8);

// A shell passes through an ally and hits the solo tank behind it.
siege.maze.walls = [];
siege.tanks.forEach((tank, i) => { Object.assign(tank, { x: 50 + 65 * i, y: 200 }); });
siege.getTank('blue').y = siege.getTank('red').y = 100;
siege.getTank('blue').x = 75;
siege.getTank('red').x = 125;
siege.bullets.push({
  x: 45, y: 100, vx: 6600, vy: 0, owner: 'green',
  radius: 3.5, age: 0, maxLife: 8.5, bounces: 0, kind: 'normal',
});
siege.step();
assert.equal(siege.getTank('blue').alive, true);
assert.equal(siege.getTank('red').alive, false);
while (!siege.roundOver) siege.step();
assert.equal(siege.winner, 'opponents');

const soloWins = new TankTroubleFFAGame({ seed: 100890, slots: 5, siege: true });
for (const tank of soloWins.tanks.slice(1)) tank.alive = false;
while (!soloWins.roundOver) soloWins.step();
assert.equal(soloWins.winner, 'red');
console.log('PASS siege targets, friendly-fire rules, and team victory.');
