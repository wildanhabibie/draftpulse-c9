# AI & JetBrains Workflow Story — DraftPulse C9

> Companion document for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** (including the optional **\$1,000 Best AI-Powered Workflow Story** bonus prize).

## Overview

DraftPulse C9 was architected with clean separation between its pure ES domain engine ([`js/draft-engine.js`](./js/draft-engine.js)), structured scouting data ([`js/champions.js`](./js/champions.js), [`js/teams.js`](./js/teams.js)), automated Node 22 verification suite ([`tests/draft-engine.test.mjs`](./tests/draft-engine.test.mjs)), and zero-dependency esports HUD ([`index.html`](./index.html), [`styles.css`](./styles.css), [`js/app.js`](./js/app.js)).

---

## Pre-Submission JetBrains Verification Checklist (For Author)

Before final submission on Devpost (**January 12, 2027 @ 11:00 AM PT**), complete and document your genuine JetBrains workflow directly in this file:

1. **Open & Configure in JetBrains IDE / JetBrains Air**
   - [ ] Clone `wildanhabibie/draftpulse-c9` locally and open it in **WebStorm**, **IntelliJ IDEA**, or **JetBrains Air** using your JetBrains All Products Pack / AI Ultimate license.
   - [ ] Run `tests/draft-engine.test.mjs` via the JetBrains Node.js Test Runner and verify all unit tests pass inside the IDE.
2. **Iterate with JetBrains AI / Junie**
   - [ ] Use **Junie** (or JetBrains AI Assistant) to review/extend at least one coaching feature (for example: adding custom team roster editing, expanding LCK/LTA/LEC champion pools, or adding a GRID CSV/JSON summary card) and run automated tests after each change.
   - [ ] Commit your genuine `.idea/` (and `.junie/` or `.air/` if generated) workspace files and update the **Real Workflow Log** section below with concrete prompts, diffs, and screenshots from your JetBrains session.

---

## Real Workflow Log (Author Notes)

- **Session:** December 25, 2026. The author asked Junie to review the draft engine and its tests, add a Bo5 Game 1–3 cumulative Hard Fearless test, add a topbar copy button, run the Node test suite, and update this log.
- **Draft rules:** Junie reviewed `js/draft-engine.js` and extended `tests/draft-engine.test.mjs` with coverage for Game 1 and Game 2 picks accumulating as global lockouts in Game 3.
- **UI iteration:** Junie added **Copy Draft Summary** to `index.html` and wired it in `js/app.js` to copy the active game's teams, bans, and picks, with clipboard success and failure feedback.
- **Verification:** `node --test tests/draft-engine.test.mjs` passed all 10 tests; `node --check js/app.js` and `git diff --check` also passed. The copy interaction was not verified in a browser during this session.
- **Air Context limitation:** A `jbcontext search` was attempted, but the CLI required acceptance of its EAP agreement, so Junie inspected the project files directly instead. No JetBrains IDE test-runner execution, screenshots, or GRID/minimap iteration were recorded in this session.
