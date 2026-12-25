/**
 * Pro League of Legends macro scouting dossiers & roster pools for DraftPulse C9.
 * Coaches can use these preloaded packs immediately OR import real GRID LoL Series
 * JSON / telemetry files directly in the browser.
 *
 * Map coordinates are normalized 0..100 (x: left->right, y: top->bottom on Summoner's Rift:
 * Blue Base ~(10,90), Red Base ~(90,10), Baron/Grubs ~(33,29), Dragon ~(67,71)).
 */

export const TEAMS = [
  {
    id: "cloud9",
    name: "Cloud9 (Self-Scout)",
    short: "C9",
    league: "LTA North",
    blueWinRate: 64,
    redWinRate: 56,
    avgGameMin: 31.4,
    firstBloodRate: 58,
    firstGrubsRate: 66,
    firstDragonRate: 52,
    firstTowerRate: 61,
    macroIdentity: "Top-River Tempo & Mid-Jungle 2v2 Skirmish Control",
    strengths: [
      "High Voidgrub priority (66% @ 6:00) converting into top/mid plate acceleration.",
      "Strong mid-jungle flex drafting (Yone/Aurora/Corki) that hides lane assignments until R5.",
      "Disciplined Baron vision traps around 21:00–25:00 with double-engage support setups.",
    ],
    vulnerabilities: [
      "Red-side bot lane occasionally overextends on 3:30 dive timers when jungle paths top.",
      "Game 4–5 Fearless pools narrow significantly if engage supports (Rell/Rakan/Nautilus) are pinched early.",
    ],
    roster: [
      { role: "TOP", player: "Thanatos", comfort: ["ksante", "rumble", "gnar", "ambessa", "jax", "renekton"] },
      { role: "JGL", player: "Blaber", comfort: ["vi", "xin_zhao", "skarner", "sejuani", "viego", "nocturne"] },
      { role: "MID", player: "Loki", comfort: ["azir", "orianna", "ahri", "yone", "aurora", "sylas"] },
      { role: "ADC", player: "Zven", comfort: ["kalista", "varus", "ashe", "kaisa", "ezreal", "xayah"] },
      { role: "SUP", player: "Vulcan", comfort: ["rell", "rakan", "nautilus", "alistar", "braum", "renata"] },
    ],
    junglePaths: [
      { label: "Blue-side Bot→Top 3-Camp into Grubs Prep", frequency: "54%", points: [[52, 76], [30, 56], [26, 36], [33, 29]] },
      { label: "Red-side Top→Bot 4-Camp Mid Hover", frequency: "31%", points: [[46, 26], [62, 46], [52, 52], [68, 72]] },
    ],
    objectiveHeat: [
      { label: "Voidgrubs (6:00)", x: 33, y: 29, rate: 66, priority: "HIGH" },
      { label: "First Dragon (5:30)", x: 67, y: 71, rate: 52, priority: "MED" },
      { label: "Rift Herald (14:00)", x: 34, y: 31, rate: 61, priority: "HIGH" },
      { label: "Baron Setup (22:00)", x: 32, y: 28, rate: 59, priority: "HIGH" },
    ],
    wardHotspots: [
      { label: "Top River Pixel", x: 37, y: 39, density: 88 },
      { label: "Enemy Raptor Entry", x: 58, y: 37, density: 81 },
      { label: "Bot Tri-Brush", x: 75, y: 78, density: 64 },
      { label: "Mid South Pocket", x: 55, y: 60, density: 72 },
    ],
    skirmishes: [
      { label: "3:40 Mid-Top Scuttle", x: 38, y: 37, winRate: 68 },
      { label: "6:15 Grubs Contest", x: 33, y: 30, winRate: 64 },
      { label: "11:20 Bot Dive", x: 83, y: 80, winRate: 51 },
    ],
  },
  {
    id: "flyquest",
    name: "FlyQuest",
    short: "FLY",
    league: "LTA North",
    blueWinRate: 68,
    redWinRate: 60,
    avgGameMin: 33.1,
    firstBloodRate: 53,
    firstGrubsRate: 59,
    firstDragonRate: 65,
    firstTowerRate: 58,
    macroIdentity: "Creative Pocket Picks, Dragon Stacking & Late Teamfight Execution",
    strengths: [
      "Elite dragon soul tempo (65% First Dragon) powered by bot prio + support roam timing.",
      "Deep off-meta jungle/top pool resists Game 1–2 bans and forces reactive Fearless drafts.",
      "High teamfight discipline around 3rd/4th dragon chokepoints.",
    ],
    vulnerabilities: [
      "Early top-side lane swaps can leave their jungler behind 12+ CS before 8:00.",
      "Heavy reliance on AP control mages (Orianna/Azir/Taliyah) in mid — pinching mid AP forces AD mid or low waveclear.",
    ],
    roster: [
      { role: "TOP", player: "Bwipo", comfort: ["renekton", "gragas", "gnar", "sion", "aatrox", "rumble"] },
      { role: "JGL", player: "Inspired", comfort: ["sejuani", "lillia", "zyra", "maokai", "viego", "trundle"] },
      { role: "MID", player: "Quad", comfort: ["orianna", "azir", "taliyah", "aurora", "corki"] },
      { role: "ADC", player: "Massu", comfort: ["kaisa", "varus", "kalista", "ezreal", "zeri", "jhin"] },
      { role: "SUP", player: "Busio", comfort: ["renata", "rakan", "nautilus", "rell", "poppy", "alistar"] },
    ],
    junglePaths: [
      { label: "Full Clear Top→Bot for 5:30 First Dragon", frequency: "61%", points: [[34, 34], [48, 52], [65, 69], [77, 81]] },
      { label: "Bot-Side Quadrant Invade + Mid Transition", frequency: "24%", points: [[64, 73], [52, 62], [49, 49], [37, 36]] },
    ],
    objectiveHeat: [
      { label: "First Dragon (5:30)", x: 67, y: 71, rate: 65, priority: "HIGH" },
      { label: "Voidgrubs (6:00)", x: 33, y: 29, rate: 59, priority: "MED" },
      { label: "3rd Dragon Chokepoint", x: 65, y: 69, rate: 71, priority: "HIGH" },
      { label: "Baron Bait (24:00)", x: 32, y: 28, rate: 57, priority: "MED" },
    ],
    wardHotspots: [
      { label: "Dragon Pit Backwall", x: 69, y: 65, density: 92 },
      { label: "Blue-side Bot River", x: 60, y: 67, density: 85 },
      { label: "Mid North Brush", x: 44, y: 42, density: 70 },
      { label: "Red Raptors Entrance", x: 42, y: 63, density: 68 },
    ],
    skirmishes: [
      { label: "5:45 Dragon River 3v3", x: 65, y: 70, winRate: 70 },
      { label: "14:20 Mid-Herald Pivot", x: 45, y: 41, winRate: 58 },
      { label: "21:30 Soul-Point Fight", x: 63, y: 66, winRate: 69 },
    ],
  },
  {
    id: "team_liquid",
    name: "Team Liquid Honda",
    short: "TL",
    league: "LTA North",
    blueWinRate: 62,
    redWinRate: 55,
    avgGameMin: 30.8,
    firstBloodRate: 63,
    firstGrubsRate: 70,
    firstDragonRate: 54,
    firstTowerRate: 67,
    macroIdentity: "Structured Lane Swaps, Early Tower Plates & Macro Map Splits",
    strengths: [
      "Top-tier early map scripting: 70% Voidgrubs and 67% First Tower via coordinated lane swaps.",
      "Weakside top mastery (K'Sante/Ornn/Sion) lets jungle/support smother mid & bot lanes.",
      "High-tempo support roams with Rell/Alistar/Leona creating early picks before 10:00.",
    ],
    vulnerabilities: [
      "Predictable 3-camp top dive window (3:15–3:45) punishable by vertical counter-jungling.",
      "Fearless Game 3–5 mid pool leans heavily into Ziggs/Corki/Tristana siege if control mages are locked.",
    ],
    roster: [
      { role: "TOP", player: "Impact", comfort: ["ksante", "ornn", "renekton", "sion", "gnar", "rumble"] },
      { role: "JGL", player: "UmTi", comfort: ["sejuani", "maokai", "vi", "poppy", "skarner", "xin_zhao"] },
      { role: "MID", player: "APA", comfort: ["ziggs", "corki", "tristana", "neeko", "taliyah"] },
      { role: "ADC", player: "Yeon", comfort: ["kalista", "varus", "kaisa", "ashe", "ezreal", "xayah"] },
      { role: "SUP", player: "CoreJJ", comfort: ["rell", "alistar", "leona", "nautilus", "braum", "renata"] },
    ],
    junglePaths: [
      { label: "3-Camp Top Dive / Lane Swap Cover", frequency: "58%", points: [[28, 70], [26, 48], [21, 23], [33, 29]] },
      { label: "Mid Transition into Enemy Raptors", frequency: "27%", points: [[52, 72], [50, 50], [58, 37], [35, 31]] },
    ],
    objectiveHeat: [
      { label: "Voidgrubs (6:00)", x: 33, y: 29, rate: 70, priority: "HIGH" },
      { label: "First Tower Top/Bot", x: 18, y: 28, rate: 67, priority: "HIGH" },
      { label: "First Dragon (5:30)", x: 67, y: 71, rate: 54, priority: "MED" },
      { label: "Baron Rush (21:00)", x: 32, y: 28, rate: 62, priority: "HIGH" },
    ],
    wardHotspots: [
      { label: "Top Lane Swap Deep Ward", x: 20, y: 24, density: 91 },
      { label: "Top River Entrance", x: 37, y: 36, density: 86 },
      { label: "Mid West River", x: 43, y: 45, density: 79 },
      { label: "Dragon Entry", x: 64, y: 68, density: 66 },
    ],
    skirmishes: [
      { label: "3:25 Top 3v1 Dive", x: 19, y: 22, winRate: 74 },
      { label: "6:10 Grubs 4v4", x: 34, y: 30, winRate: 67 },
      { label: "15:00 Mid Siege Push", x: 50, y: 50, winRate: 61 },
    ],
  },
  {
    id: "t1",
    name: "T1",
    short: "T1",
    league: "LCK",
    blueWinRate: 73,
    redWinRate: 66,
    avgGameMin: 29.5,
    firstBloodRate: 65,
    firstGrubsRate: 72,
    firstDragonRate: 64,
    firstTowerRate: 71,
    macroIdentity: "Relentless Bot Priority, Fog-of-War Pick Comps & 20-Min Baron Traps",
    strengths: [
      "Fastest tempo conversion in pro LoL (29.5 min avg, 71% First Tower) from double-ranged or Kalista/Ashe bot lanes.",
      "Unmatched Baron vision denial & fog-of-war collapse picks around 20:00.",
      "High flex versatility across Top/Mid/Support makes Game 1–3 drafts unpredictable.",
    ],
    vulnerabilities: [
      "Aggressive vision pushes without flash timers can be punished by point-click engage (Vi/Nautilus).",
      "Over-indexing on double-AD bot/mid compositions creates armor-stacking counter windows.",
    ],
    roster: [
      { role: "TOP", player: "Doran", comfort: ["gnar", "ksante", "rumble", "ambessa", "jax", "gragas"] },
      { role: "JGL", player: "Oner", comfort: ["vi", "xin_zhao", "viego", "sejuani", "poppy", "nocturne"] },
      { role: "MID", player: "Faker", comfort: ["azir", "orianna", "ahri", "sylas", "taliyah", "neeko"] },
      { role: "ADC", player: "Gumayusi", comfort: ["varus", "kalista", "ashe", "jhin", "xayah", "corki"] },
      { role: "SUP", player: "Keria", comfort: ["renata", "rakan", "poppy", "neeko", "braum", "nautilus"] },
    ],
    junglePaths: [
      { label: "Bot-Prio Level 3 Invade into Dragon/Mid", frequency: "52%", points: [[56, 75], [68, 70], [56, 56], [49, 48]] },
      { label: "Speed Grubs + Top Herald Split", frequency: "38%", points: [[30, 58], [33, 29], [23, 21], [47, 46]] },
    ],
    objectiveHeat: [
      { label: "Voidgrubs (6:00)", x: 33, y: 29, rate: 72, priority: "HIGH" },
      { label: "First Dragon (5:30)", x: 67, y: 71, rate: 64, priority: "HIGH" },
      { label: "20:30 Sneak Baron", x: 32, y: 28, rate: 73, priority: "HIGH" },
      { label: "Bot Tier-1 Plates", x: 82, y: 84, rate: 71, priority: "HIGH" },
    ],
    wardHotspots: [
      { label: "Baron Pit Chokepoint", x: 34, y: 29, density: 95 },
      { label: "Mid River Crossings", x: 53, y: 55, density: 89 },
      { label: "Enemy Blue Corridor", x: 70, y: 55, density: 84 },
      { label: "Bot Alcove / Tri", x: 80, y: 82, density: 82 },
    ],
    skirmishes: [
      { label: "4:10 Bot Lane 3v3", x: 81, y: 83, winRate: 73 },
      { label: "8:00 Mid Fog Pick", x: 48, y: 51, winRate: 70 },
      { label: "20:45 Baron Turn", x: 33, y: 31, winRate: 76 },
    ],
  },
];

export const TEAM_BY_ID = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
