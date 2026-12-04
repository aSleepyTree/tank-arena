# Tank Arena

**[Play in your browser ↗](https://asleepytree.github.io/tank-arena/?lang=en)** · **[Challenge a bot](https://asleepytree.github.io/tank-arena/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=en)** · **[Local multiplayer](https://asleepytree.github.io/tank-arena/web/index.html?engine=v1&players=2&lang=en)** · **[Watch 1 vs 4 live](https://asleepytree.github.io/tank-arena/web/index.html?mode=siege&players=5&seed=100890&lang=en)** · [Strategies and standings](#strategies-and-standings) · [简体中文](README.md)

## Run Locally

Use Node.js 18 or newer to serve the game locally.

```bash
git clone https://github.com/aSleepyTree/tank-arena.git
cd tank-arena
node serve.mjs
```

Once the terminal reports that the server is running, paste `http://127.0.0.1:8080/?lang=en` into your browser. Choose **Challenge a bot** to drive with **WASD** and fire with **Space**, or choose **Local multiplayer** to set up 2–4 tanks on one computer, each controlled by a player or a bot. Open **Controls and key bindings** to change keys or give one player mouse control.

Choose 1 vs 2 through 1 vs 8 under **Play mode** to watch SOTAAAAA take on a team. Set red to **Human player** to take control. **Export match record** downloads a JSON file with the seed, lineup, inputs for each tick, and result. To save a video, select **Record a new round** and download the MP4 or WebM when the round finishes. The browser determines the format.

Four tanks fight it out in the classic white maze. In the next arena, the Classic champion faces four opponents alone.

<table>
<tr>
<th width="53%">Classic white maze · Four-tank free-for-all</th>
<th width="47%">Classic champion vs. four</th>
</tr>
<tr>
<td><a href="media/classic-4ffa-en-fixed.webp"><img src="media/classic-4ffa-en-fixed.webp" alt="Red, green, blue, and purple tanks trade shots in the classic white maze"></a></td>
<td><a href="media/classic-champion-1v4-en-fixed.webp"><img src="media/classic-champion-1v4-en-fixed.webp" alt="The cyan champion dodges incoming fire and shoots back at four orange tanks"></a></td>
</tr>
</table>

Tank Arena is an independent project inspired by Sublab Games’ shared-screen maze battles and ricochet shots. [Play the original TankTrouble ↗](https://tanktrouble.com/)

## One vs. Eight

See how long the cyan tank lasts against eight opponents in an open arena.

![Eight tanks converge on the cyan champion in an open arena](media/classic-champion-1v8-en-fixed.webp)

## Strategies and Standings

The three tables rank strategies in one-on-one matches in Classic, Inertia, and UniTank. Each engine’s mean Elo is set to 1500. Compare ratings within the same table.

- **Our strategies** include SOTAAAAA for Classic, SOTAAAAA · Inertia, and SOTAAAAA · UniTank. They simulate where tanks and shells will go next. V1 uses bank shots to pressure opponents into moving. V2 also plans around inertia, and UniTank infers the physics from observations.
- **AlphaTank V6.5** uses reinforcement learning to pick its moves. It faces SOTAAAAA in the four-tank match above.
- **Gemini 4 Hydrogen’s ricochet and evasion strategy** uses geometry to find bank shots and predict incoming fire. The arena also includes language-model-written opponents at several difficulty levels.

Click a strategy name to open its source. To run a built-in strategy, choose its engine and pass the Run ID to `--red` or `--green`. Entries from the same model have distinct run IDs. For example, run Gemini 4 Carbon against SOTAAAAA:

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

### V1 Classic

Instant turns and bank shots. **SOTAAAAA** is the default opponent in Classic mode.

| Rank | Strategy / Model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 2027.6 |
| 2 | [AlphaTank V6.5 · ASleepyTree](bots/baselines/alphatank_ego.js) | `alphatank_ego` | 1775.9 |
| 3 | [Gemini 4 Hydrogen · Ricochet and evasion](bots/baselines/pro_tactician.js) | `pro_tactician` | 1732.8 |
| 4 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 1670.0 |
| 5 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1640.8 |
| 6 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1633.9 |
| 7 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1616.5 |
| 8 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1599.3 |
| 9 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1583.6 |
| 10 | [Gemini 4 Hydrogen · Classic entry](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1566.9 |
| 11 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1540.0 |
| 12 | [Doubao Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1445.8 |
| 13 | [DeepSeek V4.1 Flash · Reasoning](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1421.1 |
| 14 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1406.6 |
| 15 | [Qwen 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1381.0 |
| 16 | [GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1370.1 |
| 17 | [Example Starter Bot](bots/example_my_bot.js) | `example_my_bot` | 1364.5 |
| 18 | [Doubao Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1347.6 |
| 19 | [DeepSeek V4.1 Flash · Direct](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1265.8 |
| 20 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1077.7 |
| 21 | [Doubao Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 1032.5 |

### V2 Inertia

Tanks carry momentum, so strategies have to plan their turns and stops.

| Rank | Strategy / Model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · Inertia · ASleepyTree](bots/champions/bot_v2_fast.js) | `sotaaaaa-inertia` | 1897.4 |
| 2 | [Claude Opus 5.5](bots/llm_v2/llm_v2_t1_d.js) | `inertia-advanced-4` | 1710.6 |
| 3 | [Gemini 4 Argon](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1661.6 |
| 4 | [GPT-6.2 Astra](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1641.6 |
| 5 | [GPT-6.2 Sol](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1594.9 |
| 6 | [Gemini 4 Carbon](bots/llm_v2/llm_v2_t1_e.js) | `inertia-advanced-5` | 1518.2 |
| 7 | [Doubao Seed 2.1 Lite](bots/llm_v2/llm_v2_t2_b.js) | `inertia-intermediate-2` | 1468.7 |
| 8 | [Claude Sonnet 5.5](bots/llm_v2/llm_v2_t1_f.js) | `inertia-advanced-6` | 1450.8 |
| 9 | [DeepSeek V4.1 Flash · Arena](bots/llm_v2/llm_v2_t2_a.js) | `inertia-intermediate-1` | 1434.8 |
| 10 | [Example Starter Bot](bots/example_my_bot.js) | `example_my_bot` | 1358.3 |
| 11 | [GPT-6 Luna](bots/llm_v2/llm_v2_t2_e.js) | `inertia-intermediate-5` | 1338.7 |
| 12 | [Gemini 3.8 Flash](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1304.7 |
| 13 | [DeepSeek V4.1 Flash · Inertia match](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1119.7 |

### UniTank · Generalization Engine

The same bot plays across worlds with different physics. It watches how tanks move and how shells rebound to figure out the rules. UniTank has 27 worlds. [Play UniTank](https://asleepytree.github.io/tank-arena/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=sotaaaaa-unitank&lang=en)

| Rank | Strategy / Model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · UniTank · ASleepyTree](bots/champions/ood/ood_clean.js) | `sotaaaaa-unitank` | 1604.8 |
| 2 | [SysID-V4.6 U1 · ASleepyTree](bots/ood_archive/ut_v46_u1.js) | `ut_v46_u1` | 1575.3 |
| 3 | [SysID-V4.5 U1 · ASleepyTree](bots/ood_archive/ut_v45_u1.js) | `ut_v45_u1` | 1567.0 |
| 4 | [SysID-V4.3 U3 · ASleepyTree](bots/ood_anchors/ut_v43_u3.js) | `ut_v43_u3` | 1530.5 |
| 5 | [SysID-V4 U1 · ASleepyTree](bots/ood_anchors/ut_v4_u1.js) | `ut_v4_u1` | 1483.5 |
| 6 | [Example Starter Bot](bots/example_my_bot.js) | `example_my_bot` | 1239.0 |

## Challenge SOTAAAAA and submit your strategy

Pick your engine and play a head-to-head match against its SOTAAAAA strategy. The runner alternates spawn sides and uses a fixed starting seed. Send the strategy name, engine, JavaScript source or a link, and your match command and win/loss/draw totals. [Submit your strategy through Issues (requires repository access)](https://github.com/aSleepyTree/tank-arena/issues/new?title=Bot%20submission%3A%20)

| Engine | SOTAAAAA run ID | Suggested test |
| --- | --- | --- |
| Classic (`v1`) | `sotaaaaa` | 100 games |
| Inertia (`v2`) | `sotaaaaa-inertia` | 100 games |
| UniTank (`ood`) | `sotaaaaa-unitank` | 108 games with `--world all_27`, four games per world |

For example, run 100 Classic games with your bot.

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green sotaaaaa --games 100 --seed 100001 --workers 4
node run_elo.mjs --engine v1 --bot ./my_bot.js --games 64 --seed 300001 --workers 4
```

- **Head-to-head win rate** is wins divided by all games. Also report the **match score**, which counts each draw as half a win. A score above 50% means your strategy led that match.
- **Elo** uses fixed opponent ratings from the same engine’s standings. For a candidate rated `R` and an opponent rated `A`, expected score is `1 / (1 + 10^((A - R) / 400))`. The ladder jointly fits all results with a half-point of smoothing per side and matchup. The submission tool fits only the candidate rating and reports an approximate 95% confidence interval. Set `--games` per opponent to an even number in Classic and Inertia, or a multiple of 54 in UniTank so all 27 worlds are played from both spawn sides. [Elo evaluator](run_elo.mjs)

The standings use a round robin. Each pair swaps spawn sides on every map. Classic and Inertia play 16 games per pairing, and UniTank plays 108 across 27 worlds. Some strategies use randomness or time-limited search, so reruns can vary. [Match records and settings](docs/elo-v1.1.0.json)

[See the bot interface and starter example](BOT_GUIDE.md)
