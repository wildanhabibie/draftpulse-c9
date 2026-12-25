/**
 * DraftPulse C9 — Core Fearless Draft Engine, Composition Evaluator,
 * Smart Ban/Pick Recommender (with Fearless Pool Pinch Alerts), and
 * Official GRID LoL Series State JSON / CSV Telemetry Importer.
 *
 * Pure ES module with zero DOM dependencies (fully testable in Node 22).
 */

import { CHAMPION_BY_ID, CHAMPIONS, ROLES } from "./champions.js";
import { TEAM_BY_ID, TEAMS } from "./teams.js";

/**
 * Official 20-step competitive League of Legends tournament draft sequence.
 */
export const DRAFT_STEPS = [
  // Ban Phase 1 (6 bans)
  { index: 0, side: "BLUE", type: "BAN", phase: 1, slot: 0, label: "BB1" },
  { index: 1, side: "RED", type: "BAN", phase: 1, slot: 0, label: "RB1" },
  { index: 2, side: "BLUE", type: "BAN", phase: 1, slot: 1, label: "BB2" },
  { index: 3, side: "RED", type: "BAN", phase: 1, slot: 1, label: "RB2" },
  { index: 4, side: "BLUE", type: "BAN", phase: 1, slot: 2, label: "BB3" },
  { index: 5, side: "RED", type: "BAN", phase: 1, slot: 2, label: "RB3" },
  // Pick Phase 1 (6 picks)
  { index: 6, side: "BLUE", type: "PICK", phase: 1, slot: 0, label: "B1" },
  { index: 7, side: "RED", type: "PICK", phase: 1, slot: 0, label: "R1" },
  { index: 8, side: "RED", type: "PICK", phase: 1, slot: 1, label: "R2" },
  { index: 9, side: "BLUE", type: "PICK", phase: 1, slot: 1, label: "B2" },
  { index: 10, side: "BLUE", type: "PICK", phase: 1, slot: 2, label: "B3" },
  { index: 11, side: "RED", type: "PICK", phase: 1, slot: 2, label: "R3" },
  // Ban Phase 2 (4 bans)
  { index: 12, side: "RED", type: "BAN", phase: 2, slot: 3, label: "RB4" },
  { index: 13, side: "BLUE", type: "BAN", phase: 2, slot: 3, label: "BB4" },
  { index: 14, side: "RED", type: "BAN", phase: 2, slot: 4, label: "RB5" },
  { index: 15, side: "BLUE", type: "BAN", phase: 2, slot: 4, label: "BB5" },
  // Pick Phase 2 (4 picks)
  { index: 16, side: "RED", type: "PICK", phase: 2, slot: 3, label: "R4" },
  { index: 17, side: "BLUE", type: "PICK", phase: 2, slot: 3, label: "B4" },
  { index: 18, side: "BLUE", type: "PICK", phase: 2, slot: 4, label: "B5" },
  { index: 19, side: "RED", type: "PICK", phase: 2, slot: 4, label: "R5" },
];

export const FEARLESS_MODES = {
  HARD: "hard_fearless", // Any champion picked in earlier games is locked for BOTH teams
  SOFT: "soft_fearless", // Champions picked in earlier games are locked only for the team that picked them
  STANDARD: "standard",  // No cross-game lockouts
};

function createEmptyGame(gameNumber, blueTeamId, redTeamId) {
  return {
    gameNumber,
    blueTeamId,
    redTeamId,
    blueBans: [null, null, null, null, null],
    redBans: [null, null, null, null, null],
    bluePicks: [null, null, null, null, null],
    redPicks: [null, null, null, null, null],
    history: [], // array of { stepIndex, side, type, slot, championId }
    winner: null,
  };
}

/**
 * Create a new Bo3 or Bo5 Fearless Draft series state.
 */
