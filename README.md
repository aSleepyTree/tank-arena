# Tank Trouble AI Arena · AI 坦克竞技场

**[在线试玩 ↗](https://asleepytree.github.io/tank-trouble/)** · [English](README_EN.md)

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

[亲自上场](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=v1_fast) · [看一打八](#一打八)

## 一打八

这次没墙可躲。看青色坦克能在八辆车的围攻下撑多久。

![八辆坦克从四面围攻开阔场地中的青色冠军](media/gt-v31c-1v8.gif)

## 本地试玩

用 Node.js 18 或更新版本启动。

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

[打开竞技场](http://127.0.0.1:8080/)，选一场回放，或者点 **Challenge a bot**。用 **WASD** 开坦克，**空格**开火。

[编写自己的 bot](BOT_GUIDE.md) · [MIT 许可](LICENSE)
