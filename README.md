# Tank Trouble AI Arena (Pure-CPU Release)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-0-success.svg)](package.json)

**English** | [简体中文](README_ZH.md)

Self-contained, **zero-dependency Node.js (`>= 18`) pure-CPU** benchmark & strategy suite covering three Tank Trouble physics engines (**V1 Classic**, **V2 Inertia**, **OOD / UniTank 27-world blind physics**), fast search champions, and a curated **971 → 2079 Elo** LLM strategy ladder.

## 1. Quick Start (Pure CPU, 0 `npm install`)

```bash
# 1. Verify all 3 engines, 27 OOD worlds, and 36 bots
node test_smoke.mjs

# 2. List all included bots (with calibrated Elo) & 27 OOD worlds
node run_arena.mjs --list

# 3. Run multi-core CPU matches (1v1, 4-FFA, or OOD blind)
node run_arena.mjs --engine v1  --red v1_fast  --green llm_v1_t1_a --games 20 --workers 4
node run_arena.mjs --engine v1  --mode ffa --bots llm_v1_t1_c,llm_v1_t1_a,llm_v1_t1_e,llm_v1_t2_a --games 12 --workers 4
node run_arena.mjs --engine v2  --red v2_fast  --green llm_v2_t1_a --games 20 --workers 4
node run_arena.mjs --engine ood --world all_mock_v1 --red ood_fast --green ut_v43_u3 --games 16 --workers 4

# 4. Estimate your own bot's anchored Elo against the calibrated ladder
node run_elo.mjs --engine v1 --bot ./bots/example_my_bot.js --games 10 --workers 4

# 5. Launch zero-dependency 60 FPS Browser Live Viewer (watch any bots or play Human WASD+Space!)
node serve.mjs
# Open http://127.0.0.1:8080/
```

> Full bot observation & helper API reference: see [`BOT_GUIDE.md`](BOT_GUIDE.md). Includes pure-JS CPU RL baseline `alphatank_ego` (`2225 Elo`) and rule baseline `pro_tactician` (`1869 Elo`) in `bots/baselines/`.

## 2. Included Engines

| Engine | Core Files | Modes / Coverage |
| :--- | :--- | :--- |
| **V1 Classic** | `engines/v1/game.js`, `game_ffa.js` | Classic instant-turn 1v1 & 4-FFA |
| **V2 Inertia** | `engines/v2/game_v2.js`, `game_v2_ffa.js` | Momentum/inertia 1v1 & 4-FFA |
| **OOD / UniTank** | `engines/ood/unitank_game.js`, `spec.js`, `mock_ood_worlds.json` | Strict-blind (`hideConfig: true`) multi-physics engine: **7 `OOD_*` presets + 8 `MOCK_OOD_V1` + 8 `MOCK_OOD_V2` + 4 `MOCK_OOD_V3` = 27 worlds** |

## 3. Included Optimal Champions (Round-Robin Elo & Single-Thread CPU Speed)

| Bot ID | Engine | Calibrated / RR Elo | Single-Thread CPU (`mean / p95`) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `v1_fast` | V1 | **2427.9** (Δ -1.1 vs `#1`) | **4.79~8.36 / 14.31 ms/t** | 2.33× faster solo, >16.7ms rate 1.15% |
| `v1_clean` | V1 | **2422.2** (0-diff) | **8.79 ms/t** | Bit-identical to frozen `#1` |
| `v2_fast` | V2 | **2085.9** (0-diff) | **2.56~3.57 / 11.82 ms/t** | 0-diff optimal (`p99 = 14.44ms`, 0.09% >16.7ms) |
| `ood_fast` | OOD | **2223.5** (Δ -1.6 vs `#1`) | **1.19~1.47 / 3.75 ms/t** | 0% >16.7ms across 27 blind worlds, 0.5% SK |
| `ood_clean` | OOD | **2269.5** (0-diff) | **1.50 ms/t** | Bit-identical to frozen `ut_v46_u3` |

## 4. Curated Anonymous LLM Strategy Ladder (28 LLM Bots + 2 OOD Anchors)

All LLM-generated opponent bots are anonymized by calibrated skill tier (`tier1` / `tier2` / `tier3`) so you can benchmark across a continuous **971 → 2079 Elo** gradient:

- **V1 Tier 1 — Frontier LLMs (7)** (`bots/llm_v1/`): `llm_v1_t1_a` (`2079`), `llm_v1_t1_b` (`1969`), `llm_v1_t1_c` (`1955`, 4-FFA `#1`), `llm_v1_t1_d` (`1948`), `llm_v1_t1_e` (`1880`), `llm_v1_t1_f` (`1849`), `llm_v1_t1_g` (`1740`)
- **V1 Tier 2 — Mid-Tier LLMs (7)**: `llm_v1_t2_a` (`1722`), `llm_v1_t2_b` (`1709`), `llm_v1_t2_c` (`1502`), `llm_v1_t2_d` (`1456`), `llm_v1_t2_e` (`1451`), `llm_v1_t2_f` (`1445`), `llm_v1_t2_g` (`1413`)
- **V1 Tier 3 — Entry / Floor LLMs (3)**: `llm_v1_t3_a` (`1270`), `llm_v1_t3_b` (`1159`), `llm_v1_t3_c` (`971`)
- **V2 Inertia LLMs (11)** (`bots/llm_v2/`): `llm_v2_t1_a` (`1791`), `llm_v2_t1_b` (`1735`), `llm_v2_t1_c` (`1705`), `llm_v2_t1_d`..`llm_v2_t1_f` (agent-built V2), `llm_v2_t2_a`..`llm_v2_t2_e` (`1262`–`1400`)
- **OOD Anchors (2)** (`bots/ood_anchors/`): `ut_v43_u3` (`2177`), `ut_v4_u1` (`2011`)

## 5. Plugging In Your Own Bot

Copy `bots/example_my_bot.js` and export `{ id, name, create() { return { decide(state, helpers) { return { forward, backward, turn, shoot }; } }; } }`, then run:

```bash
node run_arena.mjs --engine v1 --red ./my_bot.js --green v1_fast --games 20 --workers 4
```

## 6. License

Released under the [MIT License](LICENSE).
