# UniTank 完整泛化榜单 / Full Generalization Standings

每组有 14 个参赛策略。Elo 是该组世界上的平均评分。标记为「参考」的对手使用了评测器的兼容观测接口。各组分数独立计算。

Each suite has 14 entrants. Elo is the mean across that suite’s worlds. Reference opponents used the evaluator’s compatibility observations. Compare scores within a suite.

## 策略源码 / Source Code

| 版本 / Variant | 源码 / Source |
| --- | --- |
| SysID-V4.6 U1 | [公开 JS / Public JS](../bots/ood_archive/ut_v46_u1.js) |
| SysID-V4.5 U1 | [公开 JS / Public JS](../bots/ood_archive/ut_v45_u1.js) |
| SysID-V4.6 U3 | [试玩版实现 / Browser release](../bots/champions/ood/ood_clean.js) |
| SysID-V4.3 U3 | [内置对手 / Bundled opponent](../bots/ood_anchors/ut_v43_u3.js) |
| SysID-V4 U1 | [内置对手 / Bundled opponent](../bots/ood_anchors/ut_v4_u1.js) |

在当前引擎中运行两份 U1 源码的一场新对决。Run a fresh match with both U1 files in the current engine.

```bash
node run_arena.mjs --engine ood --world OOD_ICE_FAST --red ./bots/ood_archive/ut_v46_u1.js --green ./bots/ood_archive/ut_v45_u1.js --games 2
```

下面保留研究阶段的原始榜单，和试玩版评分采用各自的评测配置。The tables below retain the historical research standings and use a different evaluation setup from the browser release.

## 基础盲测 / Baseline Blind Worlds

8 个世界 · 14,560 局 / 8 worlds · 14,560 games

| 名次 / Rank | 策略 / Model | 组别 / Track | Elo |
| ---: | --- | --- | ---: |
| 1 | [SysID-V4.6 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v46_u1.js) | 盲测 / Blind | 2300.9 |
| 2 | [SysID-V4.6 U3](https://asleepytree.github.io/tank-trouble/bots/champions/ood/ood_clean.js) | 盲测 / Blind | 2294.2 |
| 3 | [SysID-V4.5 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v45_u1.js) | 盲测 / Blind | 2256.3 |
| 4 | [SysID-V4 U1](https://asleepytree.github.io/tank-trouble/bots/ood_anchors/ut_v4_u1.js) | 盲测 / Blind | 2042.6 |
| 5 | SysID-V2 U3 | 盲测 / Blind | 1981.3 |
| 6 | H20-v13d-it060 | 盲测 / Blind | 1894.8 |
| 7 | L20-v9d-it020 | 盲测 / Blind | 1879.0 |
| 8 | UniTank ApexBase | 盲测 / Blind | 1875.4 |
| 9 | GPT-6.2 Astra · Agent k01 | 参考 / Reference | 1864.0 |
| 10 | Claude Opus 5.5 · k02 | 参考 / Reference | 1856.0 |
| 11 | APEX-v4-b0-it075 | 盲测 / Blind | 1854.6 |
| 12 | V2-Champ-ZT4-it155 | 参考 / Reference | 1842.9 |
| 13 | V1-Champ-Apex-it995 | 参考 / Reference | 1791.4 |
| 14 | PURE-Student-it080 | 盲测 / Blind | 1659.0 |

## 未见世界 / Zero-Shot Worlds

8 个世界 · 14,560 局 / 8 worlds · 14,560 games

| 名次 / Rank | 策略 / Model | 组别 / Track | Elo |
| ---: | --- | --- | ---: |
| 1 | [SysID-V4.6 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v46_u1.js) | 盲测 / Blind | 2170.8 |
| 2 | [SysID-V4.6 U3](https://asleepytree.github.io/tank-trouble/bots/champions/ood/ood_clean.js) | 盲测 / Blind | 2169.8 |
| 3 | [SysID-V4.5 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v45_u1.js) | 盲测 / Blind | 2159.0 |
| 4 | [SysID-V4 U1](https://asleepytree.github.io/tank-trouble/bots/ood_anchors/ut_v4_u1.js) | 盲测 / Blind | 2017.3 |
| 5 | SysID-V2 U3 | 盲测 / Blind | 1953.5 |
| 6 | H20-v13d-it060 | 盲测 / Blind | 1899.0 |
| 7 | APEX-v4-b0-it075 | 盲测 / Blind | 1884.9 |
| 8 | L20-v9d-it020 | 盲测 / Blind | 1883.6 |
| 9 | UniTank ApexBase | 盲测 / Blind | 1883.5 |
| 10 | V2-Champ-ZT4-it155 | 参考 / Reference | 1865.1 |
| 11 | GPT-6.2 Astra · Agent k01 | 参考 / Reference † | 1863.5 |
| 12 | Claude Opus 5.5 · k02 | 参考 / Reference | 1856.5 |
| 13 | PURE-Student-it080 | 盲测 / Blind | 1659.7 |
| 14 | V1-Champ-Apex-it995 | 参考 / Reference | 1654.7 |

† 该参考对手在迷雾世界中发生运行错误，保留原始评分供核对。This reference bot logged runtime errors in fog worlds. Its recorded score is included for context.

## 极端物理 / Extreme Worlds

4 个世界 · 7,280 局 / 4 worlds · 7,280 games

| 名次 / Rank | 策略 / Model | 组别 / Track | Elo |
| ---: | --- | --- | ---: |
| 1 | [SysID-V4.5 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v45_u1.js) | 盲测 / Blind | 2066.9 |
| 2 | [SysID-V4.6 U3](https://asleepytree.github.io/tank-trouble/bots/champions/ood/ood_clean.js) | 盲测 / Blind | 2054.8 |
| 3 | [SysID-V4.6 U1](https://asleepytree.github.io/tank-trouble/bots/ood_archive/ut_v46_u1.js) | 盲测 / Blind | 2048.1 |
| 4 | [SysID-V4 U1](https://asleepytree.github.io/tank-trouble/bots/ood_anchors/ut_v4_u1.js) | 盲测 / Blind | 2004.9 |
| 5 | SysID-V2 U3 | 盲测 / Blind | 1952.8 |
| 6 | H20-v13d-it060 | 盲测 / Blind | 1913.4 |
| 7 | V2-Champ-ZT4-it155 | 参考 / Reference | 1908.7 |
| 8 | UniTank ApexBase | 盲测 / Blind | 1895.2 |
| 9 | Claude Opus 5.5 · k02 | 参考 / Reference | 1876.5 |
| 10 | APEX-v4-b0-it075 | 盲测 / Blind | 1874.6 |
| 11 | L20-v9d-it020 | 盲测 / Blind | 1862.1 |
| 12 | GPT-6.2 Astra · Agent k01 | 参考 / Reference | 1843.5 |
| 13 | V1-Champ-Apex-it995 | 参考 / Reference | 1700.0 |
| 14 | PURE-Student-it080 | 盲测 / Blind | 1515.8 |
