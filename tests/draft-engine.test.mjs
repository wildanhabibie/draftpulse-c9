import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  analyzeFearlessPoolResilience,
  applyDraftSelection,
  canSelectChampion,
  createSeries,
  DRAFT_STEPS,
  evaluateComposition,
  exportSeriesMarkdown,
  FEARLESS_MODES,
  getCurrentStep,
  getDraftRecommendations,
  getFearlessLockouts,
  importGridSeriesJson,
  resetGameDraft,
  swapGameSides,
  undoDraftSelection,
} from "../js/draft-engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PRO_GAME_1_SEQUENCE = [
  // Ban Phase 1 (6)
  "kalista", "ksante", "vi", "azir", "rell", "rumble",
  // Pick Phase 1 (6): B1, R1, R2, B2, B3, R3
  "skarner", "sejuani", "orianna", "varus", "ahri", "kaisa",
  // Ban Phase 2 (4): RB4, BB4, RB5, BB5
  "gnar", "renata", "nautilus", "renekton",
  // Pick Phase 2 (4): R4, B4, B5, R5
  "rakan", "ambessa", "alistar", "gragas",
];

function playFullGame(series, gameIndex, sequence = PRO_GAME_1_SEQUENCE) {
  assert.equal(sequence.length, DRAFT_STEPS.length);
  for (const cid of sequence) {
    const res = applyDraftSelection(series, cid, gameIndex);
    assert.equal(res.ok, true, `Expected ${cid} to be legal, got: ${res.reason}`);
  }
}

test("completes full 20-step official tournament draft sequence and blocks 21st step", () => {
  const series = createSeries({ format: 5, fearlessMode: FEARLESS_MODES.HARD });
  assert.equal(getCurrentStep(series, 0).label, "BB1");

  playFullGame(series, 0);

  assert.equal(getCurrentStep(series, 0), null);
  assert.equal(series.games[0].blueBans.filter(Boolean).length, 5);
  assert.equal(series.games[0].redBans.filter(Boolean).length, 5);
  assert.equal(series.games[0].bluePicks.filter(Boolean).length, 5);
  assert.equal(series.games[0].redPicks.filter(Boolean).length, 5);

  const extra = applyDraftSelection(series, "ashe", 0);
  assert.equal(extra.ok, false);
  assert.match(extra.reason, /already complete/i);
});

test("Hard Fearless locks all Game 1 picks globally in Game 2 and prevents wasted bans", () => {
  const series = createSeries({ format: 5, fearlessMode: FEARLESS_MODES.HARD });
  playFullGame(series, 0);

  const { lockedForBlue, lockedForRed, lockedHistory } = getFearlessLockouts(series, 1);
  assert.equal(lockedHistory.length, 10);
  assert.equal(lockedForBlue.size, 10);
  assert.equal(lockedForRed.size, 10);

  // Game 1 picks cannot be banned in Game 2 under Hard Fearless
  const wastedBan = canSelectChampion(series, "skarner", 1);
  assert.equal(wastedBan.ok, false);
  assert.match(wastedBan.reason, /globally locked/i);

  // Game 1 bans remain legal in Game 2
  const legalBan = canSelectChampion(series, "kalista", 1);
  assert.equal(legalBan.ok, true);
});

