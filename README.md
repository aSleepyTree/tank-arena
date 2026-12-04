# Tank 竞技场

**[在线试玩 ↗](https://asleepytree.github.io/tank-trouble/?lang=zh)** · **[亲自上场](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=zh)** · [策略与榜单](#策略与榜单) · [English](README_EN.md)

## 在自己电脑上运行

用 Node.js 18 或更新版本启动本地网页。

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

等终端提示本地服务已启动，再把 `http://127.0.0.1:8080/` 复制到浏览器地址栏。进游戏后，用 **WASD** 开坦克，**空格**开火。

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

- **自研策略**包括SOTAAAAA（经典）、SOTAAAAA · 惯性和 SOTAAAAA · 泛化。它们会模拟坦克和子弹接下来的走向。V1 用反弹弹道逼位，V2 还要算上转弯和刹车的惯性，UniTank 则会从观察里推断当前的物理规则。
- **AlphaTank** 用强化学习选动作。首屏那场四车混战里，它和搜索冠军同场较量。
- **Gemini 4 Hydrogen 的反弹与避弹策略**用几何规则找反弹射线，并预测来弹。还有一组由大模型编写的对手，可以从入门打到高手。

点策略名可以看源码。复用内置策略时，先选引擎，再把「运行 ID」填给 `--red` 或 `--green`。同一模型生成的不同策略用运行 ID 区分。例如让 Gemini 4 Carbon 对战 SOTAAAAA：

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

### V1 经典

瞬间转向，借墙反弹。**SOTAAAAA** 是经典模式的默认对手。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 2427.9 |
| 2 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 2079.1 |
| 3 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1969.3 |
| 4 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1954.7 |
| 5 | [Gemini 4 Hydrogen](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1948.1 |
| 6 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1880.0 |
| 7 | [Gemini 4 Hydrogen](bots/baselines/pro_tactician.js) | `pro_tactician` | 1868.9 |
| 8 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1848.7 |
| 9 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1739.6 |
| 10 | [DeepSeek V4.1 Flash](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1722.0 |
| 11 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1709.3 |
| 12 | [豆包 Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1502.4 |
| 13 | [通义千问 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1456.4 |
| 14 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1450.8 |
| 15 | [智谱 GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1445.2 |
| 16 | [豆包 Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1412.5 |
| 17 | [DeepSeek V4.1 Flash](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1269.9 |
| 18 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1159.1 |
| 19 | [豆包 Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 970.6 |

### V2 惯性

坦克会沿原方向滑行，策略得提前算好刹车和拐弯。下表是全部 6 个已有评分的策略。另有 6 个对手可以试玩，评分还没录入。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · 惯性 · ASleepyTree](bots/champions/bot_v2_fast.js) | `sotaaaaa-inertia` | 2085.9 |
| 2 | [GPT-6.2 Astra](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1791.3 |
| 3 | [Gemini 4 Argon](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1734.5 |
| 4 | [GPT-6.2 Sol](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1704.6 |
| 5 | [Gemini 3.8 Flash](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1400.1 |
| 6 | [DeepSeek V4.1 Flash](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1262.4 |

### UniTank 泛化引擎

同一个 bot 去打不同物理规则的地图。它看得到坦克和子弹怎么动，得自己从观察里判断冰面有多滑、子弹碰墙会怎么弹。这个引擎有 27 个世界。[试玩泛化引擎](https://asleepytree.github.io/tank-trouble/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=sotaaaaa-unitank&lang=zh)

| 策略 | 运行 ID | 评测参考 Elo | 用途 |
| --- | --- | ---: | --- |
| [SOTAAAAA · 泛化 · ASleepyTree](bots/champions/ood/ood_clean.js) | `sotaaaaa-unitank` | 2269.5 | 默认试玩策略 |
| [SysID-V4.3 U3](bots/ood_anchors/ut_v43_u3.js) | `ut_v43_u3` | 2176.8 | 评测对手 |
| [SysID-V4 U1](bots/ood_anchors/ut_v4_u1.js) | `ut_v4_u1` | 2011.2 | 评测对手 |

[Elo 评测脚本](run_elo.mjs)用表里的固定参考分和新策略的对战成绩估算 Elo。胜一局计 1 分，平一局计半分。

## 提交你的策略

写了一个更会躲弹、走位或反弹射击的 bot？欢迎[开 Issue 提交策略](https://github.com/aSleepyTree/tank-trouble-arena/issues/new?title=Bot%20submission%3A%20)。写上策略名、目标引擎和一两句话的思路，附上 JavaScript 代码块或源码链接。有对局录像或跑分也可以一起发。[查看 bot 接口和示例](BOT_GUIDE.md)

[编写自己的 bot](BOT_GUIDE.md) · [MIT 许可](LICENSE)
