# Tank Trouble AI Arena

**[Play in your browser ↗](https://asleepytree.github.io/tank-trouble/?lang=en)** · **[Challenge a bot](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=v1_fast&lang=en)** · [Strategies and standings](#strategies-and-standings) · [简体中文](README.md)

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

## One vs. Eight

There’s nowhere to hide in the open arena. See how long the cyan tank lasts against eight opponents.

![Eight tanks converge on the cyan champion in an open arena](media/gt-v31c-1v8.gif)

## Strategies and Standings

- **Our strategies** include GT-V31C for Classic, V2-GT-V5.8A for Inertia, and SysID-V4.6 U3 for UniTank. They simulate where tanks and shells will go next. V1 uses bank shots to pressure opponents into moving. V2 also plans around inertia, and UniTank infers the physics from observations.
- **AlphaTank** uses reinforcement learning to pick its moves. It faces the search champion in the featured four-tank match.
- **Pro Tactician** uses geometry to find bank shots and predict which routes will avoid incoming fire. The arena also includes language-model-written opponents at several difficulty levels.

### V1 Classic

Instant turns and bank shots. All 21 rated strategies are listed. The top two entries are versions of GT-V31C: one uses the playstyle shown in the siege footage; the other searches fewer moves to decide faster.

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | Ricochet Tactics (faster decisions) | ASleepyTree | 2427.9 |
| 2 | Ricochet Tactics (original playstyle) | ASleepyTree | 2422.2 |
| 3 | AlphaTank V6.5 | ASleepyTree | 2225.0 |
| 4 | GPT-6.2 Sol · Classic | GPT-6.2 Sol | 2079.1 |
| 5 | GPT-6.2 Astra · Classic | GPT-6.2 Astra | 1969.3 |
| 6 | Gemini 4 Carbon · Classic | Gemini 4 Carbon | 1954.7 |
| 7 | Gemini 4 Hydrogen · Classic | Gemini 4 Hydrogen | 1948.1 |
| 8 | Claude Opus 5.5 · Classic | Claude Opus 5.5 | 1880.0 |
| 9 | Pro Tactician | Gemini 4 Hydrogen | 1868.9 |
| 10 | Gemini 4 Argon · Classic | Gemini 4 Argon | 1848.7 |
| 11 | Claude Sonnet 5.5 · Classic | Claude Sonnet 5.5 | 1739.6 |
| 12 | DeepSeek V4.1 Flash · Classic · Reasoning | DeepSeek V4.1 Flash | 1722.0 |
| 13 | Gemini 3.8 Flash · Classic | Gemini 3.8 Flash | 1709.3 |
| 14 | Doubao Seed 2.1 Lite · Classic | Doubao Seed 2.1 Lite | 1502.4 |
| 15 | Qwen 3.8 Max · Classic | Qwen 3.8 Max | 1456.4 |
| 16 | Kimi K2.6 · Classic | Kimi K2.6 | 1450.8 |
| 17 | GLM 5.3 · Classic | GLM 5.3 | 1445.2 |
| 18 | Doubao Seed 2.1 Pro · Classic | Doubao Seed 2.1 Pro | 1412.5 |
| 19 | DeepSeek V4.1 Flash · Classic · Direct | DeepSeek V4.1 Flash | 1269.9 |
| 20 | GPT-6 Luna · Classic | GPT-6 Luna | 1159.1 |
| 21 | Doubao Seed 2.0 Lite · Classic | Doubao Seed 2.0 Lite | 970.6 |

### V2 Inertia

Momentum carries the tank through turns, so every bot has to plan when to brake. All six rated strategies are listed.

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | Inertia Search | ASleepyTree | 2085.9 |
| 2 | Inertia Forecast | GPT-6.2 Astra | 1791.3 |
| 3 | V2 Apex Predator | Gemini 4 Argon | 1734.5 |
| 4 | V2 Vector | GPT-6.2 Sol | 1704.6 |
| 5 | ApexInertia | Gemini 3.8 Flash | 1400.1 |
| 6 | DeepSeek Flash · Inertia | DeepSeek V4.1 Flash | 1262.4 |

### UniTank · Generalization Engine

The same bot plays across worlds with different physics. It watches how tanks move and how shells rebound to figure out the rules. UniTank has 27 worlds: seven presets and the three blind test suites below. [Play UniTank](https://asleepytree.github.io/tank-trouble/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=ood_clean&lang=en)

**Playable strategies** (SysID-V4.6 U3)

| Rank | Strategy | Author | Elo |
| ---: | --- | --- | ---: |
| 1 | Adaptive Search (original playstyle) | ASleepyTree | 2269.5 |
| 2 | Adaptive Search (faster decisions) | ASleepyTree | 2223.5 |

**Generalization results** (each row is a separate benchmark)

| Test suite | Best-scoring version | Elo |
| --- | --- | ---: |
| Eight blind benchmark worlds | SysID-V4.6 U1 | 2300.9 |
| Eight unseen worlds (zero-shot) | SysID-V4.6 U1 | 2170.8 |
| Four worlds with more extreme rules | SysID-V4.5 U1 | 2066.9 |

These are historical research results. The browser demo includes two variants of U3. Elo scores are comparable within each engine or test suite. [Full bot roster](bots_manifest.json)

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
