# Tank Trouble AI Arena（纯 CPU 开箱即用评测与策略套件）

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-0-success.svg)](package.json)

[English](README.md) | **简体中文**

**零第三方依赖、纯 CPU 运行（只需 Node.js >= 18，无需 `npm install`、无需 GPU/Python）** 的坦克动荡（Tank Trouble）AI 竞技与策略评测套件。完整覆盖三套物理引擎（**V1 Classic 标准版**、**V2 Inertia 惯性版**、**OOD / UniTank 27 异构盲测世界**），内置经多锚点循环赛 BT-MLE Elo 标定的超快搜索冠军策略，以及横跨 **971 → 2079 Elo** 的精选 LLM 策略梯队。

---

## 核心特性

- **开箱即用，零依赖纯 CPU**：全仓纯标准 ESM JavaScript（仅约 1.6 MB），克隆后一条 `node` 命令即可启动多核并行对战与逐帧延迟分析。
- **三套引擎 + 27 个盲测异构物理世界**：一套统一插件接口即可同时评测经典瞬转（V1）、真实惯性漂移（V2）以及完全隐藏物理参数的 27 个 OOD 异构世界（冰面、高弹、连射反弹、后坐力、致死墙、弹力墙、引力/风场/迷雾/传送门/护盾区等）。
- **第一梯队无掉点提速冠军**：单核无竞争下全部稳压 60Hz 帧预算（16.67 ms）：V1 `4.79 ms/t`（`p95 = 14.31 ms`）、V2 `2.56~3.57 ms/t`（严格 `0-diff`，`p99 = 14.44 ms`）、OOD `1.19 ms/t`（27 世界 `0%` 超帧）。
- **28 份精选匿名化 LLM 策略梯队**：横跨 **971 → 2079 Elo**（按实力分为 Tier 1 旗舰 / Tier 2 中坚 / Tier 3 入门三档，完整覆盖强推理、通用及弱模型下限对照）。

---

## 快速开始

> 环境要求：仅需 **Node.js >= 18**（推荐使用 Node 20/22/24）。

```bash
# 1. 一键冒烟自检：验证全部 3 套引擎、27 个 OOD 世界与 36 个策略
node test_smoke.mjs

# 2. 查看内置的全部策略 ID（附标定 Elo）与 27 个 OOD 盲测世界名称
node run_arena.mjs --list

# 3. 多核 CPU 开打（支持 1v1、4-FFA 四车混战、OOD 27 世界盲测）
node run_arena.mjs --engine v1  --red v1_fast  --green llm_v1_t1_a --games 20 --workers 4
node run_arena.mjs --engine v1  --mode ffa --bots llm_v1_t1_c,llm_v1_t1_a,llm_v1_t1_e,llm_v1_t2_a --games 12 --workers 4
node run_arena.mjs --engine v2  --red v2_fast  --green llm_v2_t1_a --games 20 --workers 4
node run_arena.mjs --engine ood --world all_mock_v1 --red ood_fast --green ut_v43_u3 --games 16 --workers 4

# 4. 一键锚定循环赛估算你自定义策略的 Elo 分数（支持 v1 / v2 / ood）
node run_elo.mjs --engine v1 --bot ./bots/example_my_bot.js --games 10 --workers 4

# 5. 启动零依赖 60 FPS 浏览器实时观战页（支持选引擎/世界/策略观战，或手操 WASD+空格 人机对战）
node serve.mjs
# 浏览器打开 http://127.0.0.1:8080/
```

> 完整观测字段与辅助函数手册见 [`BOT_GUIDE.md`](BOT_GUIDE.md)。`bots/baselines/` 另附纯 JS CPU 神经网络 RL 标杆 `alphatank_ego`（`2225 Elo`）与经典规则基线 `pro_tactician`（`1869 Elo`），可一键同台对比「规则 → LLM → RL → 搜索冠军」四代范式。

### 常用 CLI 参数

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `--engine` | 选择引擎：`v1` \| `v2` \| `ood` | `v1` |
| `--world` | 仅 `ood` 有效：单个世界名，或集合 `all_presets` (7) / `all_mock_v1` (8) / `all_mock_v2` (8) / `all_mock_v3` (4) / `all_27` (27) | `all_presets` |
| `--red` / `--green` | 内置策略 ID（见 `--list`）或本地 `.js` 文件路径 | `v1_fast` / `llm_v1_t1_a` |
| `--games` | 总对局数（自动红蓝交替换边保证公平） | `10` |
| `--workers` | CPU 并行线程数（`worker_threads`） | `1` |
| `--seed` | 起始随机种子（结果可 100% 复现） | `100001` |

---

## 三套引擎总览

| 引擎 | 核心文件 | 规则与覆盖范围 |
| :--- | :--- | :--- |
| **V1 Classic** | `engines/v1/game.js`, `game_ffa.js` | 经典瞬转 1v1 与 4-FFA 四车混战 |
| **V2 Inertia** | `engines/v2/game_v2.js`, `game_v2_ffa.js` | 带加速度、转向角速度与惯性漂移的 1v1 与 4-FFA |
| **OOD / UniTank** | `engines/ood/unitank_game.js`, `spec.js`, `mock_ood_worlds.json` | 严格盲测（`hideConfig: true`）通用多物理引擎，内置 **7 个 `OOD_*` 预设 + 20 个 `MOCK_OOD_V1/V2/V3` 异构世界 = 27 套物理规则** |

---

## 内置策略清单与标定成绩

### 1. 搜索冠军主力（`bots/champions/`）

