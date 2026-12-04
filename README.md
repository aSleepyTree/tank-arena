# Tank Trouble AI Arena · AI 坦克竞技场

**[在线试玩 ↗](https://asleepytree.github.io/tank-trouble/?lang=zh)** · [策略与榜单](#策略与榜单) · [English](README_EN.md)

四辆坦克在白底迷宫里各自为战。另一边，冠军 GT‑V31C 一个人顶着四辆坦克的交叉火力。

<table>
<tr>
<th width="53%">经典白底 · 四车混战</th>
<th width="47%">GT-V31C · 一打四</th>
</tr>
<tr>
<td><a href="media/classic-4ffa.gif"><img src="media/classic-4ffa.gif" alt="红、绿、蓝、紫四辆坦克在白底迷宫里交火"></a></td>
<td><a href="media/gt-v31c-1v4.gif"><img src="media/gt-v31c-1v4.gif" alt="青色坦克闪过炮火，向围攻它的四辆橙色坦克还击"></a></td>
</tr>
</table>

[亲自上场](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=v1_fast&lang=zh) · [看一打八](#一打八)

## 一打八

这次没墙可躲。看青色坦克能在八辆车的围攻下撑多久。

![八辆坦克从四面围攻开阔场地中的青色冠军](media/gt-v31c-1v8.gif)

## 策略与榜单

- **搜索冠军**会模拟坦克和子弹接下来的走向。V1 用反弹弹道逼位，V2 还要算上转弯和刹车的惯性，UniTank 则会从观察里推断当前的物理规则。
- **AlphaTank** 用强化学习选动作。首屏那场四车混战里，它和搜索冠军同场较量。
- **Pro Tactician** 用几何规则找反弹射线，再预判来弹、决定往哪躲。还有一组由大模型编写的对手，可以从入门打到高手。

### V1 经典

| 名次 | 策略 | Elo |
| ---: | --- | ---: |
| 1 | 经典搜索冠军 · 快速版 | 2427.9 |
| 2 | GT-V31C · 精简版 | 2422.2 |
| 3 | AlphaTank | 2225.0 |

### V2 惯性

| 名次 | 策略 | Elo |
| ---: | --- | ---: |
| 1 | 惯性搜索冠军 | 2085.9 |
| 2 | 惯性高手 1 | 1791.3 |
| 3 | 惯性高手 2 | 1734.5 |

### UniTank 盲测

| 名次 | 策略 | Elo |
| ---: | --- | ---: |
| 1 | 盲测搜索冠军 · 精简版 | 2269.5 |
| 2 | 盲测搜索冠军 · 快速版 | 2223.5 |

榜单列出各引擎发布时的已评分策略，按同一引擎内的 Elo 排名。UniTank 比赛可用新版评测器复测，早期成绩保留作参考。[查看完整策略清单](bots_manifest.json)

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