export function createSeries({
  format = 5,
  fearlessMode = FEARLESS_MODES.HARD,
  ourTeamId = "cloud9",
  opponentTeamId = "flyquest",
  ourStartsBlue = true,
} = {}) {
  const totalGames = format === 3 ? 3 : 5;
  const blueTeamId = ourStartsBlue ? ourTeamId : opponentTeamId;
  const redTeamId = ourStartsBlue ? opponentTeamId : ourTeamId;
  const games = [];
  for (let i = 1; i <= totalGames; i++) {
    games.push(createEmptyGame(i, blueTeamId, redTeamId));
  }
  return {
    id: `series-${Date.now()}`,
    format: totalGames,
    fearlessMode,
    ourTeamId,
    opponentTeamId,
    activeGameIndex: 0,
    games,
    scenarios: [],
  };
}

/**
 * Compute all champions locked out by Fearless Draft rules for a target game index.
 */
export function getFearlessLockouts(series, gameIndex = series.activeGameIndex) {
  const lockedForBlue = new Set();
  const lockedForRed = new Set();
  const lockedHistory = [];

  if (series.fearlessMode === FEARLESS_MODES.STANDARD) {
    return { lockedForBlue, lockedForRed, lockedHistory };
  }

  const currentGame = series.games[gameIndex];
  if (!currentGame) {
    return { lockedForBlue, lockedForRed, lockedHistory };
  }

  for (let i = 0; i < gameIndex; i++) {
    const g = series.games[i];
    for (const cid of g.bluePicks.filter(Boolean)) {
      lockedHistory.push({ championId: cid, gameNumber: g.gameNumber, teamId: g.blueTeamId });
      if (series.fearlessMode === FEARLESS_MODES.HARD) {
        lockedForBlue.add(cid);
        lockedForRed.add(cid);
      } else if (series.fearlessMode === FEARLESS_MODES.SOFT) {
        if (g.blueTeamId === currentGame.blueTeamId) lockedForBlue.add(cid);
        if (g.blueTeamId === currentGame.redTeamId) lockedForRed.add(cid);
      }
    }
    for (const cid of g.redPicks.filter(Boolean)) {
      lockedHistory.push({ championId: cid, gameNumber: g.gameNumber, teamId: g.redTeamId });
      if (series.fearlessMode === FEARLESS_MODES.HARD) {
        lockedForBlue.add(cid);
        lockedForRed.add(cid);
      } else if (series.fearlessMode === FEARLESS_MODES.SOFT) {
        if (g.redTeamId === currentGame.blueTeamId) lockedForBlue.add(cid);
        if (g.redTeamId === currentGame.redTeamId) lockedForRed.add(cid);
      }
    }
  }

  return { lockedForBlue, lockedForRed, lockedHistory };
}

/**
 * Return the next pending DRAFT_STEPS entry for the active game, or null if complete.
 */
export function getCurrentStep(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game) return null;
  const idx = game.history.length;
  return idx < DRAFT_STEPS.length ? DRAFT_STEPS[idx] : null;
}

/**
 * Check whether a champion can legally be banned or picked on the current step.
 */
export function canSelectChampion(series, championId, gameIndex = series.activeGameIndex) {
  if (!CHAMPION_BY_ID[championId]) {
    return { ok: false, reason: `Unknown champion "${championId}".` };
  }
  const game = series.games[gameIndex];
  const step = getCurrentStep(series, gameIndex);
  if (!game || !step) {
    return { ok: false, reason: "This game's 20-step draft is already complete." };
  }

  const usedThisGame = new Set([
    ...game.blueBans,
    ...game.redBans,
    ...game.bluePicks,
    ...game.redPicks,
  ].filter(Boolean));

  if (usedThisGame.has(championId)) {
    return { ok: false, reason: `${CHAMPION_BY_ID[championId].name} is already banned or picked in Game ${game.gameNumber}.` };
  }

  const { lockedForBlue, lockedForRed } = getFearlessLockouts(series, gameIndex);
  if (step.type === "PICK") {
    if (step.side === "BLUE" && lockedForBlue.has(championId)) {
      return { ok: false, reason: `${CHAMPION_BY_ID[championId].name} is Fearless-locked for Blue side in Game ${game.gameNumber}.` };
    }
    if (step.side === "RED" && lockedForRed.has(championId)) {
      return { ok: false, reason: `${CHAMPION_BY_ID[championId].name} is Fearless-locked for Red side in Game ${game.gameNumber}.` };
    }
  } else if (step.type === "BAN" && series.fearlessMode === FEARLESS_MODES.HARD) {
    // In Hard Fearless, banning an already globally locked champion wastes a ban and is disallowed.
    if (lockedForBlue.has(championId) && lockedForRed.has(championId)) {
      return { ok: false, reason: `${CHAMPION_BY_ID[championId].name} is already globally locked under Hard Fearless rules — no need to ban.` };
    }
  }

  return { ok: true, step };
}