| 策略 ID | 适用引擎 | 循环赛 / 标定 Elo | 单核实测（mean / p95） | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `v1_fast` | V1 | **2427.9**（vs `#1` Δ -1.1） | **4.79~8.36 / 14.31 ms/t** | 提速 2.33×，`>16.7ms` 超帧仅 1.15% |
| `v1_clean` | V1 | **2422.2**（严格 `0-diff`） | **8.79 ms/t** | 与冻结 `#1` 逐帧 bit-for-bit 零差异 |
| `v2_fast` | V2 | **2085.9**（严格 `0-diff`） | **2.56~3.57 / 11.82 ms/t** | 零掉点最优解，`p99 = 14.44ms`，仅 0.09% 超帧 |
| `ood_fast` | OOD | **2223.5**（vs `#1` Δ -1.6） | **1.19~1.47 / 3.75 ms/t** | 在线 SysID 盲测覆盖 27 世界，0% 超帧，SK 0.5% |
| `ood_clean` | OOD | **2269.5**（严格 `0-diff`） | **1.50 ms/t** | 与冻结 `ut_v46_u3` 逐帧零差异 |

*(注：V1 / V2 / OOD 三套榜单为各自引擎独立拟合的 Bradley-Terry MLE 相对分差尺标，不跨引擎直接比较绝对数值。)*

### 2. 精选匿名化 LLM 策略梯队（共 28 份 + 2 个 OOD 搜索锚点）

全部 LLM 对手已按标定段位脱敏编号（`tier1` / `tier2` / `tier3`），覆盖连续的 **971 → 2079 Elo** 对手梯度：

- **V1 Tier 1 旗舰档（7 份，`bots/llm_v1/`）**：`llm_v1_t1_a` (`2079`)、`llm_v1_t1_b` (`1969`)、`llm_v1_t1_c` (`1955`, 4-FFA `#1`)、`llm_v1_t1_d` (`1948`)、`llm_v1_t1_e` (`1880`)、`llm_v1_t1_f` (`1849`)、`llm_v1_t1_g` (`1740`)
- **V1 Tier 2 中坚档（7 份）**：`llm_v1_t2_a` (`1722`)、`llm_v1_t2_b` (`1709`)、`llm_v1_t2_c` (`1502`)、`llm_v1_t2_d` (`1456`)、`llm_v1_t2_e` (`1451`)、`llm_v1_t2_f` (`1445`)、`llm_v1_t2_g` (`1413`)
- **V1 Tier 3 入门/下限档（3 份）**：`llm_v1_t3_a` (`1270`)、`llm_v1_t3_b` (`1159`)、`llm_v1_t3_c` (`971`)
- **V2 惯性 LLM 梯队（11 份，`bots/llm_v2/`）**：`llm_v2_t1_a` (`1791`)、`llm_v2_t1_b` (`1735`)、`llm_v2_t1_c` (`1705`)、`llm_v2_t1_d`~`llm_v2_t1_f`（Agent 惯性策略）、`llm_v2_t2_a`~`llm_v2_t2_e` (`1262`~`1400`)
- **OOD 梯度锚点（2 份，`bots/ood_anchors/`）**：`ut_v43_u3` (`2177`)、`ut_v4_u1` (`2011`)

---

## 接入自定义策略

复制 `bots/example_my_bot.js`，导出标准单文件对象即可直接接入任意引擎测试：

```js
export default {
  id: 'my_custom_bot',
  name: 'My Custom Bot',
  create() {
    return {
      decide(state, helpers) {
        // state 包含 self, enemy, bullets, maze, tick 等只读观测
        return {
          forward: true,   // boolean: 前进
          backward: false, // boolean: 后退
          turn: 0,         // number [-1, 1]: 转向速率
          shoot: false,    // boolean: 开火
        };
      },
    };
  },
};
```

保存后直接运行：

```bash
node run_arena.mjs --engine v1 --red ./my_custom_bot.js --green v1_fast --games 20 --workers 4
```

---

## 目录结构

```text
tank-trouble-arena/
├── engines/
│   ├── v1/                  # V1 Classic 引擎与物理内核
│   ├── v2/                  # V2 Inertia 惯性引擎
│   └── ood/                 # UniTank 通用引擎、spec 与 20 套 MOCK_OOD 参数表
├── bots/
│   ├── champions/           # 三引擎最优主力策略（fast + clean 0-diff）
│   ├── baselines/           # 纯 JS CPU 神经网络 RL 标杆 (alphatank_ego) + 规则基线 (pro_tactician)
│   ├── llm_v1/              # 17 份脱敏 V1 梯度 LLM 策略
│   ├── llm_v2/              # 11 份脱敏 V2 惯性 LLM 策略
│   ├── ood_anchors/         # OOD 搜索锚点策略
│   └── example_my_bot.js    # 极简策略开发模板
├── web/
│   └── index.html           # 60 FPS 浏览器实时观战与人机对战页面
├── bots_manifest.json       # 全量策略清单与标定 Elo 元数据
├── run_arena.mjs            # 统一多核 CPU 评测入口（1v1 / 4-FFA / OOD）
├── run_elo.mjs              # 一键锚定循环赛 Elo 估算工具
├── serve.mjs                # 零依赖本地观战静态服务
├── test_smoke.mjs           # 一键全量冒烟测试
├── BOT_GUIDE.md             # 策略开发完整接口说明书
├── LICENSE                  # MIT 开源许可
├── README.md                # 英文文档
└── README_ZH.md             # 中文文档
```

---

## 开源协议

本项目采用 [MIT License](LICENSE) 开源许可协议。
