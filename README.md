# Tank Trouble AI Arena

**English** · [简体中文](README_ZH.md) · [Watch the 1v8 siege](#the-1v8-siege) · [Play locally](#play-locally)

**One tank. Four opponents.** Watch **GT-V31C**, the top-ranked V1 search bot in the original benchmark, break a four-tank surround and take out the entire squad.

![GT-V31C, marked in cyan, dodges incoming fire and eliminates four orange opponents](media/gt-v31c-1v4.gif)

*Recorded 1v4 win · Seed 911346 · Squad mean Elo 2040 · GT-V31C won 2 of 30 trials in this matchup.*

## The 1v8 siege

![Eight tanks surround GT-V31C in an open arena. The champion eliminates four before being destroyed.](media/gt-v31c-1v8.gif)

*Recorded 1v8 loss · Seed 914488 · Squad mean Elo 1970 · GT-V31C won 0 of 38 trials in this matchup.*

## Play locally

Run the arena on your CPU with Node.js 18+ and zero dependencies.

```bash
git clone https://github.com/aSleepyTree/tank-trouble-arena.git
cd tank-trouble-arena
node serve.mjs
```

Once the server is running, [open the arena homepage](http://127.0.0.1:8080/). Watch either recorded 1vN match at speeds as slow as 0.25×, start a fresh [1v1 duel](media/arena-duel.gif), or choose **Challenge a bot** and drive with **WASD** and **Space**.

## Change the physics

| Mode | What changes |
| --- | --- |
| **V1 Classic** | Instant turns make tight corners and bank shots decisive. |
| **V2 Inertia** | Momentum carries the tank through turns and changes when you need to brake. |
| **UniTank** | Bots face 27 worlds with hidden physics, including ice, bounce walls, and gravity zones. |

Put a search champion up against a rule-based bot, a pure-JS RL baseline, or one of 28 LLM bots. The [bot guide](BOT_GUIDE.md) shows how to enter your own bot and measure its Elo.

```bash
npm test                  # 38 bots and 27 blind worlds
npm run bench:ffa         # Four-tank free-for-all
npm run bench:ood         # Cross-physics matches
npm run elo:example       # Estimate Elo for the sample bot
```

## Included Engines

| Engine | Core Files | Modes / Coverage |
| :--- | :--- | :--- |
| **V1 Classic** | `engines/v1/game.js`, `game_ffa.js` | Classic instant-turn 1v1 & 4-FFA |
| **V2 Inertia** | `engines/v2/game_v2.js`, `game_v2_ffa.js` | Momentum/inertia 1v1 & 4-FFA |
| **OOD / UniTank** | `engines/ood/unitank_game.js`, `spec.js`, `mock_ood_worlds.json` | Strict-blind (`hideConfig: true`) multi-physics engine: **7 `OOD_*` presets + 8 `MOCK_OOD_V1` + 8 `MOCK_OOD_V2` + 4 `MOCK_OOD_V3` = 27 worlds** |

## Search Champions (Round-Robin Elo & Single-Thread CPU Speed)

| Bot ID | Engine | Calibrated / RR Elo | Single-Thread CPU (`mean / p95`) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `v1_fast` | V1 | **2427.9** (Δ -1.1 vs `#1`) | **4.79~8.36 / 14.31 ms/t** | 2.33× faster solo, >16.7ms rate 1.15% |
| `v1_clean` | V1 | **2422.2** (0-diff) | **8.79 ms/t** | Bit-identical to frozen `#1` |
| `v2_fast` | V2 | **2085.9** (0-diff) | **2.56~3.57 / 11.82 ms/t** | 0-diff optimal (`p99 = 14.44ms`, 0.09% >16.7ms) |
| `ood_fast` | OOD | **2223.5** (Δ -1.6 vs `#1`) | **1.19~1.47 / 3.75 ms/t** | 0% >16.7ms across 27 blind worlds, 0.5% SK |
| `ood_clean` | OOD | **2269.5** (0-diff) | **1.50 ms/t** | Bit-identical to frozen `ut_v46_u3` |

## Pick an Opponent

The arena includes 28 bots built with language models. Use Elo to choose a difficulty within each engine.

| Arena | Difficulty | Bots | Rated Elo | Try this bot ID |
| --- | --- | ---: | ---: | --- |
| V1 Classic | Starter | 3 | 971–1270 | `llm_v1_t3_a` |
| V1 Classic | Intermediate | 7 | 1413–1722 | `llm_v1_t2_a` |
| V1 Classic | Advanced | 7 | 1740–2079 | `llm_v1_t1_a` |
| V2 Inertia | Mixed | 11 | 1262–1791 (5 rated) | `llm_v2_t1_a` |

Try `llm_v1_t1_c` for four-tank free-for-alls. For the full roster, run `node run_arena.mjs --list` or see [the bot manifest](bots_manifest.json).

### UniTank Benchmark Opponents

Use `ut_v43_u3` (2177 Elo) or `ut_v4_u1` (2011 Elo) as a reference opponent on UniTank’s V1 blind-physics worlds.

## Bring Your Own Bot

Copy `bots/example_my_bot.js` and export `{ id, name, create() { return { decide(state, helpers) { return { forward, backward, turn, shoot }; } }; } }`, then run:

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green v1_fast --games 20 --workers 4
```

## License

Released under the [MIT License](LICENSE).
