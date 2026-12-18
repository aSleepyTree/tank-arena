// At V2's 72 px cell size the two interior quarters on each axis
// are beyond contact range (13 + 2.5). Bin wall segments once per maze.
// Preserve engine wall order and projection arithmetic at corners.
export function tankResolver(world, maze) {
  const scale = 4 / maze.cellSize;
  const cols = 4 * maze.cols;
  const rows = 4 * maze.rows;
  const radius = 13 + maze.wallThickness / 2;
  const bins = Array.from({ length: cols * rows }, () => []);
  for (const w of maze.walls) {
    const x0 = Math.max(0, Math.floor((w.x1 - radius) * scale));
    const x1 = Math.min(cols - 1, Math.floor((w.x2 + radius) * scale));
    const y0 = Math.max(0, Math.floor((w.y1 - radius) * scale));
    const y1 = Math.min(rows - 1, Math.floor((w.y2 + radius) * scale));
    const dx = w.x2 - w.x1, dy = w.y2 - w.y1;
    const seg = { x: w.x1, y: w.y1, dx, dy, d2: dx * dx + dy * dy };
    for (let r = y0; r <= y1; r++) {
      for (let c = x0; c <= x1; c++) bins[r * cols + c].push(seg);
    }
  }
  return function resolveTank(x, y) {
    world.collided = false;
    for (let pass = 0; pass < 3; pass++) {
      const walls = bins[((y * scale) | 0) * cols + ((x * scale) | 0)];
      let any = false;
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        if (Math.abs(w.dx ? y - w.y : x - w.x) >= radius) continue;
        const dot = (x - w.x) * w.dx + (y - w.y) * w.dy;
        const t = Math.max(0, Math.min(1, dot / w.d2));
        const dx = x - (w.x + t * w.dx), dy = y - (w.y + t * w.dy);
        const d = Math.hypot(dx, dy);
        if (d >= radius) continue;
        any = world.collided = true;
        if (d > 1e-6) {
          const push = radius - d;
          x += dx / d * push;
          y += dy / d * push;
        } else if (w.dx) y += radius;
        else x += radius;
      }
      if (!any) break;
    }
    world.x = x;
    world.y = y;
  };
}
