# Tank Trouble AI 策略开发说明书（可直接喂给大模型写 Bot）

把本文件内容直接发给任意大模型，让它生成一个 `my_bot.js`，然后用 `node run_arena.mjs`、`node run_elo.mjs` 即可在 CPU 上运行。浏览器观战页可运行内置 bot，也支持人机对战。

---

## 1. 游戏核心物理规则（60Hz 确定性引擎）

- **场地**：随机迷宫（默认 7~10 列 × 5~7 行，单格 `72px`，墙厚 `5px`），含部分回路通道。
- **坦克**：半径 `13px`，炮管长 `18px`，前进 `135 px/s`，后退 `95 px/s`，转向 `3.3 rad/s`。
- **子弹**：速度 `245 px/s`，半径 `3.5px`，存活 `8.5s`，碰到墙面精确反射。
  - 每辆坦克同时最多存在 `5` 发普通子弹，射速冷却 `0.16s`。
  - **关键规则**：自己射出的子弹在 `0.14s` 后或发生任意反弹后，**同样可以击杀自己（自杀）**！
- **道具**（可开关）：
  - `laser`：激光（最多 5 次反弹、瞬发命中）
  - `gatling`：加特林（短时间连发 10 颗小子弹）
  - `frag`：碎裂弹（定时炸开 6 颗弹片）
- **胜负**：一方被击毁后还有 `1.6s` 宽限期，若另一方也在宽限期内被反弹子弹击中则判平局；单局最长 `45s`。

---

## 2. Bot 模块标准模板

新建文件 `bots/my_bot.js`：

```js
export default {
  id: 'my_bot',
  name: 'MyBot v1',
  author: 'you',
  description: '一句话描述策略思路',
  create() {
    // 这里可以保存跨帧状态（例如冷却计数、历史轨迹、锁定目标）
    return {
      decide(state, helpers) {
        return {
          forward: false,   // boolean
          backward: false,  // boolean
          turn: 0,          // number [-1, 1]（也兼容 turnLeft / turnRight 布尔字段）
          shoot: false,     // boolean
        };
      },
    };
  },
};
```

---

## 3. `state` 与 `helpers` API

### `state` 输入字段
- `state.tick`, `state.time`, `state.dt` (`1/60`), `state.config`
- `state.maze`: `{ cols, rows, cellSize, wallThickness, width, height, cells, walls }`
- `state.self`: `{ id, x, y, angle, vx, vy, radius, alive, shootCooldown, activeBullets, canShoot, weapon, weaponAmmo }`
- `state.enemy`: `{ id, x, y, angle, vx, vy, radius, alive, weapon }`
- `state.bullets`: `[{ id, owner, x, y, vx, vy, radius, age, remainingLife, bounces, kind, canHitSelf }]`
- `state.powerups`: `[{ id, type, x, y, radius }]`

### `helpers` 工具函数
- `helpers.normalizeAngle(a)` → 归一化到 `[-π, π]`
- `helpers.angleDiff(from, to)` → 最短转向差值（正数右转，负数左转）
- `helpers.dist(x1, y1, x2, y2)` → 欧氏距离
- `helpers.hasLineOfSight(maze, x1, y1, x2, y2, radius)` → 两点之间无墙遮挡返回 `true`
- `helpers.findMazePath(maze, sx, sy, tx, ty)` → BFS 返回迷宫中心点路径数组 `[{ x, y }, ...]`
- `helpers.traceRay(maze, x, y, angle, { maxDist, maxBounces, bulletRadius, targets })`
  - 多段墙壁反射射线追踪，返回 `{ hitTarget, points, bounces, totalDist }`。
  - `targets` 示例：`[{ id: 'enemy', x, y, radius }, { id: 'self', x, y, radius, ignoreFirstBounce: true }]`

---

## 4. 迭代评测工作流（1v1 → 4-FFA → Elo 标定 → 复盘）

1. 写好 `./my_bot.js`（可先复制 `bots/example_my_bot.js`）。
2. 先与内置基线跑 20 局多核 CPU 对战（看胜率、自杀率与 `mean / p95 ms/t`）：
   ```bash
   node run_arena.mjs --engine v1 --red ./my_bot.js --green pro_tactician --games 20 --workers 4
   ```
3. 跑一键锚定循环赛，自动估算你的 **BT-MLE Elo ± 95% CI** 并查看各段位对手拆解：
   ```bash
   node run_elo.mjs --engine v1 --bot ./my_bot.js --games 12 --workers 4
   ```
4. 想用浏览器 60 FPS 实时观战或复盘某个种子：
   ```bash
   node serve.mjs
   # 打开 http://127.0.0.1:8080/web/index.html 选择引擎、策略与 Seed 即可实时观看或手操人机对战
   ```

---

## 5. 引擎进阶：V2 惯性与 OOD 27 盲测世界

- **V2 惯性引擎（`engines/v2/game_v2.js`）**：坦克具有线速度加速度（`state.self.speed`）与转向角速度（`state.self.omega`），急刹/急转有惯性滑移；用 `--engine v2` 测试。
- **OOD / UniTank 引擎（`engines/ood/unitank_game.js`）**：开启 `hideConfig: true` 后隐藏物理参数（冰面、高弹、连射反弹、后坐力、致死墙、引力/风场等 27 个世界），策略需通过连续帧观测在线辨识物理特性；用 `--engine ood --world all_27` 测试。
- **强化学习（RL）参考**：`bots/baselines/alphatank_ego.js` 展示了如何将 PyTorch 训出的轻量 Actor 网络（21 万 FP32 参数）通过 Base64 + 内嵌 WASM GEMV 核导出为单文件纯 JS，在纯 CPU 上单帧 ~0.5ms 运行并达到 `2225 Elo`。