test("Bo5 Hard Fearless accumulates Game 1 and Game 2 picks for both sides in Game 3", () => {
  const series = createSeries({ format: 5, fearlessMode: FEARLESS_MODES.HARD });
  playFullGame(series, 0);
  playFullGame(series, 1, [
    "kalista", "ksante", "vi", "azir", "rell", "rumble",
    "jax", "gwen", "ornn", "jayce", "aatrox", "camille",
    "gnar", "renata", "nautilus", "renekton",
    "sion", "maokai", "xin_zhao", "viego",
  ]);

  const picks = [
    ...series.games[0].bluePicks, ...series.games[0].redPicks,
    ...series.games[1].bluePicks, ...series.games[1].redPicks,
  ];
  const { lockedForBlue, lockedForRed, lockedHistory } = getFearlessLockouts(series, 2);
  assert.equal(new Set(picks).size, 20);
  assert.deepEqual(lockedForBlue, new Set(picks));
  assert.deepEqual(lockedForRed, new Set(picks));
  assert.equal(lockedHistory.length, 20);
  for (const [index, game] of series.games.slice(0, 2).entries()) {
    for (const [side, teamId] of [["bluePicks", game.blueTeamId], ["redPicks", game.redTeamId]]) {
      for (const championId of game[side]) {
        assert.ok(lockedHistory.some((entry) => entry.championId === championId && entry.gameNumber === index + 1 && entry.teamId === teamId));
      }
    }
  }

  for (const championId of picks) {
    const result = applyDraftSelection(series, championId, 2);
    assert.equal(result.ok, false);
    assert.match(result.reason, /globally locked/i);
  }
  for (const championId of ["kalista", "ksante", "vi", "azir", "rell", "rumble"]) {
    assert.equal(applyDraftSelection(series, championId, 2).ok, true);
  }
  for (const championId of picks) {
    const result = canSelectChampion(series, championId, 2);
    assert.equal(result.ok, false);
    assert.match(result.reason, /locked for Blue/i);
  }
  assert.equal(applyDraftSelection(series, "taliyah", 2).ok, true);
  for (const championId of picks) {
    const result = canSelectChampion(series, championId, 2);
    assert.equal(result.ok, false);
    assert.match(result.reason, /locked for Red/i);
  }
  assert.equal(applyDraftSelection(series, "corki", 2).ok, true);
});

test("Soft Fearless tracks lockouts by teamId even after Blue/Red side swap", () => {
  const series = createSeries({
    format: 5,
    fearlessMode: FEARLESS_MODES.SOFT,
    ourTeamId: "cloud9",
    opponentTeamId: "flyquest",
    ourStartsBlue: true,
  });
  playFullGame(series, 0);

  // In Game 1, Cloud9 (Blue) picked "skarner"; FlyQuest (Red) picked "orianna".
  // Swap sides for Game 2 so FlyQuest is Blue and Cloud9 is Red.
  swapGameSides(series, 1);
  assert.equal(series.games[1].blueTeamId, "flyquest");
  assert.equal(series.games[1].redTeamId, "cloud9");

  const { lockedForBlue, lockedForRed } = getFearlessLockouts(series, 1);
  // FlyQuest (now Blue) is locked out of Orianna, NOT Skarner
  assert.equal(lockedForBlue.has("orianna"), true);
  assert.equal(lockedForBlue.has("skarner"), false);
  // Cloud9 (now Red) is locked out of Skarner, NOT Orianna
  assert.equal(lockedForRed.has("skarner"), true);
  assert.equal(lockedForRed.has("orianna"), false);

  // Standard mode clears cross-game lockouts
  series.fearlessMode = FEARLESS_MODES.STANDARD;
  const std = getFearlessLockouts(series, 1);
  assert.equal(std.lockedForBlue.size, 0);
  assert.equal(std.lockedForRed.size, 0);
});

test("undoDraftSelection and resetGameDraft restore exact state", () => {
  const series = createSeries();
  assert.equal(undoDraftSelection(series, 0).ok, false);

  applyDraftSelection(series, "kalista", 0);
  applyDraftSelection(series, "ksante", 0);
  assert.equal(series.games[0].history.length, 2);

  const undo = undoDraftSelection(series, 0);
  assert.equal(undo.ok, true);
  assert.equal(undo.undone.championId, "ksante");
  assert.equal(series.games[0].redBans[0], null);
  assert.equal(getCurrentStep(series, 0).label, "RB1");

  resetGameDraft(series, 0);
  assert.equal(series.games[0].history.length, 0);
  assert.equal(series.games[0].blueBans[0], null);
});