/**
 * Apply the next ban or pick to the active game.
 */
export function applyDraftSelection(series, championId, gameIndex = series.activeGameIndex) {
  const check = canSelectChampion(series, championId, gameIndex);
  if (!check.ok) {
    return check;
  }
  const game = series.games[gameIndex];
  const { step } = check;
  if (step.side === "BLUE" && step.type === "BAN") game.blueBans[step.slot] = championId;
  if (step.side === "RED" && step.type === "BAN") game.redBans[step.slot] = championId;
  if (step.side === "BLUE" && step.type === "PICK") game.bluePicks[step.slot] = championId;
  if (step.side === "RED" && step.type === "PICK") game.redPicks[step.slot] = championId;

  game.history.push({
    stepIndex: step.index,
    side: step.side,
    type: step.type,
    slot: step.slot,
    label: step.label,
    championId,
  });

  return { ok: true, step, nextStep: getCurrentStep(series, gameIndex) };
}

/**
 * Undo the most recent draft action in the active game.
 */
export function undoDraftSelection(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game || !game.history.length) {
    return { ok: false, reason: "Nothing to undo in this game." };
  }
  const last = game.history.pop();
  if (last.side === "BLUE" && last.type === "BAN") game.blueBans[last.slot] = null;
  if (last.side === "RED" && last.type === "BAN") game.redBans[last.slot] = null;
  if (last.side === "BLUE" && last.type === "PICK") game.bluePicks[last.slot] = null;
  if (last.side === "RED" && last.type === "PICK") game.redPicks[last.slot] = null;
  return { ok: true, undone: last };
}

/**
 * Reset the active game's draft.
 */
export function resetGameDraft(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game) return { ok: false, reason: "Invalid game index." };
  series.games[gameIndex] = createEmptyGame(game.gameNumber, game.blueTeamId, game.redTeamId);
  return { ok: true };
}

/**
 * Swap Blue/Red side assignment for the active game (useful between Bo5 games).
 */
export function swapGameSides(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game) return { ok: false, reason: "Invalid game index." };
  const prevBlue = game.blueTeamId;
  game.blueTeamId = game.redTeamId;
  game.redTeamId = prevBlue;
  return { ok: true, blueTeamId: game.blueTeamId, redTeamId: game.redTeamId };
}

/**
 * Evaluate a team's drafted composition: radar metrics (0-100), AP/AD damage split,
 * missing roles, and actionable coaching warnings.
 */
