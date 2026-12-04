# Tank 竞技场 · 策略开发指南

把本文件内容直接发给任意大模型，让它生成一个 `my_bot.js`，然后用 `node run_arena.mjs`、`node run_elo.mjs` 即可在 CPU 上运行。浏览器观战页可运行内置 bot，也支持人机对战。

---

## 1. 游戏核心物理规则（60Hz 确定性引擎）

- **场地**：随机迷宫（默认 7 到 10 列、5 到 7 行，单格 `72px`，墙厚 `5px`），含部分回路通道。
- **坦克**：半径 `13px`，炮管长 `18px`，前进 `135 px/s`，后退 `95 px/s`，转向 `3.3 rad/s`。
- **子弹**：速度 `245 px/s`，半径 `3.5px`，存活 `8.5s`，碰到墙面或圆形墙端时，沿接触处的法线反射。单帧有反弹时，沿反弹前后的实际轨迹分别判定命中。
  - 每辆坦克同时最多存在 `5` 发普通子弹，射速冷却 `0.16s`。
  - **关键规则**：自己射出的子弹在 `0.14s` 后或发生任意反弹后，**同样可以击杀自己（自杀）**！
- **道具**（可开关）：
  - `laser`：激光（最多 5 次反弹、瞬发命中）
  - `gatling`：加特林（短时间连发 10 颗小子弹）
  - `frag`：碎裂弹（定时炸开 6 颗弹片）
- **胜负**：一方被击毁后还有 `1.6s` 宽限期，若另一方也在宽限期内被反弹子弹击中则判平局；同一帧内双方各自命中时可判平局。引擎默认最长 `45s`，经典单挑评测使用 `40s`。

---

## 2. Bot 模块标准模板

在仓库根目录新建 `my_bot.js`。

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

## 4. 评测与投稿

从示例文件 `bots/example_my_bot.js` 开始，写好自己的 `my_bot.js`。跑经典对局时可以先用 20 局检查策略能否正常运行。

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green sotaaaaa --games 20 --workers 4
```

正式对比、Elo 估算和 Issue 投稿见 README 中的评测说明。 [投稿与评测标准](README.md#挑战-sotaaaaa提交你的策略)

本地试玩和回放共用同一入口。运行 `node serve.mjs`，等服务启动后再将 `http://127.0.0.1:8080/` 复制到浏览器地址栏。

---

## 5. 引擎进阶：V2 惯性与 OOD 27 盲测世界

- **V2 惯性引擎（`engines/v2/game_v2.js`）**：坦克具有线速度加速度（`state.self.speed`）与转向角速度（`state.self.omega`），急刹/急转有惯性滑移；用 `--engine v2` 测试。
- **OOD / UniTank 引擎（`engines/ood/unitank_game.js`）**：开启 `hideConfig: true` 后隐藏物理参数（冰面、高弹、连射反弹、后坐力、致死墙、引力/风场等 27 个世界），策略需通过连续帧观测在线辨识物理特性；用 `--engine ood --world all_27` 测试。
- **强化学习（RL）参考**：`bots/baselines/alphatank_ego.js` 展示了如何将 PyTorch 训出的轻量 Actor 网络（21 万 FP32 参数）通过 Base64 + 内嵌 WASM GEMV 核导出为单文件纯 JS，在纯 CPU 上运行。[查看经典引擎榜单](README.md#v1-经典)
