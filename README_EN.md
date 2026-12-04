# Tank Arena

**[Play in your browser ↗](https://asleepytree.github.io/tank-trouble/?lang=en)** · **[Challenge a bot](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&red=__human__&green=sotaaaaa&lang=en)** · **[Local multiplayer](https://asleepytree.github.io/tank-trouble/web/index.html?engine=v1&players=2&lang=en)** · [Strategies and standings](#strategies-and-standings) · [简体中文](README.md)

## Run Locally

Use Node.js 18 or newer to serve the game locally.

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

Once the terminal reports that the server is running, paste `http://127.0.0.1:8080/?lang=en` into your browser. Choose **Challenge a bot** to drive with **WASD** and fire with **Space**, or choose **Local multiplayer** to set up 2–4 tanks on one computer, each controlled by a player or a bot. Open **Controls and key bindings** to change keys or give one player mouse control.

Four tanks fight it out in the classic white maze. In the next arena, the Classic champion faces an entire squad alone. These replays were recorded on an earlier engine version.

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

## One vs. Eight

There’s nowhere to hide in the open arena. See how long the cyan tank lasts against eight opponents.

![Eight tanks converge on the cyan champion in an open arena](media/classic-champion-1v8-en-fixed.webp)

## Strategies and Standings

Try [SOTAAAAA for Classic](bots/champions/bot_v1_fast.js), [the Inertia version](bots/champions/bot_v2_fast.js), and [the UniTank version](bots/champions/ood/ood_clean.js). [AlphaTank V6.5](bots/baselines/alphatank_ego.js) offers a reinforcement-learning opponent in Classic.

All three ratings tables record results on earlier physics. Version 1.1.0 fixes muzzle placement, wall corners, and same-tick collisions, and updates the champions’ shot predictors. Compare strategies on the same engine version and seeds.

- **Our strategies** include SOTAAAAA for Classic, SOTAAAAA · Inertia, and SOTAAAAA · UniTank. They simulate where tanks and shells will go next. V1 uses bank shots to pressure opponents into moving. V2 also plans around inertia, and UniTank infers the physics from observations.
- **AlphaTank** uses reinforcement learning to pick its moves. It faces the search champion in the featured four-tank match.
- **Gemini 4 Hydrogen’s ricochet and evasion strategy** uses geometry to find bank shots and predict incoming fire. The arena also includes language-model-written opponents at several difficulty levels.

Click a strategy name to open its source. To run a built-in strategy, choose its engine and pass the Run ID to `--red` or `--green`. Entries from the same model have distinct run IDs. For example, run Gemini 4 Carbon against SOTAAAAA:

```bash
node run_arena.mjs --engine v1 --red classic-advanced-3 --green sotaaaaa
```

### V1 Classic

Instant turns and bank shots. **SOTAAAAA** is the default opponent in Classic mode.

| Rank | Strategy / model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · ASleepyTree](bots/champions/bot_v1_fast.js) | `sotaaaaa` | 2427.9 |
| 2 | [GPT-6.2 Sol](bots/llm_v1/llm_v1_t1_a.js) | `classic-advanced-1` | 2079.1 |
| 3 | [GPT-6.2 Astra](bots/llm_v1/llm_v1_t1_b.js) | `classic-advanced-2` | 1969.3 |
| 4 | [Gemini 4 Carbon](bots/llm_v1/llm_v1_t1_c.js) | `classic-advanced-3` | 1954.7 |
| 5 | [Gemini 4 Hydrogen · Classic entry](bots/llm_v1/llm_v1_t1_d.js) | `classic-advanced-4` | 1948.1 |
| 6 | [Claude Opus 5.5](bots/llm_v1/llm_v1_t1_e.js) | `classic-advanced-5` | 1880.0 |
| 7 | [Gemini 4 Hydrogen · Ricochet and evasion](bots/baselines/pro_tactician.js) | `pro_tactician` | 1868.9 |
| 8 | [Gemini 4 Argon](bots/llm_v1/llm_v1_t1_f.js) | `classic-advanced-6` | 1848.7 |
| 9 | [Claude Sonnet 5.5](bots/llm_v1/llm_v1_t1_g.js) | `classic-advanced-7` | 1739.6 |
| 10 | [DeepSeek V4.1 Flash · Reasoning](bots/llm_v1/llm_v1_t2_a.js) | `classic-intermediate-1` | 1722.0 |
| 11 | [Gemini 3.8 Flash](bots/llm_v1/llm_v1_t2_b.js) | `classic-intermediate-2` | 1709.3 |
| 12 | [Doubao Seed 2.1 Lite](bots/llm_v1/llm_v1_t2_c.js) | `classic-intermediate-3` | 1502.4 |
| 13 | [Qwen 3.8 Max](bots/llm_v1/llm_v1_t2_d.js) | `classic-intermediate-4` | 1456.4 |
| 14 | [Kimi K2.6](bots/llm_v1/llm_v1_t2_e.js) | `classic-intermediate-5` | 1450.8 |
| 15 | [GLM 5.3](bots/llm_v1/llm_v1_t2_f.js) | `classic-intermediate-6` | 1445.2 |
| 16 | [Doubao Seed 2.1 Pro](bots/llm_v1/llm_v1_t2_g.js) | `classic-intermediate-7` | 1412.5 |
| 17 | [DeepSeek V4.1 Flash · Direct](bots/llm_v1/llm_v1_t3_a.js) | `classic-starter-1` | 1269.9 |
| 18 | [GPT-6 Luna](bots/llm_v1/llm_v1_t3_b.js) | `classic-starter-2` | 1159.1 |
| 19 | [Doubao Seed 2.0 Lite](bots/llm_v1/llm_v1_t3_c.js) | `classic-starter-3` | 970.6 |

