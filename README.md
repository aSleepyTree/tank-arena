# Tank 竞技场

**[在线试玩 ↗](https://asleepytree.github.io/tank-arena/?lang=zh)** · **[亲自上场](https://asleepytree.github.io/tank-arena/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=zh)** · **[多人同屏](https://asleepytree.github.io/tank-arena/web/index.html?engine=v1&players=2&lang=zh)** · **[观战一打四](https://asleepytree.github.io/tank-arena/web/index.html?mode=siege&players=5&seed=100890&lang=zh)** · [策略与榜单](#策略与榜单) · [English](README_EN.md)

## 在自己电脑上运行

用 Node.js 18 或更新版本启动本地网页。

```bash
git clone https://github.com/aSleepyTree/tank-arena.git
cd tank-arena
node serve.mjs
```

等终端提示本地服务已启动，再把 `http://127.0.0.1:8080/` 复制到浏览器地址栏。点 **挑战电脑对手**，用 **WASD** 移动，**空格**开火。也可以点 **多人同屏**，在同一台电脑上组一场 2–4 辆坦克的对战，每辆都可以选真人或策略。到 **操作与键位** 可以改键，或给其中一位玩家切换鼠标。

在「对战方式」中选一打二到一打八，观看 SOTAAAAA 单挑围攻队。想亲自上场时，把红方切成「玩家」。点 **导出对局记录** 下载包含种子、阵容、每个模拟步的输入和结果的 JSON。想保存视频，点 **录制新一局**，对局结束后下载 MP4 或 WebM，格式取决于浏览器。

四辆坦克在白底迷宫里各自为战。另一边，经典冠军一人顶着四辆坦克的交叉火力。

<table>
<tr>
<th width="53%">经典白底 · 四车混战</th>
<th width="47%">经典冠军 · 一打四</th>
</tr>
<tr>
<td><a href="media/classic-4ffa-zh-fixed.webp"><img src="media/classic-4ffa-zh-fixed.webp" alt="红、绿、蓝、紫四辆坦克在白底迷宫里交火"></a></td>
<td><a href="media/classic-champion-1v4-zh-fixed.webp"><img src="media/classic-champion-1v4-zh-fixed.webp" alt="青色坦克闪过炮火，向围攻它的四辆橙色坦克还击"></a></td>
</tr>
</table>

Tank 竞技场是一个独立项目，灵感来自 Sublab Games 的迷宫同屏对战和墙面反弹。 [玩原版 TankTrouble ↗](https://tanktrouble.com/)

## 一打八

在开阔场地上，看青色坦克能在八辆车的围攻下撑多久。

![八辆坦克从四面围攻开阔场地中的青色冠军](media/classic-champion-1v8-zh-fixed.webp)

## 策略与榜单

三张榜分别展示经典、惯性和 UniTank 的一对一排名。每个引擎的平均 Elo 定为 1500，分数在各自的榜单内比较。

- **自研策略**包括 SOTAAAAA（经典）、SOTAAAAA · 惯性和 SOTAAAAA · 泛化。它们会模拟坦克和子弹接下来的走向。V1 用反弹弹道逼位，V2 还要算上转弯和刹车的惯性，UniTank 则会从观察里推断当前的物理规则。
- **AlphaTank V6.5** 用强化学习选动作，在上面的四车混战中与 SOTAAAAA 同场较量。
- **Gemini 4 Hydrogen 的反弹与避弹策略**用几何规则找反弹射线，并预测来弹。还有一组由大模型编写的对手，可以从入门打到高手。

点策略名可以看源码。复用内置策略时，先选引擎，再把「运行 ID」填给 `--red` 或 `--green`。同一模型生成的不同策略用运行 ID 区分。例如让 Gemini 4 Carbon 对战 SOTAAAAA：

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

### V1 经典

瞬间转向，借墙反弹。**SOTAAAAA** 是经典模式的默认对手。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA v2 · ASleepyTree · GPT-6.3 Astra](bots/champions/bot_v1_next.js) | `sotaaaaa-v2` | 2062.3 |
| 2 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 1975.9 |
| 3 | [AlphaTank V6.5 · ASleepyTree](bots/baselines/alphatank_ego.js) | `alphatank_ego` | 1727.5 |
| 4 | [Gemini 4 Hydrogen · 反弹与避弹](bots/baselines/pro_tactician.js) | `pro_tactician` | 1692.4 |
| 5 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 1645.3 |
| 6 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1611.6 |
| 7 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1599.8 |
| 8 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1582.9 |
| 9 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1581.6 |
| 10 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1570.1 |
| 11 | [Gemini 4 Hydrogen · 经典参赛](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1542.3 |
| 12 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1511.0 |
| 13 | [豆包 Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1421.1 |
| 14 | [DeepSeek V4.1 Flash · 推理版](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1394.1 |
| 15 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1383.7 |
| 16 | [通义千问 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1363.9 |
| 17 | [智谱 GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1351.8 |
| 18 | [示例策略](bots/example_my_bot.js) | `example_my_bot` | 1347.7 |
| 19 | [豆包 Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1324.3 |
| 20 | [DeepSeek V4.1 Flash · 直出版](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1243.3 |
| 21 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1054.7 |
| 22 | [豆包 Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 1012.6 |

### V2 惯性

坦克会沿原方向滑行，策略得提前算好刹车和拐弯。

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA v2 · 惯性 · ASleepyTree · GPT-6.3 Astra](bots/champions/bot_v2_next.js) | `sotaaaaa-inertia-v2` | 1853.6 |
| 2 | [SOTAAAAA · 惯性 · ASleepyTree](bots/champions/bot_v2_fast.js) | `sotaaaaa-inertia` | 1844.3 |
| 3 | [Claude Opus 5.5](bots/llm_v2/llm_v2_t1_d.js) | `inertia-advanced-4` | 1676.7 |
| 4 | [Gemini 4 Argon](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1636.3 |
| 5 | [GPT-6.2 Astra](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1613.9 |
| 6 | [GPT-6.2 Sol](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1566.5 |
| 7 | [Gemini 4 Carbon](bots/llm_v2/llm_v2_t1_e.js) | `inertia-advanced-5` | 1484.5 |
| 8 | [豆包 Seed 2.1 Lite](bots/llm_v2/llm_v2_t2_b.js) | `inertia-intermediate-2` | 1446.7 |
| 9 | [Claude Sonnet 5.5](bots/llm_v2/llm_v2_t1_f.js) | `inertia-advanced-6` | 1429.5 |
| 10 | [DeepSeek V4.1 Flash · 竞技场](bots/llm_v2/llm_v2_t2_a.js) | `inertia-intermediate-1` | 1410.2 |
| 11 | [示例策略](bots/example_my_bot.js) | `example_my_bot` | 1336.2 |
| 12 | [GPT-6 Luna](bots/llm_v2/llm_v2_t2_e.js) | `inertia-intermediate-5` | 1312.9 |
| 13 | [Gemini 3.8 Flash](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1286.5 |
| 14 | [DeepSeek V4.1 Flash · 惯性赛](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1102.3 |

### UniTank 泛化引擎

同一个 bot 去打不同物理规则的地图。它看得到坦克和子弹怎么动，得自己从观察里判断冰面有多滑、子弹碰墙会怎么弹。这个引擎有 27 个世界。[试玩泛化引擎](https://asleepytree.github.io/tank-arena/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=sotaaaaa-unitank&lang=zh)

| 名次 | 策略 / 模型 | 运行 ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · 泛化 · ASleepyTree](bots/champions/ood/ood_clean.js) | `sotaaaaa-unitank` | 1589.7 |
| 2 | [SOTAAAAA v2 · 泛化 · ASleepyTree · GPT-6.3 Astra](bots/champions/ood_next/ood_next.js) | `sotaaaaa-unitank-v2` | 1589.1 |
| 3 | [SysID-V4.6 U1 · ASleepyTree](bots/ood_archive/ut_v46_u1.js) | `ut_v46_u1` | 1562.7 |
| 4 | [SysID-V4.5 U1 · ASleepyTree](bots/ood_archive/ut_v45_u1.js) | `ut_v45_u1` | 1553.2 |
| 5 | [SysID-V4.3 U3 · ASleepyTree](bots/ood_anchors/ut_v43_u3.js) | `ut_v43_u3` | 1514.7 |
| 6 | [SysID-V4 U1 · ASleepyTree](bots/ood_anchors/ut_v4_u1.js) | `ut_v4_u1` | 1470.0 |
| 7 | [示例策略](bots/example_my_bot.js) | `example_my_bot` | 1220.5 |

## 挑战 SOTAAAAA，提交你的策略

选定引擎，让你的策略和对应的 SOTAAAAA 打一组对局。评测脚本会用固定起始种子，并轮换出生方。提交时附上策略名、目标引擎、源码或链接，以及运行命令和胜／负／平局数。[开 Issue 提交策略（需仓库访问权限）](https://github.com/aSleepyTree/tank-arena/issues/new?title=Bot%20submission%3A%20)

| 引擎 | SOTAAAAA 运行 ID | 建议对局 |
| --- | --- | --- |
| 经典（`v1`） | `sotaaaaa` | 100 局 |
| 惯性（`v2`） | `sotaaaaa-inertia` | 100 局 |
| 泛化（`ood`） | `sotaaaaa-unitank` | 108 局，加 `--world all_27`，每个世界 4 局 |

例如在经典引擎里打 100 局，再用多个参考对手估算 Elo。

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green sotaaaaa --games 100 --seed 100001 --workers 4
node run_elo.mjs --engine v1 --bot ./my_bot.js --games 64 --seed 300001 --workers 4
```

- **对战胜率**是胜局数除以总局数。也请附上**对战得分率**，每胜一局计 1 分，平一局计半分。得分率高于 50% 表示这组对局占优。
- **Elo** 以同一引擎内的榜单分数作为参考。设候选分数为 `R`、对手为 `A`，预期得分是 `1 / (1 + 10^((A - R) / 400))`。榜单用所有对局联合拟合，每对双方各加半分平滑。投稿脚本固定对手分数，只拟合候选分数，并给出近似 95% 置信区间。`--games` 是对每个对手的局数。经典和惯性用偶数，UniTank 用 54 的倍数，每个世界都交换出生方。 [Elo 评测脚本](run_elo.mjs)

榜单采用循环对战。每对策略在同一张地图上各打一次红方和绿方。经典和惯性每对共打 16 局，UniTank 每对在 27 个世界共打 108 局。部分策略使用随机数或按时间限制搜索，复跑成绩可能有浮动。[完整战绩和评测参数](docs/elo-v1.2.0.json)

所有内置冠军策略均不依赖引擎碰撞边界利用；物理引擎与碰撞规则以 `engines/v1/physics.js` 和 `test_physics.mjs` 为准。

[查看策略接口与示例](BOT_GUIDE.md)