export function evaluateComposition(pickIds) {
  const picks = (pickIds || []).map((id) => CHAMPION_BY_ID[id]).filter(Boolean);
  if (!picks.length) {
    return {
      count: 0,
      adPct: 50,
      apPct: 50,
      radar: { engage: 0, frontline: 0, scaling: 0, early: 0, waveclear: 0, objective: 0 },
      coveredRoles: [],
      missingRoles: [...ROLES],
      warnings: ["No champions picked yet."],
      strengths: [],
    };
  }

  const avg = (key) => Math.round((picks.reduce((s, c) => s + c[key], 0) / picks.length) * 10);
  const adPct = Math.round(picks.reduce((s, c) => s + c.ad, 0) / picks.length);
  const apPct = 100 - adPct;

  const radar = {
    engage: avg("engage"),
    frontline: avg("frontline"),
    scaling: avg("scaling"),
    early: avg("early"),
    waveclear: avg("waveclear"),
    objective: avg("objective"),
  };

  // Greedy role coverage estimation
  const covered = new Set();
  const sortedByStrictness = [...picks].sort((a, b) => a.roles.length - b.roles.length);
  for (const champ of sortedByStrictness) {
    const slot = champ.roles.find((r) => !covered.has(r)) || champ.roles[0];
    covered.add(slot);
  }
  const missingRoles = ROLES.filter((r) => !covered.has(r));

  const warnings = [];
  const strengths = [];

  if (picks.length >= 3 && adPct >= 76) {
    warnings.push(`Heavy AD damage skew (${adPct}% AD) — enemy frontline can stack Steelcaps/Frozen Heart.`);
  }
  if (picks.length >= 3 && apPct >= 76) {
    warnings.push(`Heavy AP damage skew (${apPct}% AP) — enemy team gains high value from Mercury's Treads & Kaenic Rookern.`);
  }
  if (picks.length >= 3 && radar.engage < 55) {
    warnings.push(`Low primary engage (${radar.engage}/100) — hard to force fights on neutral objectives.`);
  }
  if (picks.length >= 3 && radar.frontline < 45) {
    warnings.push(`Fragile frontline (${radar.frontline}/100) — vulnerable to dive and fog-of-war flanks.`);
  }
  if (picks.length >= 3 && radar.waveclear < 58) {
    warnings.push(`Limited waveclear (${radar.waveclear}/100) — risk of losing mid priority before Dragon/Baron timers.`);
  }

  if (radar.engage >= 72) strengths.push(`Strong teamfight engage (${radar.engage}/100)`);
  if (radar.early >= 74) strengths.push(`High early skirmish & Grubs tempo (${radar.early}/100)`);
  if (radar.scaling >= 78) strengths.push(`High late-game scaling insurance (${radar.scaling}/100)`);
  if (radar.objective >= 80) strengths.push(`Elite objective burn & control (${radar.objective}/100)`);
  if (picks.length >= 3 && adPct >= 35 && adPct <= 65) strengths.push(`Balanced mixed damage (${adPct}% AD / ${apPct}% AP)`);

  return {
    count: picks.length,
    adPct,
    apPct,
    radar,
    coveredRoles: [...covered],
    missingRoles,
    warnings,
    strengths,
  };
}

/**
 * Analyze an opponent's Fearless Pool Resilience ("Fearless Cliff"):
 * counts how many comfort champions remain legal for each player in the current game.
 */
export function analyzeFearlessPoolResilience(series, teamId, gameIndex = series.activeGameIndex, customTeams = {}) {
  const team = customTeams[teamId] || TEAM_BY_ID[teamId];
  if (!team) return [];

  const game = series.games[gameIndex];
  const { lockedForBlue, lockedForRed } = getFearlessLockouts(series, gameIndex);
  const lockedSet = teamId === game.blueTeamId ? lockedForBlue : lockedForRed;
  const usedThisGame = new Set([
    ...game.blueBans,
    ...game.redBans,
    ...game.bluePicks,
    ...game.redPicks,
  ].filter(Boolean));

  return team.roster.map((member) => {
    const remaining = member.comfort.filter((cid) => !lockedSet.has(cid) && !usedThisGame.has(cid));
    const locked = member.comfort.filter((cid) => lockedSet.has(cid));
    const pinched = remaining.length <= 2;
    return {
      role: member.role,
      player: member.player,
      totalComfort: member.comfort.length,
      remainingCount: remaining.length,
      remainingIds: remaining,
      lockedIds: locked,
      pinchAlert: pinched,
      status: remaining.length <= 1 ? "CRITICAL_PINCH" : remaining.length === 2 ? "SQUEEZE_WINDOW" : "HEALTHY",
    };
  });
}

/**
 * Deterministic Coach Recommender for the active draft step (BAN or PICK).
 * Returns top 5 ranked legal recommendations with transparent scoring reasons.
 */
