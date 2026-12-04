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

## LLM Strategy Ladder (28 LLM Bots + 2 OOD Anchors)

All LLM-generated opponent bots are anonymized by calibrated skill tier (`tier1` / `tier2` / `tier3`) so you can benchmark across a continuous **971 → 2079 Elo** gradient:

- **V1 Tier 1 — Frontier LLMs (7)** (`bots/llm_v1/`): `llm_v1_t1_a` (`2079`), `llm_v1_t1_b` (`1969`), `llm_v1_t1_c` (`1955`, 4-FFA `#1`), `llm_v1_t1_d` (`1948`), `llm_v1_t1_e` (`1880`), `llm_v1_t1_f` (`1849`), `llm_v1_t1_g` (`1740`)
- **V1 Tier 2 — Mid-Tier LLMs (7)**: `llm_v1_t2_a` (`1722`), `llm_v1_t2_b` (`1709`), `llm_v1_t2_c` (`1502`), `llm_v1_t2_d` (`1456`), `llm_v1_t2_e` (`1451`), `llm_v1_t2_f` (`1445`), `llm_v1_t2_g` (`1413`)
- **V1 Tier 3 — Entry / Floor LLMs (3)**: `llm_v1_t3_a` (`1270`), `llm_v1_t3_b` (`1159`), `llm_v1_t3_c` (`971`)
- **V2 Inertia LLMs (11)** (`bots/llm_v2/`): `llm_v2_t1_a` (`1791`), `llm_v2_t1_b` (`1735`), `llm_v2_t1_c` (`1705`), `llm_v2_t1_d`..`llm_v2_t1_f` (agent-built V2), `llm_v2_t2_a`..`llm_v2_t2_e` (`1262`–`1400`)
- **OOD Anchors (2)** (`bots/ood_anchors/`): `ut_v43_u3` (`2177`), `ut_v4_u1` (`2011`)

## Bring Your Own Bot

Copy `bots/example_my_bot.js` and export `{ id, name, create() { return { decide(state, helpers) { return { forward, backward, turn, shoot }; } }; } }`, then run:

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green v1_fast --games 20 --workers 4
```

## License

Released under the [MIT License](LICENSE).
