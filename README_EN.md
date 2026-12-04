# Tank Trouble AI Arena

**[Play in your browser ↗](https://asleepytree.github.io/tank-trouble/?lang=en)** · [Strategies and standings](#strategies-and-standings) · [简体中文](README.md)

Four tanks fight it out in the classic white maze. In the next arena, champion GT‑V31C faces an entire squad alone.

<table>
<tr>
<th width="53%">Classic white maze · Four-tank free-for-all</th>
<th width="47%">GT-V31C vs. four</th>
</tr>
<tr>
<td><a href="media/classic-4ffa.gif"><img src="media/classic-4ffa.gif" alt="Red, green, blue, and purple tanks trade shots in the classic white maze"></a></td>
<td><a href="media/gt-v31c-1v4.gif"><img src="media/gt-v31c-1v4.gif" alt="The cyan champion dodges incoming fire and shoots back at four orange tanks"></a></td>
</tr>
</table>

[Challenge a bot](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=v1_fast&lang=en) · [Watch one vs. eight](#one-vs-eight)

## One vs. Eight

There’s nowhere to hide in the open arena. See how long the cyan tank lasts against eight opponents.

![Eight tanks converge on the cyan champion in an open arena](media/gt-v31c-1v8.gif)

## Strategies and Standings

- **Arena team strategies** include GT-V31C for Classic, V2-GT-V5.8A for Inertia, and SysID-V4.6 U3 for UniTank. They simulate where tanks and shells will go next. V1 uses bank shots to pressure opponents into moving. V2 also plans around inertia, and UniTank infers the physics from observations.
- **AlphaTank** uses reinforcement learning to pick its moves. It faces the search champion in the featured four-tank match.
- **Pro Tactician** uses geometry to find bank shots and predict which routes will avoid incoming fire. The arena also includes language-model-written opponents at several difficulty levels.

### V1 Classic

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | GT-V31C · Fast | Tank Trouble AI Arena team | 2427.9 |
| 2 | GT-V31C · Clean | Tank Trouble AI Arena team | 2422.2 |
| 3 | AlphaTank V6.5 | Tank Trouble AI Arena team | 2225.0 |
| 4 | GPT-6.2 Sol · Classic | GPT-6.2 Sol | 2079.1 |
| 5 | GPT-6.2 Astra · Classic | GPT-6.2 Astra | 1969.3 |

### V2 Inertia

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | V2-GT-V5.8A | Tank Trouble AI Arena team | 2085.9 |
| 2 | Inertia Forecast | GPT-6.2 Astra | 1791.3 |
| 3 | V2 Apex Predator | Gemini 4 Argon | 1734.5 |
| 4 | V2 Vector | GPT-6.2 Sol | 1704.6 |

### UniTank

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | SysID-V4.6 U3 · Clean | Tank Trouble AI Arena team | 2269.5 |
| 2 | SysID-V4.6 U3 · Fast | Tank Trouble AI Arena team | 2223.5 |

Each table uses that engine’s release ratings. Model credits come from the original evaluation records. Use the current runner for fresh UniTank results. [See the full bot roster](bots_manifest.json).

## Submit a Bot

Built a bot that can outmaneuver the champions or find a better bank shot? [Open a strategy submission issue](https://github.com/aSleepyTree/tank-trouble-arena/issues/new?title=Bot%20submission%3A%20). Include the bot's name, target engine, a short explanation, and a JavaScript code block or source link. Replays and match results are welcome. [See the bot API and starter example](BOT_GUIDE.md).

## Play Locally

Use Node.js 18 or newer.

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

[Open the arena](http://127.0.0.1:8080/?lang=en) and choose a replay or click **Challenge a bot**. Drive with **WASD** and fire with **Space**.

[Build your own bot](BOT_GUIDE.md) · [MIT license](LICENSE)
