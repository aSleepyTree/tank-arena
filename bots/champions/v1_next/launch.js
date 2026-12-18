// Rank commands the turret can reach this tick. Each shot originates
// after tank translation and before contact separation, as in V1.
import { TURN60, angleDiff, clamp, norm, V1_CFG } from './phys60.js';
import { verifyShotSelfSafe60 } from './weapons.js';

const MIN_COVERAGE = [0.25, 0.36, 0.60, 0.86, 0.995];

export function selectLaunch({
  s, e, world, nextAng, directAng, distE, lockedAim,
  stepPose, evalShotDetailed, evalFullBullet60, chosenAng, chosenMove, hasRounds,
  ep60x, ep60y, contact, selfSafeTicks, rounds,
}) {
  if (distE > 210) return null;
  const delta = angleDiff(s.angle, directAng);
  if (Math.abs(delta) > 0.72 && Math.abs(angleDiff(s.angle, lockedAim)) > TURN60) return null;

  const candidates = [];
  const turns = [
    angleDiff(s.angle, nextAng), clamp(delta, -TURN60, TURN60),
    angleDiff(s.angle, lockedAim), 0, TURN60, -TURN60, TURN60 / 2, -TURN60 / 2,
  ];
  for (const turn of turns) {
    if (Math.abs(turn) > TURN60 + 1e-9) continue;
    const a = norm(s.angle + turn);
    if (candidates.some(c => Math.abs(angleDiff(c.a, a)) < 0.003)) continue;
    const { x, y } = stepPose(a);
    const d = evalShotDetailed(x, y, a);
    if (d.sc <= 0) continue;
    // Combine the fraction of surviving routes hit with their prior mass.
    // Demand a faster, more certain hit as the magazine empties.
    const coverage = Math.min(1, d.fracKilled) * 0.6 + d.pKill * 0.4;
    if (coverage < MIN_COVERAGE[s.activeBullets] || d.fastHit > 36 - 5 * s.activeBullets) continue;
    const score = coverage * 120 - d.fastHit - d.minimaxClear * 0.25
      - 40 * Math.abs(angleDiff(a, nextAng));
    candidates.push({ a, x, y, score });
  }

  candidates.sort((l, r) => r.score - l.score);
  for (const c of candidates) {
    if (hasRounds && Math.abs(angleDiff(c.a, nextAng)) > 0.001) {
      const path = evalFullBullet60(c.a, chosenMove);
      if (path.firstHitT < 999 || path.maxRisk > 20) continue;
    }
    if (verifyShotSelfSafe60(world, ep60x, ep60y, c.x, c.y, c.a, chosenMove, chosenAng,
      contact, V1_CFG.bulletSpeed, V1_CFG.bulletRadius, selfSafeTicks, e, rounds)) return c.a;
  }
  return null;
}
