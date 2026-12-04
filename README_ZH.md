# Tank Trouble AI Arena

[English](README.md) · **简体中文** · [看 1v8 围攻](#1v8-围攻) · [本地试玩](#本地试玩)

**一辆坦克，被四辆围住。** 看原始 V1 榜首搜索策略 **GT-V31C** 在四柱场里闪避交叉火力，逐个击毁围攻车队。

![青色冠军 GT-V31C 躲过来弹，击毁四辆橙色坦克](media/gt-v31c-1v4.gif)

*真实 1v4 胜局 · 种子 911346 · 对手平均 2040 Elo · 该阵容共测 30 局，GT-V31C 赢了 2 局。*

## 1v8 围攻

![八辆坦克在开阔场地围攻 GT-V31C，冠军击毁四辆后被击中](media/gt-v31c-1v8.gif)

*真实 1v8 败局 · 种子 914488 · 对手平均 1970 Elo · 该阵容共测 38 局，GT-V31C 未取胜。*

## 本地试玩

只需 Node.js 18+。纯 CPU，无需安装依赖。

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

服务启动后，[打开竞技场首页](http://127.0.0.1:8080/)。你可以看两场 1vN 录像，最低以 0.25 倍速慢放，也能开一场新的 [1v1 单挑](media/arena-duel.gif)。点 **Challenge a bot** 就能亲自上场，**WASD** 移动、**空格**开火。

## 换个规则，再打一场

| 模式 | 看点 |
| --- | --- |
| **V1 Classic** | 经典瞬转，狭窄路口的走位和借墙反弹。 |
| **V2 Inertia** | 坦克带惯性，掉头和刹车都要提前。 |
| **UniTank** | 27 个异构物理世界，策略得在规则参数隐藏的情况下适应冰面、弹力墙或引力区。 |

内置搜索冠军、规则基线、纯 JS 强化学习基线和 28 个 LLM 策略。用 [策略接口指南](BOT_GUIDE.md) 写自己的 bot，再跑锚定 Elo。

```bash
npm test                  # 38 个策略，27 个盲测世界
npm run bench:ffa         # 四车混战
npm run bench:ood         # 跨物理规则对战
npm run elo:example       # 给示例策略估 Elo
```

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