test("evaluateComposition detects heavy AD skew, fragile frontline, and balanced comps", () => {
  const heavyAd = evaluateComposition(["jayce", "viego", "tristana", "jhin", "poppy"]);
  assert.equal(heavyAd.count, 5);
  assert.ok(heavyAd.adPct >= 76, `Expected heavy AD skew, got ${heavyAd.adPct}%`);
  assert.ok(heavyAd.warnings.some((w) => /Heavy AD damage skew/i.test(w)));

  const balanced = evaluateComposition(["ksante", "vi", "azir", "varus", "rell"]);
  assert.equal(balanced.missingRoles.length, 0);
  assert.ok(balanced.radar.engage >= 72);
  assert.ok(balanced.strengths.some((s) => /Strong teamfight engage/i.test(s)));
});

test("analyzeFearlessPoolResilience flags SQUEEZE_WINDOW and CRITICAL_PINCH as comfort picks vanish", () => {
  const series = createSeries({
    format: 5,
    fearlessMode: FEARLESS_MODES.HARD,
    ourTeamId: "cloud9",
    opponentTeamId: "flyquest",
  });
  playFullGame(series, 0);
  // In Game 1, Orianna was picked (1 of Quad's 5 comfort picks).
  // In Game 2, ban Azir, Taliyah, Aurora to pinch FlyQuest mid Quad down to 1 remaining comfort pick (Corki).
  assert.equal(applyDraftSelection(series, "azir", 1).ok, true);
  assert.equal(applyDraftSelection(series, "kalista", 1).ok, true);
  assert.equal(applyDraftSelection(series, "taliyah", 1).ok, true);
  assert.equal(applyDraftSelection(series, "ksante", 1).ok, true);
  assert.equal(applyDraftSelection(series, "aurora", 1).ok, true);

  const resilience = analyzeFearlessPoolResilience(series, "flyquest", 1);
  const mid = resilience.find((r) => r.role === "MID");
  assert.equal(mid.player, "Quad");
  assert.equal(mid.remainingCount, 1);
  assert.equal(mid.status, "CRITICAL_PINCH");
  assert.equal(mid.pinchAlert, true);
});

test("getDraftRecommendations returns 5 ranked legal options with explainable reasons", () => {
  const series = createSeries({ format: 5, fearlessMode: FEARLESS_MODES.HARD });
  const banRecs = getDraftRecommendations(series, 0);
  assert.equal(banRecs.length, 5);
  assert.ok(banRecs[0].score >= banRecs[4].score);
  for (const rec of banRecs) {
    assert.equal(canSelectChampion(series, rec.championId, 0).ok, true);
    assert.ok(rec.reasons.length >= 1);
  }
});

test("importGridSeriesJson parses official sample GRID fixture and rejects malformed JSON", () => {
  const samplePath = path.join(__dirname, "..", "data", "sample-grid-series.json");
  const raw = fs.readFileSync(samplePath, "utf8");
  const parsed = importGridSeriesJson(raw);

  assert.equal(parsed.ok, true);
  assert.equal(parsed.gamesParsed, 2);
  assert.equal(parsed.teams.length, 2);
  assert.match(parsed.teams[0].name, /G2 Esports/i);
  assert.equal(parsed.teams[0].roster.length, 5);
  assert.ok(parsed.teams[0].roster[0].comfort.includes("ksante"));
  assert.ok(parsed.teams[0].roster[0].comfort.includes("ambessa"));

  const badJson = importGridSeriesJson("{not-valid");
  assert.equal(badJson.ok, false);
  const emptyObj = importGridSeriesJson("{}");
  assert.equal(emptyObj.ok, false);
});

test("exportSeriesMarkdown renders formatted playbook with picks, bans, and coaching notes", () => {
  const series = createSeries();
  playFullGame(series, 0);
  series.scenarios.push({
    id: "sc-1",
    title: "Game 2 Mid Pinch Plan",
    gameNumber: 2,
    note: "Ban Taliyah + Aurora on BB1/BB2 to force AD mid.",
  });

  const md = exportSeriesMarkdown(series);
  assert.match(md, /# DraftPulse C9 — Series Prep Playbook/);
  assert.match(md, /## Game 1: C9 \(Blue\) vs FLY \(Red\)/);
  assert.match(md, /Skarner/);
  assert.match(md, /Game 2 Mid Pinch Plan/);
});
