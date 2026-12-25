# DraftPulse C9 — Fearless Draft Organizer & Automated Macro Scouting War Room

> Built for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** — **Category 2 (League of Legends): Macro Scouting & Draft Management System**.

**Live Demo:** https://wildanhabibie.github.io/draftpulse-c9/  
**License:** MIT ([`LICENSE`](./LICENSE))

---

## What It Solves

With **Fearless Draft** now defining competitive Bo3 and Bo5 League of Legends series, coaching staffs can no longer prepare single-game draft trees in disconnected spreadsheets. Every champion locked in Game 1 reshapes opponent comfort pools, damage profiles, engage thresholds, and Voidgrub/Dragon macro setups in Games 2 through 5.

**DraftPulse C9** unifies three coach-critical workflows into a zero-backend, modular browser war room:

1. **Official 20-Step Fearless Draft State Machine (Bo3 & Bo5)**
   - Enforces tournament pick/ban order (`BB1..BB3` -> `B1..R3` -> `RB4..BB5` -> `R4..R5`).
   - Supports **Hard Fearless** (globally locks prior picks for both teams and prevents wasted bans on globally locked champions), **Soft Fearless** (locks prior picks per team across side swaps), and **Standard** series.
   - Includes 1-click **`Simulate Pro G1 -> G2 Fearless`**, instant Blue/Red side swap between games, step-by-step Undo, and per-game Reset.
2. **Real-Time Composition Radar, Fearless Pinch Monitor & Deterministic Recommender**
   - Live 6-axis SVG Composition Radar (**Engage, Frontline, Scaling, Early Tempo, Waveclear, Objective Burn**) comparing Blue vs Red side plus live AD/AP damage split warnings.
   - **Fearless Pool Resilience ("Fearless Cliff") Monitor** flags every opponent player whose legal comfort pool shrinks to `<= 2` (`SQUEEZE_WINDOW`) or `<= 1` (`CRITICAL_PINCH`), turning multi-game pool attrition into targeted Phase-1/Phase-2 bans.
   - Transparent Top-5 Ban/Pick Recommender explains *why* each pick or ban scores high (opponent comfort, Fearless Pinch pressure, multi-role flex concealment, direct counter matchup, or AP/AD balance repair).
3. **Interactive Macro Scouting & GRID Series JSON Importer + Playbook Export**
   - Custom vector **Summoner's Rift Tactical Minimap** (100% original SVG assets — zero scraped Riot artwork) with 4 toggleable layers: **Jungle Paths**, **Objective Priority Heat**, **Vision Hotspots**, and **Early Skirmish Clusters**.
   - Client-side **GRID LoL Series State JSON Importer** (`data/sample-grid-series.json` included) parses official GRID `seriesState` payloads (`teams` & `games`) into live scouting dossiers usable immediately in both the Minimap and Fearless Draft Recommender.
   - **Prep Playbook** saves branching draft scenarios & scrim notes and exports a formatted Markdown briefing (`draftpulse-c9-playbook.md`) for pre-match staff review.

---

## Architecture & Methodology Write-Up

### System Architecture

```text
draftpulse-c9/
├── index.html                    # 3-tab Cloud9 tactical HUD (Draft, Macro Scouting, Playbook)
├── styles.css                    # Dark obsidian + Cloud9 Electric Sky Blue broadcast theme
├── js/
│   ├── champions.js              # 50+ pro-meta champions: roles, AP/AD splits, 6 ratings, counters
│   ├── teams.js                  # Preloaded LTA/LCK macro dossiers + normalized Rift coordinates
│   ├── draft-engine.js           # Pure ES module (0 DOM deps): state machine, evaluator, GRID parser
│   └── app.js                    # Interactive UI controller, SVG radar, SVG minimap, Playbook I/O
├── data/
│   └── sample-grid-series.json   # Ready-to-upload GRID Series State JSON fixture
└── tests/
    └── draft-engine.test.mjs     # Node 22 unit test suite (node:test + node:assert/strict)
```

### Analytical Methodology

1. **Cross-Game Fearless Lockout Tracking:**  
   `getFearlessLockouts(series, gameIndex)` computes `lockedForBlue` and `lockedForRed` sets deterministically across all preceding games `0 .. gameIndex - 1`. Under **Soft Fearless**, lockouts follow `teamId` rather than side color, so swapping a team from Blue in Game 1 to Red in Game 2 preserves accurate per-team lockouts. Under **Hard Fearless**, `canSelectChampion` also blocks redundant bans on globally locked champions so coaches never waste a ban slot during live prep.
2. **Composition Evaluation (`evaluateComposition`):**  
   Each champion carries normalized `0..10` ratings across 6 tactical dimensions (`engage`, `frontline`, `scaling`, `early`, `waveclear`, `objective`) plus `ad`/`ap` split percentages. Team totals are scaled `0..100` for the dual-polygon SVG radar and checked against coaching guardrails (e.g. `>= 76%` single-damage skew, `< 55` engage, `< 45` frontline, `< 58` waveclear). Role coverage is solved greedily from narrowest-role champions to multi-role flexes.
3. **Fearless Cliff Detection & Explainable Scoring (`analyzeFearlessPoolResilience` & `getDraftRecommendations`):**  
   Rather than an opaque black box, every Ban and Pick recommendation outputs a bounded score (`10..99`) alongside human-readable coaching reasons:
   - **Ban scoring:** `+24` enemy comfort match, `+18` Fearless Pinch bonus when removing a comfort pick leaves an opponent player at `<= 2` legal comfort picks, `+10` multi-role flex denial, `+16` per ally protected from a direct counter, `+8` Phase-1 blindable priority.
   - **Pick scoring:** `+22` ally signature comfort, `+14` missing role fill (`-22` role duplication penalty once `>= 2` picks exist), `+12` Phase-1 flex concealment, `+16` per direct enemy counter (`-14` per counter vulnerability), `+15` AP/AD damage-split repair, `+12/+10` engage/frontline stabilization.
4. **GRID Series Ingestion (`importGridSeriesJson`):**  
   Accepts official GRID Series State JSON exports (`{ seriesState: { tournament, teams, games } }` or top-level `{ teams, games }`), normalizes champion names (e.g., `"K'Sante"` -> `ksante`, `"Kai'Sa"` -> `kaisa`), computes win rate, first-blood rate, average duration, and observed player comfort pools, and registers the imported teams directly into the active scouting & draft dropdowns.

---

## Local Development & Running Tests

No build step or third-party runtime dependencies are required.

```bash
# 1. Run the pure-ES unit test suite (Node 22+)
node --test tests/draft-engine.test.mjs

# 2. Serve locally
python3 -m http.server 8095
# Open http://localhost:8095
```

### JetBrains IDE / JetBrains Air Workflow
To open, inspect, run tests, and extend DraftPulse C9 in JetBrains tools (**WebStorm**, **IntelliJ IDEA**, or **JetBrains Air** with **Junie**):
1. Clone this repository and open the `draftpulse-c9` folder in WebStorm / IntelliJ IDEA / JetBrains Air.
2. Run `tests/draft-engine.test.mjs` using the built-in Node.js test runner configuration (`node --test tests/draft-engine.test.mjs`).
3. See [`AI_SHOWCASE.md`](./AI_SHOWCASE.md) for the workflow checklist and Bonus Prize documentation guide.

---

## Riot Games IP Notice

DraftPulse C9 was created under Riot Games' "Legal Jibber Jabber" policy and the Cloud9 x JetBrains Hackathon rules. All visual assets (tactical minimap, radar chart, badges, icons) are 100% original SVG graphics; no copyrighted Riot Games splash art or assets are included.