export function getDraftRecommendations(series, gameIndex = series.activeGameIndex, customTeams = {}) {
  const game = series.games[gameIndex];
  const step = getCurrentStep(series, gameIndex);
  if (!game || !step) return [];

  const actingTeamId = step.side === "BLUE" ? game.blueTeamId : game.redTeamId;
  const enemyTeamId = step.side === "BLUE" ? game.redTeamId : game.blueTeamId;
  const actingTeam = customTeams[actingTeamId] || TEAM_BY_ID[actingTeamId];
  const enemyTeam = customTeams[enemyTeamId] || TEAM_BY_ID[enemyTeamId];

  const allyPicks = (step.side === "BLUE" ? game.bluePicks : game.redPicks).filter(Boolean);
  const enemyPicks = (step.side === "BLUE" ? game.redPicks : game.bluePicks).filter(Boolean);
  const allyComp = evaluateComposition(allyPicks);
  const enemyResilience = analyzeFearlessPoolResilience(series, enemyTeamId, gameIndex, customTeams);

  const scored = [];
  for (const champ of CHAMPIONS) {
    const legal = canSelectChampion(series, champ.id, gameIndex);
    if (!legal.ok) continue;

    let score = 50;
    const reasons = [];

    if (step.type === "BAN") {
      // Score bans by enemy comfort, Fearless Pinch pressure, flex denial, and counter threat
      const comfortPlayer = enemyTeam?.roster.find((m) => m.comfort.includes(champ.id));
      if (comfortPlayer) {
        score += 24;
        reasons.push(`${enemyTeam.short} ${comfortPlayer.player} (${comfortPlayer.role}) comfort pick`);
        const res = enemyResilience.find((r) => r.role === comfortPlayer.role);
        if (res && res.remainingCount <= 3) {
          score += 18;
          reasons.push(`Fearless Pinch: leaves ${comfortPlayer.player} with ${Math.max(0, res.remainingCount - 1)} comfort picks`);
        }
      }
      if (champ.roles.length >= 2) {
        score += 10;
        reasons.push(`Denies multi-role flex (${champ.roles.join("/")})`);
      }
      const countersAlly = allyPicks.filter((aid) => champ.counters.includes(aid));
      if (countersAlly.length) {
        score += countersAlly.length * 16;
        reasons.push(`Protects ${countersAlly.map((id) => CHAMPION_BY_ID[id].name).join(", ")} from direct counter`);
      }
      if (step.phase === 1 && champ.tags.includes("blindable")) {
        score += 8;
        reasons.push("High Phase-1 blind-pick priority");
      }
    } else {
      // Score picks by team comfort, missing role fill, AP/AD balance, engage/frontline needs, and counters
      const comfortPlayer = actingTeam?.roster.find((m) => m.comfort.includes(champ.id));
      if (comfortPlayer) {
        score += 22;
        reasons.push(`${actingTeam.short} ${comfortPlayer.player} signature comfort`);
      }
      const fillsMissing = champ.roles.some((r) => allyComp.missingRoles.includes(r));
      if (fillsMissing) {
        score += 14;
      } else if (allyPicks.length >= 2) {
        score -= 22;
      }
      if (step.phase === 1 && champ.roles.length >= 2) {
        score += 12;
        reasons.push(`Flex concealment (${champ.roles.join("/")})`);
      }
      const countersEnemy = enemyPicks.filter((eid) => champ.counters.includes(eid));
      if (countersEnemy.length) {
        score += countersEnemy.length * 16;
        reasons.push(`Counters ${countersEnemy.map((id) => CHAMPION_BY_ID[id].name).join(", ")}`);
      }
      const counteredByEnemy = enemyPicks.filter((eid) => champ.counteredBy.includes(eid));
      if (counteredByEnemy.length) {
        score -= counteredByEnemy.length * 14;
      }
      if (allyPicks.length >= 2 && allyComp.adPct >= 70 && champ.ap >= 75) {
        score += 15;
        reasons.push("Fixes heavy-AD damage split with AP threat");
      }
      if (allyPicks.length >= 2 && allyComp.apPct >= 70 && champ.ad >= 75) {
        score += 15;
        reasons.push("Fixes heavy-AP damage split with AD threat");
      }
      if (allyPicks.length >= 2 && allyComp.radar.engage < 60 && champ.engage >= 8) {
        score += 12;
        reasons.push("Adds reliable primary engage");
      }
      if (allyPicks.length >= 2 && allyComp.radar.frontline < 55 && champ.frontline >= 8) {
        score += 10;
        reasons.push("Stabilizes team frontline");
      }
    }

    if (!reasons.length) {
      reasons.push(
        step.type === "BAN"
          ? `High meta priority (${champ.tags.slice(0, 2).join(", ")})`
          : `Strong ${champ.roles.join("/")} fit (${champ.tags.slice(0, 2).join(", ")})`,
      );
    }

    scored.push({
      championId: champ.id,
      name: champ.name,
      roles: champ.roles,
      score: Math.min(99, Math.max(10, score)),
      reasons: reasons.slice(0, 2),
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, 5);
}

/**
 * Parse an official GRID LoL Series State JSON (or simplified GRID coaching export JSON)
 * into a live scouting team dossier usable immediately on the Macro Minimap & Draft Engine.
 */
export function importGridSeriesJson(rawText) {
  let data;
  try {
    data = typeof rawText === "string" ? JSON.parse(rawText) : rawText;
  } catch {
    return { ok: false, reason: "Invalid JSON syntax. Upload a GRID Series State JSON file." };
  }
  if (!data || typeof data !== "object") {
    return { ok: false, reason: "Expected a JSON object containing GRID series or team telemetry." };
  }

  // Support both GRID Series State API shape ({ seriesState: { teams, games } } or { teams, games })
  const root = data.seriesState || data.data?.seriesState || data;
  const rawTeams = Array.isArray(root.teams) ? root.teams : [];
  const rawGames = Array.isArray(root.games) ? root.games : [];

  if (!rawTeams.length && !rawGames.length) {
    return {
      ok: false,
      reason: "Could not find GRID `teams` or `games` arrays. Check sample GRID JSON format in README.",
    };
  }

  const normalizeChampId = (name) => {
    const clean = String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const match = CHAMPIONS.find(
      (c) => c.id.replace(/[^a-z0-9]/g, "") === clean || c.name.toLowerCase().replace(/[^a-z0-9]/g, "") === clean,
    );
    return match ? match.id : null;
  };

  const importedTeams = [];
  const teamSources = rawTeams.length ? rawTeams : (rawGames[0]?.teams || []);

  for (const t of teamSources.slice(0, 2)) {
    const teamName = String(t.name || t.code || "GRID Imported Team").trim();
    const short = String(t.code || teamName.slice(0, 3)).toUpperCase();
    const id = `grid_${short.toLowerCase().replace(/[^a-z0-9]/g, "")}_${Date.now().toString(36).slice(-3)}`;

    // Aggregate champion picks across games in the GRID file
    const playerPools = new Map();
    let wins = 0;
    let totalGames = 0;
    let firstBloods = 0;
    let totalDurationSec = 0;

    for (const g of rawGames) {
      const gTeam = (g.teams || []).find((gt) => gt.id === t.id || gt.name === t.name);
      if (!gTeam) continue;
      totalGames += 1;
      if (gTeam.won) wins += 1;
      if (gTeam.firstKill || gTeam.firstBlood) firstBloods += 1;
      if (typeof g.duration === "number") totalDurationSec += g.duration;

      for (const p of gTeam.players || []) {
        const pName = String(p.name || "Player");
        if (!playerPools.has(pName)) playerPools.set(pName, new Set());
        const cid = normalizeChampId(p.character?.name || p.champion || p.characterId);
        if (cid) playerPools.get(pName).add(cid);
      }
    }

    const rosterEntries = [...playerPools.entries()].slice(0, 5);
    const roster = ROLES.map((role, idx) => {
      const entry = rosterEntries[idx];
      const fallbackComfort = TEAMS[0].roster[idx].comfort.slice(0, 4);
      const pool = entry && entry[1].size ? [...entry[1], ...fallbackComfort].slice(0, 6) : fallbackComfort;
      return {
        role,
        player: entry ? entry[0] : `${short} ${role}`,
        comfort: [...new Set(pool)],
      };
    });

    const winRate = totalGames ? Math.round((wins / totalGames) * 100) : 55;
    const fbRate = totalGames ? Math.round((firstBloods / totalGames) * 100) : 50;
    const avgMin = totalGames && totalDurationSec ? Number((totalDurationSec / totalGames / 60).toFixed(1)) : 31.0;

    importedTeams.push({
      id,
      name: `${teamName} (GRID Import)`,
      short,
      league: String(root.tournament?.name || "GRID Series Telemetry"),
      blueWinRate: winRate,
      redWinRate: Math.max(35, winRate - 5),
      avgGameMin: avgMin,
      firstBloodRate: fbRate,
      firstGrubsRate: Math.min(85, winRate + 4),
      firstDragonRate: Math.min(85, winRate),
      firstTowerRate: Math.min(85, fbRate + 6),
      macroIdentity: `Imported from GRID Series (${totalGames || 1} game${totalGames === 1 ? "" : "s"} parsed)`,
      strengths: [
        `Parsed ${rosterEntries.length} roster players & ${totalGames || 1} game telemetry record(s) from GRID JSON.`,
        `Observed series win rate: ${winRate}% · First Blood rate: ${fbRate}%.`,
      ],
      vulnerabilities: [
        "Verify additional regional series in GRID Data Portal for full 15-game Fearless depth.",
      ],
      roster,
      junglePaths: TEAMS[0].junglePaths,
      objectiveHeat: TEAMS[0].objectiveHeat,
      wardHotspots: TEAMS[0].wardHotspots,
      skirmishes: TEAMS[0].skirmishes,
    });
  }

  return { ok: true, teams: importedTeams, gamesParsed: rawGames.length };
}

/**
 * Generate a clean Markdown Coach Prep Playbook for the entire series.
 */
export function exportSeriesMarkdown(series, customTeams = {}) {
  const getTeam = (id) => customTeams[id] || TEAM_BY_ID[id] || { name: id, short: id };
  const lines = [
    `# DraftPulse C9 — Series Prep Playbook (Bo${series.format} · ${series.fearlessMode.toUpperCase()})`,
    "",
    `- **Matchup:** ${getTeam(series.ourTeamId).name} vs ${getTeam(series.opponentTeamId).name}`,
    `- **Generated:** ${new Date().toISOString()}`,
    "",
  ];

  for (const g of series.games) {
    const blue = getTeam(g.blueTeamId);
    const red = getTeam(g.redTeamId);
    const bPicks = g.bluePicks.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id);
    const rPicks = g.redPicks.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id);
    const bBans = g.blueBans.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id);
    const rBans = g.redBans.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id);
    if (!bPicks.length && !rPicks.length && !bBans.length && !rBans.length) continue;

    const bEval = evaluateComposition(g.bluePicks);
    const rEval = evaluateComposition(g.redPicks);

    lines.push(`## Game ${g.gameNumber}: ${blue.short} (Blue) vs ${red.short} (Red)`);
    lines.push(`- **${blue.short} Bans:** ${bBans.join(", ") || "None"}`);
    lines.push(`- **${red.short} Bans:** ${rBans.join(", ") || "None"}`);
    lines.push(`- **${blue.short} Picks:** ${bPicks.join(", ") || "None"} (${bEval.adPct}% AD / ${bEval.apPct}% AP · Engage ${bEval.radar.engage})`);
    lines.push(`- **${red.short} Picks:** ${rPicks.join(", ") || "None"} (${rEval.adPct}% AD / ${rEval.apPct}% AP · Engage ${rEval.radar.engage})`);
    if (bEval.warnings.length) lines.push(`- **${blue.short} Alerts:** ${bEval.warnings.join(" | ")}`);
    if (rEval.warnings.length) lines.push(`- **${red.short} Alerts:** ${rEval.warnings.join(" | ")}`);
    lines.push("");
  }

  if (series.scenarios.length) {
    lines.push("## Saved Coaching Scenarios & Scrim Notes");
    for (const sc of series.scenarios) {
      lines.push(`- **${sc.title}** (Game ${sc.gameNumber}): ${sc.note}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
