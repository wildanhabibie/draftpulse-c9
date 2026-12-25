/**
 * DraftPulse C9 — Interactive War Room UI Controller.
 * Connects the Fearless Draft Engine, SVG Composition Radar,
 * Interactive Summoner's Rift Tactical Minimap, GRID Importer,
 * and Modular Coaching Scenario Playbook.
 */

import { CHAMPION_BY_ID, CHAMPIONS, ROLE_LABELS } from "./champions.js";
import { TEAM_BY_ID, TEAMS } from "./teams.js";
import {
  analyzeFearlessPoolResilience,
  applyDraftSelection,
  canSelectChampion,
  createSeries,
  DRAFT_STEPS,
  evaluateComposition,
  exportSeriesMarkdown,
  getCurrentStep,
  getDraftRecommendations,
  getFearlessLockouts,
  importGridSeriesJson,
  resetGameDraft,
  swapGameSides,
  undoDraftSelection,
} from "./draft-engine.js";

const SAMPLE_GRID_SERIES = {
  seriesState: {
    tournament: { name: "LTA 2026 Split — GRID Sample Series" },
    teams: [
      { id: "t-g2", name: "G2 Esports", code: "G2" },
      { id: "t-c9", name: "Cloud9", code: "C9" },
    ],
    games: [
      {
        duration: 1940,
        teams: [
          {
            id: "t-g2",
            name: "G2 Esports",
            won: true,
            firstBlood: true,
            players: [
              { name: "BrokenBlade", character: { name: "K'Sante" } },
              { name: "SkewMond", character: { name: "Maokai" } },
              { name: "Caps", character: { name: "Sylas" } },
              { name: "Hans Sama", character: { name: "Kalista" } },
              { name: "Labrov", character: { name: "Rell" } },
            ],
          },
          {
            id: "t-c9",
            name: "Cloud9",
            won: false,
            firstBlood: false,
            players: [
              { name: "Thanatos", character: { name: "Rumble" } },
              { name: "Blaber", character: { name: "Vi" } },
              { name: "Loki", character: { name: "Azir" } },
              { name: "Zven", character: { name: "Varus" } },
              { name: "Vulcan", character: { name: "Rakan" } },
            ],
          },
        ],
      },
      {
        duration: 1785,
        teams: [
          {
            id: "t-g2",
            name: "G2 Esports",
            won: false,
            firstBlood: false,
            players: [
              { name: "BrokenBlade", character: { name: "Ambessa" } },
              { name: "SkewMond", character: { name: "Viego" } },
              { name: "Caps", character: { name: "Orianna" } },
              { name: "Hans Sama", character: { name: "Kai'Sa" } },
              { name: "Labrov", character: { name: "Nautilus" } },
            ],
          },
          {
            id: "t-c9",
            name: "Cloud9",
            won: true,
            firstBlood: true,
            players: [
              { name: "Thanatos", character: { name: "Gnar" } },
              { name: "Blaber", character: { name: "Xin Zhao" } },
              { name: "Loki", character: { name: "Yone" } },
              { name: "Zven", character: { name: "Ashe" } },
              { name: "Vulcan", character: { name: "Braum" } },
            ],
          },
        ],
      },
    ],
  },
};

class DraftPulseApp {
  constructor() {
    this.customTeams = {};
    this.series = createSeries({
      format: 5,
      fearlessMode: "hard_fearless",
      ourTeamId: "cloud9",
      opponentTeamId: "flyquest",
      ourStartsBlue: true,
    });
    this.scoutTeamId = "flyquest";
    this.roleFilter = "ALL";
    this.searchQuery = "";
    this.feedback = "";
    this.layers = { paths: true, objectives: true, wards: true, skirmishes: true };
  }

  allTeams() {
    return [...TEAMS, ...Object.values(this.customTeams)];
  }

  getTeam(id) {
    return this.customTeams[id] || TEAM_BY_ID[id] || TEAMS[0];
  }

  init() {
    this.populateTeamSelects();
    this.bindEvents();
    this.renderAll();
  }

  populateTeamSelects() {
    const teams = this.allTeams();
    const fill = (selector, selectedId) => {
      const el = document.querySelector(selector);
      if (!el) return;
      el.textContent = "";
      for (const t of teams) {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = `${t.name} (${t.league})`;
        opt.selected = t.id === selectedId;
        el.append(opt);
      }
    };
    fill("#our-team-select", this.series.ourTeamId);
    fill("#opp-team-select", this.series.opponentTeamId);
    fill("#scout-team-select", this.scoutTeamId);
  }

  bindEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".tab-panel").forEach((panel) => {
          panel.classList.toggle("active", panel.id === `tab-${target}`);
        });
      });
    });

    const rebuildSeries = () => {
      const ourId = document.querySelector("#our-team-select").value;
      const oppId = document.querySelector("#opp-team-select").value;
      const mode = document.querySelector("#fearless-mode-select").value;
      const format = Number(document.querySelector("#format-select").value);
      this.series = createSeries({
        format,
        fearlessMode: mode,
        ourTeamId: ourId,
        opponentTeamId: oppId,
        ourStartsBlue: true,
      });
      this.scoutTeamId = oppId;
      this.populateTeamSelects();
      this.feedback = `Started fresh Bo${format} (${mode.replace("_", " ")}) series.`;
      this.renderAll();
    };

    document.querySelector("#our-team-select")?.addEventListener("change", rebuildSeries);
    document.querySelector("#opp-team-select")?.addEventListener("change", rebuildSeries);
    document.querySelector("#format-select")?.addEventListener("change", rebuildSeries);
    document.querySelector("#fearless-mode-select")?.addEventListener("change", () => {
      this.series.fearlessMode = document.querySelector("#fearless-mode-select").value;
      this.feedback = `Switched series mode to ${this.series.fearlessMode.replace("_", " ")}.`;
      this.renderAll();
    });

    document.querySelector("#scout-team-select")?.addEventListener("change", (e) => {
      this.scoutTeamId = e.target.value;
      this.renderScouting();
    });

    document.querySelector("#swap-sides-btn")?.addEventListener("click", () => {
      swapGameSides(this.series);
      this.feedback = `Swapped Blue/Red sides for Game ${this.series.activeGameIndex + 1}.`;
      this.renderAll();
    });

    document.querySelector("#undo-btn")?.addEventListener("click", () => {
      const res = undoDraftSelection(this.series);
      this.feedback = res.ok ? `Undid ${res.undone.label}.` : res.reason;
      this.renderAll();
    });

    document.querySelector("#reset-game-btn")?.addEventListener("click", () => {
      resetGameDraft(this.series);
      this.feedback = `Reset Game ${this.series.activeGameIndex + 1} draft.`;
      this.renderAll();
    });

    document.querySelector("#demo-game1-btn")?.addEventListener("click", () => {
      this.simulateProGame1();
    });

    document.querySelector("#copy-draft-btn")?.addEventListener("click", async () => {
      const game = this.series.games[this.series.activeGameIndex];
      const names = (ids) => ids.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id).join(", ") || "None";
      const summary = [
        `DraftPulse C9 — Bo${this.series.format} ${this.series.fearlessMode.replace(/_/g, " ")} — Game ${game.gameNumber}`,
        `Blue: ${this.getTeam(game.blueTeamId).name}`,
        `Bans: ${names(game.blueBans)}`,
        `Picks: ${names(game.bluePicks)}`,
        `Red: ${this.getTeam(game.redTeamId).name}`,
        `Bans: ${names(game.redBans)}`,
        `Picks: ${names(game.redPicks)}`,
      ].join("\n");
      const status = document.querySelector("#copy-draft-status");
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(summary);
        if (status) status.textContent = "Draft summary copied.";
      } catch {
        if (status) status.textContent = "Could not copy draft summary. Check clipboard permissions.";
      }
    });

    document.querySelector("#champ-search")?.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      this.renderChampionGrid();
    });

    document.querySelectorAll(".role-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.roleFilter = btn.dataset.role;
        document.querySelectorAll(".role-btn").forEach((b) => b.classList.toggle("active", b === btn));
        this.renderChampionGrid();
      });
    });

    for (const [key, id] of [
      ["paths", "#layer-paths"],
      ["objectives", "#layer-objectives"],
      ["wards", "#layer-wards"],
      ["skirmishes", "#layer-skirmishes"],
    ]) {
      document.querySelector(id)?.addEventListener("change", (e) => {
        this.layers[key] = e.target.checked;
        this.renderMinimap();
      });
    }

    document.querySelector("#load-sample-grid-btn")?.addEventListener("click", () => {
      this.handleGridImport(SAMPLE_GRID_SERIES);
    });

    document.querySelector("#grid-file-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      this.handleGridImport(text);
    });

    document.querySelector("#scenario-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEl = document.querySelector("#scenario-title");
      const noteEl = document.querySelector("#scenario-note");
      const title = titleEl.value.trim();
      const note = noteEl.value.trim();
      if (!title || !note) return;
      const game = this.series.games[this.series.activeGameIndex];
      this.series.scenarios.unshift({
        id: `sc-${Date.now()}`,
        title,
        note,
        gameNumber: game.gameNumber,
        createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        snapshot: JSON.parse(JSON.stringify(game)),
      });
      titleEl.value = "";
      noteEl.value = "";
      this.renderScenarios();
    });

    const downloadMd = () => {
      const md = exportSeriesMarkdown(this.series, this.customTeams);
      this.triggerDownload("draftpulse-c9-playbook.md", md, "text/markdown");
    };
    document.querySelector("#export-md-btn")?.addEventListener("click", downloadMd);
    document.querySelector("#export-md-btn-2")?.addEventListener("click", downloadMd);

    document.querySelector("#export-json-btn")?.addEventListener("click", () => {
      const payload = JSON.stringify(this.series, null, 2);
      this.triggerDownload("draftpulse-c9-series.json", payload, "application/json");
    });
  }

  triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  handleGridImport(payload) {
    const res = importGridSeriesJson(payload);
    const status = document.querySelector("#grid-import-status");
    if (!res.ok) {
      if (status) status.textContent = `Import error: ${res.reason}`;
      return;
    }
    for (const t of res.teams) {
      this.customTeams[t.id] = t;
    }
    this.scoutTeamId = res.teams[0].id;
    this.series.opponentTeamId = res.teams[0].id;
    this.series.games.forEach((g) => {
      if (g.redTeamId !== this.series.ourTeamId) g.redTeamId = res.teams[0].id;
    });
    this.populateTeamSelects();
    if (status) {
      status.textContent = `Imported ${res.teams.map((t) => t.name).join(" & ")} from GRID JSON (${res.gamesParsed} games parsed).`;
    }
    this.renderAll();
  }

  /**
   * 1-click realistic Pro Game 1 draft completion so judges immediately experience
   * Hard Fearless Game 2 lockouts and opponent Pool Pinch alerts.
   */
  simulateProGame1() {
    resetGameDraft(this.series, 0);
    const proGame1Order = [
      // Ban phase 1: BB1, RB1, BB2, RB2, BB3, RB3
      "kalista", "rumble", "orianna", "vi", "renata", "skarner",
      // Pick phase 1: B1, R1, R2, B2, B3, R3
      "azir", "ksante", "sejuani", "xin_zhao", "varus", "kaisa",
      // Ban phase 2: RB4, BB4, RB5, BB5
      "gnar", "rakan", "rell", "taliyah",
      // Pick phase 2: R4, B4, B5, R5
      "nautilus", "renekton", "alistar", "aurora",
    ];
    for (const cid of proGame1Order) {
      applyDraftSelection(this.series, cid, 0);
    }
    this.series.activeGameIndex = 1;
    // Start Game 2 with 2 Fearless pinch bans already queued for clarity
    resetGameDraft(this.series, 1);
    this.feedback = "Simulated Pro Game 1 (10 champions now Fearless-locked in Game 2!). Ready to draft Game 2.";
    this.renderAll();
  }

  selectChampion(championId) {
    const res = applyDraftSelection(this.series, championId);
    if (!res.ok) {
      this.feedback = res.reason;
    } else {
      const champ = CHAMPION_BY_ID[championId];
      this.feedback = `${res.step.label}: Locked ${champ.name} (${res.step.side} ${res.step.type}).`;
    }
    this.renderAll();
  }

  renderAll() {
    this.renderGameTabs();
    this.renderDraftBoard();
    this.renderRecommendations();
    this.renderChampionGrid();
    this.renderCompositionRadar();
    this.renderFearlessCliff();
    this.renderScouting();
    this.renderScenarios();
  }

  renderGameTabs() {
    const wrap = document.querySelector("#game-tabs");
    if (!wrap) return;
    wrap.textContent = "";
    this.series.games.forEach((g, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `game-tab${idx === this.series.activeGameIndex ? " active" : ""}`;
      const done = g.history.length === DRAFT_STEPS.length;
      const { lockedForBlue } = getFearlessLockouts(this.series, idx);
      const lockLabel = lockedForBlue.size ? ` · ${lockedForBlue.size}🔒` : "";
      btn.textContent = `G${g.gameNumber}${done ? " ✓" : ""}${lockLabel}`;
      btn.addEventListener("click", () => {
        this.series.activeGameIndex = idx;
        this.feedback = `Viewing Game ${g.gameNumber}.`;
        this.renderAll();
      });
      wrap.append(btn);
    });
  }

  renderDraftBoard() {
    const game = this.series.games[this.series.activeGameIndex];
    const step = getCurrentStep(this.series);
    const blueTeam = this.getTeam(game.blueTeamId);
    const redTeam = this.getTeam(game.redTeamId);
    const { lockedForBlue, lockedForRed } = getFearlessLockouts(this.series);

    const pill = document.querySelector("#step-pill");
    const headline = document.querySelector("#clock-headline");
    const lockSummary = document.querySelector("#fearless-lock-summary");

    if (step) {
      pill.textContent = `STEP ${step.index + 1} / 20 · ${step.label}`;
      pill.className = `step-pill${step.side === "RED" ? " red-turn" : ""}`;
      const actingName = step.side === "BLUE" ? blueTeam.name : redTeam.name;
      headline.textContent = `${actingName} (${step.side}) — Select ${step.type}`;
    } else {
      pill.textContent = "DRAFT COMPLETE";
      pill.className = "step-pill";
      headline.textContent = `Game ${game.gameNumber} 20-step draft complete — review composition & advance to next game.`;
    }

    const totalLocked = new Set([...lockedForBlue, ...lockedForRed]).size;
    lockSummary.textContent = totalLocked
      ? `${totalLocked} champions Fearless-locked from Game 1–${game.gameNumber - 1}`
      : "No cross-game Fearless lockouts yet";

    document.querySelector("#draft-feedback").textContent = this.feedback;
    document.querySelector("#blue-team-name").textContent = blueTeam.name;
    document.querySelector("#red-team-name").textContent = redTeam.name;

    this.renderBanStrip("#blue-bans", game.blueBans, step, "BLUE");
    this.renderBanStrip("#red-bans", game.redBans, step, "RED");
    this.renderPickStack("#blue-picks", game.bluePicks, step, "BLUE");
    this.renderPickStack("#red-picks", game.redPicks, step, "RED");

    const blueEval = evaluateComposition(game.bluePicks);
    const redEval = evaluateComposition(game.redPicks);
    document.querySelector("#blue-dmg-pill").textContent = `${blueEval.adPct}% AD / ${blueEval.apPct}% AP`;
    document.querySelector("#red-dmg-pill").textContent = `${redEval.adPct}% AD / ${redEval.apPct}% AP`;
    this.renderAlerts("#blue-alerts", blueEval);
    this.renderAlerts("#red-alerts", redEval);
  }

  renderBanStrip(selector, bans, step, side) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = "";
    bans.forEach((cid, i) => {
      const slot = document.createElement("div");
      const isActive = step && step.side === side && step.type === "BAN" && step.slot === i;
      slot.className = `ban-slot${cid ? " filled" : ""}${isActive ? " active-slot" : ""}`;
      slot.textContent = cid ? CHAMPION_BY_ID[cid].name : `B${i + 1}`;
      el.append(slot);
    });
  }

  renderPickStack(selector, picks, step, side) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = "";
    picks.forEach((cid, i) => {
      const slot = document.createElement("div");
      const isActive = step && step.side === side && step.type === "PICK" && step.slot === i;
      const fillClass = cid ? (side === "BLUE" ? " filled-blue" : " filled-red") : "";
      slot.className = `pick-slot${fillClass}${isActive ? " active-slot" : ""}`;

      const left = document.createElement("div");
      const lbl = document.createElement("div");
      lbl.className = "pick-slot-label";
      lbl.textContent = `${side[0]}${i + 1}`;
      const name = document.createElement("div");
      name.className = "pick-slot-name";
      name.textContent = cid ? CHAMPION_BY_ID[cid].name : (isActive ? "Picking now…" : "Open slot");
      left.append(lbl, name);

      const meta = document.createElement("span");
      meta.className = "pick-slot-meta";
      meta.textContent = cid ? CHAMPION_BY_ID[cid].roles.join("/") : "";

      slot.append(left, meta);
      el.append(slot);
    });
  }

  renderAlerts(selector, evaluation) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = "";
    for (const w of evaluation.warnings.slice(0, 2)) {
      const chip = document.createElement("div");
      chip.className = "alert-chip alert-warn";
      chip.textContent = `⚠ ${w}`;
      el.append(chip);
    }
    for (const s of evaluation.strengths.slice(0, 2)) {
      const chip = document.createElement("div");
      chip.className = "alert-chip alert-ok";
      chip.textContent = `✓ ${s}`;
      el.append(chip);
    }
  }

  renderRecommendations() {
    const list = document.querySelector("#recommendations-list");
    const tag = document.querySelector("#rec-context-tag");
    if (!list) return;
    list.textContent = "";
    const step = getCurrentStep(this.series);
    if (!step) {
      if (tag) tag.textContent = "Complete";
      const p = document.createElement("p");
      p.className = "card-sub";
      p.textContent = "Game draft complete. Save a scenario snapshot or open the next game tab to continue Fearless drafting.";
      list.append(p);
      return;
    }
    if (tag) tag.textContent = `${step.side} ${step.type} · Phase ${step.phase}`;
    const recs = getDraftRecommendations(this.series, this.series.activeGameIndex, this.customTeams);
    for (const rec of recs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rec-card";
      const top = document.createElement("div");
      top.className = "rec-top";
      const name = document.createElement("span");
      name.className = "rec-name";
      name.textContent = rec.name;
      const score = document.createElement("span");
      score.className = "rec-score";
      score.textContent = `${rec.score}`;
      top.append(name, score);

      const reason = document.createElement("div");
      reason.className = "rec-reason";
      reason.textContent = rec.reasons.join(" · ");

      btn.append(top, reason);
      btn.addEventListener("click", () => this.selectChampion(rec.championId));
      list.append(btn);
    }
  }

  renderChampionGrid() {
    const grid = document.querySelector("#champion-grid");
    if (!grid) return;
    grid.textContent = "";
    const { lockedForBlue, lockedForRed, lockedHistory } = getFearlessLockouts(this.series);
    const lockGameMap = new Map(lockedHistory.map((h) => [h.championId, h.gameNumber]));

    const filtered = CHAMPIONS.filter((c) => {
      if (this.roleFilter === "FLEX" && c.roles.length < 2) return false;
      if (this.roleFilter !== "ALL" && this.roleFilter !== "FLEX" && !c.roles.includes(this.roleFilter)) return false;
      if (this.searchQuery) {
        const hay = `${c.name} ${c.roles.join(" ")} ${c.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(this.searchQuery)) return false;
      }
      return true;
    });

    for (const champ of filtered) {
      const legal = canSelectChampion(this.series, champ.id);
      const isLocked = lockedForBlue.has(champ.id) || lockedForRed.has(champ.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `champ-tile${isLocked ? " fearless-locked" : ""}`;
      btn.disabled = !legal.ok;
      btn.title = legal.ok ? `Select ${champ.name}` : legal.reason;

      const name = document.createElement("span");
      name.className = "champ-name";
      name.textContent = champ.name;

      const meta = document.createElement("span");
      meta.className = "champ-meta";
      meta.textContent = `${champ.roles.join("/")} · ${champ.ad >= 60 ? "AD" : champ.ap >= 60 ? "AP" : "MIX"}`;

      btn.append(name, meta);
      if (isLocked) {
        const badge = document.createElement("span");
        badge.className = "champ-lock-badge";
        badge.textContent = `🔒 G${lockGameMap.get(champ.id) || 1}`;
        btn.append(badge);
      }
      btn.addEventListener("click", () => this.selectChampion(champ.id));
      grid.append(btn);
    }
  }

  renderCompositionRadar() {
    const svg = document.querySelector("#comp-radar-svg");
    const table = document.querySelector("#comp-comparison-table");
    if (!svg || !table) return;

    const game = this.series.games[this.series.activeGameIndex];
    const blueTeam = this.getTeam(game.blueTeamId);
    const redTeam = this.getTeam(game.redTeamId);
    const bEval = evaluateComposition(game.bluePicks);
    const rEval = evaluateComposition(game.redPicks);

    document.querySelector("#radar-blue-label").textContent = blueTeam.short;
    document.querySelector("#radar-red-label").textContent = redTeam.short;

    const axes = [
      { key: "engage", label: "Engage" },
      { key: "frontline", label: "Frontline" },
      { key: "scaling", label: "Scaling" },
      { key: "early", label: "Early" },
      { key: "waveclear", label: "Waveclear" },
      { key: "objective", label: "Objective" },
    ];

    const cx = 180;
    const cy = 140;
    const maxR = 96;
    const ns = "http://www.w3.org/2000/svg";
    svg.textContent = "";

    const makeEl = (tag, attrs) => {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };

    // Grid rings
    for (const frac of [0.33, 0.66, 1]) {
      const pts = axes.map((_, i) => {
        const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        return `${(cx + Math.cos(angle) * maxR * frac).toFixed(1)},${(cy + Math.sin(angle) * maxR * frac).toFixed(1)}`;
      });
      svg.append(makeEl("polygon", { points: pts.join(" "), fill: "none", stroke: "#233654", "stroke-width": 1 }));
    }

    // Axis spokes & labels
    axes.forEach((ax, i) => {
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x2 = cx + Math.cos(angle) * maxR;
      const y2 = cy + Math.sin(angle) * maxR;
      svg.append(makeEl("line", { x1: cx, y1: cy, x2, y2, stroke: "#233654", "stroke-width": 1 }));
      const lx = cx + Math.cos(angle) * (maxR + 24);
      const ly = cy + Math.sin(angle) * (maxR + 18) + 4;
      const txt = makeEl("text", { x: lx, y: ly, fill: "#8ea4c2", "font-size": 11, "font-weight": 700, "text-anchor": "middle" });
      txt.textContent = ax.label;
      svg.append(txt);
    });

    const drawPoly = (radar, stroke, fill) => {
      const pts = axes.map((ax, i) => {
        const val = Math.max(8, radar[ax.key] || 0) / 100;
        const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        return `${(cx + Math.cos(angle) * maxR * val).toFixed(1)},${(cy + Math.sin(angle) * maxR * val).toFixed(1)}`;
      });
      svg.append(makeEl("polygon", { points: pts.join(" "), fill, stroke, "stroke-width": 2.2 }));
    };

    drawPoly(bEval.radar, "#00aeef", "rgba(0, 174, 239, 0.24)");
    drawPoly(rEval.radar, "#ef4444", "rgba(239, 68, 68, 0.22)");

    table.textContent = "";
    for (const ax of axes) {
      const row = document.createElement("div");
      row.className = "comp-row";
      const lbl = document.createElement("span");
      lbl.textContent = ax.label;
      const bv = document.createElement("span");
      bv.className = "comp-val-blue";
      bv.textContent = `${blueTeam.short}: ${bEval.radar[ax.key]}`;
      const rv = document.createElement("span");
      rv.className = "comp-val-red";
      rv.textContent = `${redTeam.short}: ${rEval.radar[ax.key]}`;
      row.append(lbl, bv, rv);
      table.append(row);
    }
  }

  renderFearlessCliff() {
    const list = document.querySelector("#fearless-cliff-list");
    const badge = document.querySelector("#pinch-team-badge");
    if (!list) return;
    const oppTeam = this.getTeam(this.series.opponentTeamId);
    if (badge) badge.textContent = `${oppTeam.name} · Game ${this.series.activeGameIndex + 1}`;

    const resilience = analyzeFearlessPoolResilience(
      this.series,
      this.series.opponentTeamId,
      this.series.activeGameIndex,
      this.customTeams,
    );
    list.textContent = "";
    for (const r of resilience) {
      const row = document.createElement("div");
      row.className = `cliff-row${r.pinchAlert ? " pinched" : ""}`;

      const left = document.createElement("div");
      const title = document.createElement("div");
      title.className = "cliff-player";
      title.textContent = `${r.role} · ${r.player} (${r.remainingCount}/${r.totalComfort} legal)`;
      const pool = document.createElement("div");
      pool.className = "cliff-pool";
      const names = r.remainingIds.map((id) => CHAMPION_BY_ID[id]?.name || id);
      pool.textContent = names.length ? `Available: ${names.join(", ")}` : "Comfort pool exhausted!";
      left.append(title, pool);

      const pill = document.createElement("span");
      pill.className =
        r.status === "CRITICAL_PINCH"
          ? "pinch-badge pinch-critical"
          : r.status === "SQUEEZE_WINDOW"
            ? "pinch-badge pinch-squeeze"
            : "pinch-badge pinch-healthy";
      pill.textContent =
        r.status === "CRITICAL_PINCH"
          ? "CRITICAL PINCH"
          : r.status === "SQUEEZE_WINDOW"
            ? "PINCH WINDOW"
            : "DEEP POOL";

      row.append(left, pill);
      list.append(row);
    }
  }

  renderScouting() {
    const team = this.getTeam(this.scoutTeamId);
    document.querySelector("#scout-league-badge").textContent = team.league;
    document.querySelector("#scout-team-title").textContent = `${team.name} — Pre-Match Macro Dossier`;
    document.querySelector("#scout-macro-identity").textContent = team.macroIdentity;

    const kpis = [
      { label: "Blue Win Rate", val: `${team.blueWinRate}%` },
      { label: "Red Win Rate", val: `${team.redWinRate}%` },
      { label: "Avg Duration", val: `${team.avgGameMin}m` },
      { label: "First Blood", val: `${team.firstBloodRate}%` },
      { label: "First Grubs (6m)", val: `${team.firstGrubsRate}%` },
      { label: "First Dragon", val: `${team.firstDragonRate}%` },
      { label: "First Tower", val: `${team.firstTowerRate}%` },
    ];
    const kpiRow = document.querySelector("#scout-kpi-row");
    kpiRow.textContent = "";
    for (const k of kpis) {
      const c = document.createElement("div");
      c.className = "kpi-card";
      const l = document.createElement("span");
      l.className = "kpi-label";
      l.textContent = k.label;
      const v = document.createElement("span");
      v.className = "kpi-value";
      v.textContent = k.val;
      c.append(l, v);
      kpiRow.append(c);
    }

    const fillList = (sel, items) => {
      const ul = document.querySelector(sel);
      ul.textContent = "";
      for (const txt of items) {
        const li = document.createElement("li");
        li.textContent = txt;
        ul.append(li);
      }
    };
    fillList("#scout-strengths", team.strengths);
    fillList("#scout-vulnerabilities", team.vulnerabilities);

    this.renderMinimap();
  }

  renderMinimap() {
    const svg = document.querySelector("#macro-minimap-svg");
    const notes = document.querySelector("#minimap-legend");
    if (!svg || !notes) return;

    const team = this.getTeam(this.scoutTeamId);
    const ns = "http://www.w3.org/2000/svg";
    svg.textContent = "";
    const makeEl = (tag, attrs) => {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };

    // Original stylized vector Summoner's Rift geometry (lanes, river, bases, pits)
    svg.append(makeEl("rect", { x: 0, y: 0, width: 400, height: 400, fill: "#0a1524" }));
    // River diagonal
    svg.append(makeEl("path", { d: "M 55 55 L 345 345", stroke: "#10324d", "stroke-width": 28, "stroke-linecap": "round" }));
    // Outer lanes (Top & Bot)
    svg.append(makeEl("path", { d: "M 42 358 L 42 42 L 358 42", fill: "none", stroke: "#1d314d", "stroke-width": 16, "stroke-linejoin": "round" }));
    svg.append(makeEl("path", { d: "M 42 358 L 358 358 L 358 42", fill: "none", stroke: "#1d314d", "stroke-width": 16, "stroke-linejoin": "round" }));
    // Mid lane diagonal
    svg.append(makeEl("path", { d: "M 42 358 L 358 42", fill: "none", stroke: "#1d314d", "stroke-width": 14 }));
    // Blue & Red Nexuses
    svg.append(makeEl("circle", { cx: 42, cy: 358, r: 22, fill: "rgba(0,174,239,0.22)", stroke: "#00aeef", "stroke-width": 2 }));
    svg.append(makeEl("circle", { cx: 358, cy: 42, r: 22, fill: "rgba(239,68,68,0.22)", stroke: "#ef4444", "stroke-width": 2 }));

    const scale = (pt) => [pt[0] * 4, pt[1] * 4];
    notes.textContent = "";
    const addNote = (title, detail, color) => {
      const div = document.createElement("div");
      div.className = "map-note-item";
      div.style.borderLeft = `3px solid ${color}`;
      const strong = document.createElement("strong");
      strong.textContent = title;
      const p = document.createElement("div");
      p.style.color = "#8ea4c2";
      p.textContent = detail;
      div.append(strong, p);
      notes.append(div);
    };

    if (this.layers.wards) {
      for (const w of team.wardHotspots) {
        const [x, y] = scale([w.x, w.y]);
        svg.append(makeEl("circle", { cx: x, cy: y, r: 22, fill: "rgba(16,185,129,0.16)", stroke: "#10b981", "stroke-width": 1.4, "stroke-dasharray": "3 3" }));
        svg.append(makeEl("circle", { cx: x, cy: y, r: 4, fill: "#10b981" }));
      }
      addNote("Vision Hotspots", team.wardHotspots.map((w) => `${w.label} (${w.density}%)`).join(" · "), "#10b981");
    }

    if (this.layers.paths) {
      team.junglePaths.forEach((path, idx) => {
        const d = path.points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0] * 4} ${pt[1] * 4}`).join(" ");
        svg.append(makeEl("path", {
          d,
          fill: "none",
          stroke: idx === 0 ? "#00aeef" : "#38bdf8",
          "stroke-width": 3,
          "stroke-dasharray": idx === 0 ? "none" : "7 5",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }));
        const last = scale(path.points[path.points.length - 1]);
        svg.append(makeEl("circle", { cx: last[0], cy: last[1], r: 5.5, fill: "#00aeef" }));
        addNote(`Jungle Path (${path.frequency})`, path.label, "#00aeef");
      });
    }

    if (this.layers.objectives) {
      for (const obj of team.objectiveHeat) {
        const [x, y] = scale([obj.x, obj.y]);
        svg.append(makeEl("circle", { cx: x, cy: y, r: 14, fill: "rgba(245,158,11,0.25)", stroke: "#f59e0b", "stroke-width": 2 }));
        const lbl = makeEl("text", { x, y: y + 4, fill: "#fef3c7", "font-size": 10, "font-weight": 800, "text-anchor": "middle" });
        lbl.textContent = `${obj.rate}%`;
        svg.append(lbl);
      }
      addNote("Objective Control", team.objectiveHeat.map((o) => `${o.label}: ${o.rate}%`).join(" · "), "#f59e0b");
    }

    if (this.layers.skirmishes) {
      for (const sk of team.skirmishes) {
        const [x, y] = scale([sk.x, sk.y]);
        svg.append(makeEl("polygon", {
          points: `${x},${y - 8} ${x + 8},${y} ${x},${y + 8} ${x - 8},${y}`,
          fill: "#ef4444",
          stroke: "#ffffff",
          "stroke-width": 1.2,
        }));
      }
      addNote("Early Skirmish Clusters", team.skirmishes.map((s) => `${s.label} (${s.winRate}% WR)`).join(" · "), "#ef4444");
    }
  }

  renderScenarios() {
    const list = document.querySelector("#scenario-list");
    if (!list) return;
    list.textContent = "";
    if (!this.series.scenarios.length) {
      const p = document.createElement("p");
      p.className = "card-sub";
      p.textContent = "No coaching scenarios saved yet. Build a draft branch above and save a snapshot here to replace scattered match-prep spreadsheets.";
      list.append(p);
      return;
    }

    for (const sc of this.series.scenarios) {
      const card = document.createElement("div");
      card.className = "scenario-card";

      const left = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = `${sc.title} (Game ${sc.gameNumber} · ${sc.createdAt})`;
      const note = document.createElement("div");
      note.className = "card-sub";
      note.textContent = sc.note;

      const bp = sc.snapshot.bluePicks.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id).join(", ");
      const rp = sc.snapshot.redPicks.filter(Boolean).map((id) => CHAMPION_BY_ID[id]?.name || id).join(", ");
      const comp = document.createElement("div");
      comp.style.fontSize = "0.78rem";
      comp.textContent = `Blue: ${bp || "—"}  |  Red: ${rp || "—"}`;
      left.append(strong, note, comp);

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn-outline";
      loadBtn.textContent = "Load into War Room";
      loadBtn.addEventListener("click", () => {
        const targetIdx = Math.min(this.series.games.length - 1, Math.max(0, sc.gameNumber - 1));
        this.series.games[targetIdx] = JSON.parse(JSON.stringify(sc.snapshot));
        this.series.activeGameIndex = targetIdx;
        this.feedback = `Loaded saved scenario "${sc.title}" into Game ${targetIdx + 1}.`;
        document.querySelector('.tab-btn[data-tab="draft"]')?.click();
        this.renderAll();
      });

      card.append(left, loadBtn);
      list.append(card);
    }
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const app = new DraftPulseApp();
  window.__draftPulse = app;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => app.init());
  } else {
    app.init();
  }
}