### V2 Inertia

Momentum carries the tank through turns, so every bot has to plan when to brake. All six rated strategies are listed. Six other opponents are playable and await ratings.

| Rank | Strategy / model | Run ID | Elo |
| ---: | --- | --- | ---: |
| 1 | [SOTAAAAA · Inertia · ASleepyTree](bots/champions/bot_v2_fast.js) | `sotaaaaa-inertia` | 2085.9 |
| 2 | [GPT-6.2 Astra](bots/llm_v2/llm_v2_t1_a.js) | `inertia-advanced-1` | 1791.3 |
| 3 | [Gemini 4 Argon](bots/llm_v2/llm_v2_t1_b.js) | `inertia-advanced-2` | 1734.5 |
| 4 | [GPT-6.2 Sol](bots/llm_v2/llm_v2_t1_c.js) | `inertia-advanced-3` | 1704.6 |
| 5 | [Gemini 3.8 Flash](bots/llm_v2/llm_v2_t2_c.js) | `inertia-intermediate-3` | 1400.1 |
| 6 | [DeepSeek V4.1 Flash](bots/llm_v2/llm_v2_t2_d.js) | `inertia-intermediate-4` | 1262.4 |

### UniTank · Generalization Engine

The same bot plays across worlds with different physics. It watches how tanks move and how shells rebound to figure out the rules. UniTank has 27 worlds. [Play UniTank](https://asleepytree.github.io/tank-trouble/web/index.html?engine=ood&world=OOD_ICE_FAST&red=__human__&green=sotaaaaa-unitank&lang=en)

| Strategy | Run ID | Reference Elo | Role |
| --- | --- | ---: | --- |
| [SOTAAAAA · UniTank · ASleepyTree](bots/champions/ood/ood_clean.js) | `sotaaaaa-unitank` | 2269.5 | Default opponent in the demo |
| [SysID-V4.3 U3](bots/ood_anchors/ut_v43_u3.js) | `ut_v43_u3` | 2176.8 | Evaluation opponent |
| [SysID-V4 U1](bots/ood_anchors/ut_v4_u1.js) | `ut_v4_u1` | 2011.2 | Evaluation opponent |

The evaluator uses these three fixed references to estimate candidate ratings.

## Challenge SOTAAAAA and submit your strategy

Pick your engine and play a head-to-head match against its SOTAAAAA strategy. The runner alternates spawn sides and uses a fixed starting seed. Send the strategy name, engine, JavaScript source or a link, and your match command and win/loss/draw totals. Every score is welcome. Readers with repository access can submit through Issues. [Open a strategy submission issue](https://github.com/aSleepyTree/tank-trouble-arena/issues/new?title=Bot%20submission%3A%20)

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
- **Elo** uses multiple opponents at fixed reference ratings. The evaluator finds the rating that best explains your results using the Elo expected-score curve and reports a 95% confidence interval. For your rating `R` and an opponent rated `A`, the expected score is `1 / (1 + 10^((A - R) / 400))`. `--games` is per opponent for this command. The estimates are provisional while the anchors retain their historical ratings. Compare Elo within the same engine version and evaluation setup. The UniTank Elo command uses eight blind test worlds. [Elo evaluator](run_elo.mjs)

[See the bot interface and starter example](BOT_GUIDE.md)
