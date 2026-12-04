# Tank Trouble AI Arena · AI 坦克竞技场

**[在线试玩 ↗](https://asleepytree.github.io/tank-trouble/?lang=zh)** · **[亲自上场](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=zh)** · [策略与榜单](#策略与榜单) · [English](README_EN.md)

四辆坦克在白底迷宫里各自为战。另一边，经典冠军一人顶着四辆坦克的交叉火力。

<table>
<tr>
<th width="53%">经典白底 · 四车混战</th>
<th width="47%">经典冠军 · 一打四</th>
</tr>
<tr>
<td><a href="media/classic-4ffa-zh.gif"><img src="media/classic-4ffa-zh.gif" alt="红、绿、蓝、紫四辆坦克在白底迷宫里交火"></a></td>
<td><a href="media/classic-champion-1v4-zh.gif"><img src="media/classic-champion-1v4-zh.gif" alt="青色坦克闪过炮火，向围攻它的四辆橙色坦克还击"></a></td>
</tr>
</table>

## 一打八

这次没墙可躲。看青色坦克能在八辆车的围攻下撑多久。

![八辆坦克从四面围攻开阔场地中的青色冠军](media/classic-champion-1v8-zh.gif)

## 策略与榜单

- **自研策略**包括经典引擎的 SOTAAAAA，惯性引擎的 V2-GT-V5.8A，以及盲测引擎的 SysID-V4.6 U3。它们会模拟坦克和子弹接下来的走向。V1 用反弹弹道逼位，V2 还要算上转弯和刹车的惯性，UniTank 则会从观察里推断当前的物理规则。
- **AlphaTank** 用强化学习选动作。首屏那场四车混战里，它和搜索冠军同场较量。
- **Gemini 4 Hydrogen 的反弹与避弹策略**用几何规则找反弹射线，并预测来弹。还有一组由大模型编写的对手，可以从入门打到高手。

点策略名可以看源码。复用内置策略时，先选引擎，再把「运行 ID」填给 `--red` 或 `--green`。例如让 Gemini 4 Carbon 对战 SOTAAAAA：

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

[旧版策略源码与成绩](docs/STRATEGY_ARCHIVE.md)

### V1 经典

瞬间转向，借墙反弹。**SOTAAAAA** 是经典模式的默认对手。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 2427.9 |
| 2 | [AlphaTank V6.5 · ASleepyTree](bots/baselines/alphatank_ego.js) | `alphatank_ego` | 2225.0 |
| 3 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 2079.1 |
| 4 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1969.3 |
| 5 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1954.7 |
| 6 | [Gemini 4 Hydrogen（经典赛参赛版）](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1948.1 |
| 7 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1880.0 |
| 8 | [Gemini 4 Hydrogen（反弹与避弹）](bots/baselines/pro_tactician.js) | `pro_tactician` | 1868.9 |
| 9 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1848.7 |
| 10 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1739.6 |
| 11 | [DeepSeek V4.1 Flash（推理版）](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1722.0 |
| 12 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1709.3 |
| 13 | [豆包 Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1502.4 |
| 14 | [通义千问 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1456.4 |
| 15 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1450.8 |
| 16 | [智谱 GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1445.2 |
| 17 | [豆包 Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1412.5 |
| 18 | [DeepSeek V4.1 Flash（直出版）](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1269.9 |
| 19 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1159.1 |
| 20 | [豆包 Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 970.6 |

### V2 惯性

坦克会沿原方向滑行，策略得提前算好刹车和拐弯。下表是全部 6 个已有评分的策略。另有 6 个对手可以试玩，评分还没录入。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [V2-GT-V5.8A · ASleepyTree](bots/champions/bot_v2_fast.js) | `v2_fast` | 2085.9 |
| 2 | [GPT-6.2 Astra · 惯性预判](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1791.3 |
| 3 | [Gemini 4 Argon · V2 顶级猎手](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1734.5 |
| 4 | [GPT-6.2 Sol · V2 向量](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1704.6 |
| 5 | [Gemini 3.8 Flash · 惯性巅峰](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1400.1 |
| 6 | [DeepSeek V4.1 Flash · 惯性](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1262.4 |

### UniTank 泛化引擎

同一个 bot 去打不同物理规则的地图。它看得到坦克和子弹怎么动，得自己从观察里判断冰面有多滑、子弹碰墙会怎么弹。这个引擎有 27 个世界，包含 7 个预设和下面 3 组盲测地图。[试玩泛化引擎](https://asleepytree.github.io/tank-trouble/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=ood_clean&lang=zh)

**当前主力策略**

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SysID-V4.6 U3 · ASleepyTree](bots/champions/ood/ood_clean.js) | `ood_clean` | 2269.5 |

**泛化测试记录** · [查看三组完整榜单，每组 14 个策略](docs/UNITANK_BENCHMARKS.md)

| 场景 | 表现最佳的版本 | Elo |
| --- | --- | ---: |
| 8 个基础盲测世界 | SysID-V4.6 U1 | 2300.9 |
| 8 个未见过的世界（零样本） | SysID-V4.6 U1 | 2170.8 |
| 4 个规则变化更大的世界 | SysID-V4.5 U1 | 2066.9 |

研究版本源码：[SysID-V4.6 U1](bots/ood_archive/ut_v46_u1.js) · [SysID-V4.5 U1](bots/ood_archive/ut_v45_u1.js)。这两份是研究评测版本，下载后可用命令行运行。[复现命令与参赛名单](docs/UNITANK_BENCHMARKS.md) · [公开 GitHub 源码目录](https://github.com/aSleepyTree/aSleepyTree.github.io/tree/master/tank-trouble/bots)

## 提交你的策略

写了一个更会躲弹、走位或反弹射击的 bot？欢迎[开 Issue 提交策略](https://github.com/aSleepyTree/tank-trouble-arena/issues/new?title=Bot%20submission%3A%20)。写上策略名、目标引擎和一两句话的思路，附上 JavaScript 代码块或源码链接。有对局录像或跑分也可以一起发。[查看 bot 接口和示例](BOT_GUIDE.md)

## 本地试玩

用 Node.js 18 或更新版本启动。

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

[打开竞技场](http://127.0.0.1:8080/)，选一场回放，或者点 **Challenge a bot**。用 **WASD** 开坦克，**空格**开火。

[编写自己的 bot](BOT_GUIDE.md) · [MIT 许可](LICENSE)
