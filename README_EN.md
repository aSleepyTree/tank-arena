# Tank Trouble AI Arena

**[Play in your browser ↗](https://asleepytree.github.io/tank-trouble/?lang=en)** · **[Challenge a bot](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=en)** · [Strategies and standings](#strategies-and-standings) · [简体中文](README.md)

Four tanks fight it out in the classic white maze. In the next arena, the Classic champion faces an entire squad alone.

<table>
<tr>
<th width="53%">Classic white maze · Four-tank free-for-all</th>
<th width="47%">Classic champion vs. four</th>
</tr>
<tr>
<td><a href="media/classic-4ffa-en.gif"><img src="media/classic-4ffa-en.gif" alt="Red, green, blue, and purple tanks trade shots in the classic white maze"></a></td>
<td><a href="media/classic-champion-1v4-en.gif"><img src="media/classic-champion-1v4-en.gif" alt="The cyan champion dodges incoming fire and shoots back at four orange tanks"></a></td>
</tr>
</table>

## One vs. Eight

There’s nowhere to hide in the open arena. See how long the cyan tank lasts against eight opponents.

![Eight tanks converge on the cyan champion in an open arena](media/classic-champion-1v8-en.gif)

## Strategies and Standings

- **Our strategies** include SOTAAAAA for Classic, V2-GT-V5.8A for Inertia, and SysID-V4.6 U3 for UniTank. They simulate where tanks and shells will go next. V1 uses bank shots to pressure opponents into moving. V2 also plans around inertia, and UniTank infers the physics from observations.
- **AlphaTank** uses reinforcement learning to pick its moves. It faces the search champion in the featured four-tank match.
- **Gemini 4 Hydrogen’s ricochet and evasion strategy** uses geometry to find bank shots and predict incoming fire. The arena also includes language-model-written opponents at several difficulty levels.

Click a strategy name to open its source. To run a built-in strategy, choose its engine and pass the Run ID to `--red` or `--green`. For example, run Gemini 4 Carbon against SOTAAAAA:

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

[Archived strategies and ratings](docs/STRATEGY_ARCHIVE.md)

### V1 Classic

Instant turns and bank shots. **SOTAAAAA** is the default opponent in Classic mode.

| Rank | Strategy / model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 2427.9 |
| 2 | [AlphaTank V6.5 · ASleepyTree](bots/baselines/alphatank_ego.js) | `alphatank_ego` | 2225.0 |
| 3 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 2079.1 |
| 4 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1969.3 |
| 5 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1954.7 |
| 6 | [Gemini 4 Hydrogen (classic benchmark entry)](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1948.1 |
| 7 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1880.0 |
| 8 | [Gemini 4 Hydrogen (ricochet & evasion)](bots/baselines/pro_tactician.js) | `pro_tactician` | 1868.9 |
| 9 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1848.7 |
| 10 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1739.6 |
| 11 | [DeepSeek V4.1 Flash (reasoning)](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1722.0 |
| 12 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1709.3 |
| 13 | [Doubao Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1502.4 |
| 14 | [Qwen 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1456.4 |
| 15 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1450.8 |
| 16 | [GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1445.2 |
| 17 | [Doubao Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1412.5 |
| 18 | [DeepSeek V4.1 Flash (direct)](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1269.9 |
| 19 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1159.1 |
| 20 | [Doubao Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 970.6 |

### V2 Inertia

Momentum carries the tank through turns, so every bot has to plan when to brake. All six rated strategies are listed. Six other opponents are playable and await ratings.

| Rank | Strategy / model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [V2-GT-V5.8A · ASleepyTree](bots/champions/bot_v2_fast.js) | `v2_fast` | 2085.9 |
| 2 | [GPT-6.2 Astra · Inertia Forecast](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1791.3 |
| 3 | [Gemini 4 Argon · V2 Apex Predator](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1734.5 |
| 4 | [GPT-6.2 Sol · V2 Vector](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1704.6 |
| 5 | [Gemini 3.8 Flash · ApexInertia](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1400.1 |
| 6 | [DeepSeek V4.1 Flash · Inertia](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1262.4 |

### UniTank · Generalization Engine

The same bot plays across worlds with different physics. It watches how tanks move and how shells rebound to figure out the rules. UniTank has 27 worlds: seven presets and the three blind test suites below. [Play UniTank](https://asleepytree.github.io/tank-trouble/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=ood_clean&lang=en)

**Current strategy**

| Rank | Strategy / model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SysID-V4.6 U3 · ASleepyTree](bots/champions/ood/ood_clean.js) | `ood_clean` | 2269.5 |

**Generalization results** · [Full standings for all 14 entrants in each suite](docs/UNITANK_BENCHMARKS.md)

| Test suite | Best-scoring version | Elo |
| --- | --- | ---: |
| Eight blind benchmark worlds | SysID-V4.6 U1 | 2300.9 |
| Eight unseen worlds (zero-shot) | SysID-V4.6 U1 | 2170.8 |
| Four worlds with more extreme rules | SysID-V4.5 U1 | 2066.9 |

These are historical research results. Elo scores are comparable within each engine or test suite. [Full bot roster](bots_manifest.json)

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
