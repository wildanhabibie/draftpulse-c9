/**
 * Pro-meta League of Legends champion dataset for DraftPulse C9.
 * Original structured metadata only (no Riot Games artwork or scraped copyrighted assets).
 *
 * Archetype scores (0-10):
 *   engage, frontline, scaling, early, waveclear, objective
 * Damage mix:
 *   ad (0-100), ap (0-100)
 */

export const ROLES = ["TOP", "JGL", "MID", "ADC", "SUP"];

export const ROLE_LABELS = {
  TOP: "Top",
  JGL: "Jungle",
  MID: "Mid",
  ADC: "Bot / ADC",
  SUP: "Support",
};

export const CHAMPIONS = [
  // TOP / FLEX
  { id: "ksante", name: "K'Sante", roles: ["TOP"], ad: 85, ap: 15, engage: 7, frontline: 10, scaling: 8, early: 6, waveclear: 6, objective: 7, tags: ["warden", "skirmisher", "frontline"], counters: ["aatrox", "rumble", "gnar"], counteredBy: ["gwen", "camille", "jax"] },
  { id: "rumble", name: "Rumble", roles: ["TOP", "MID"], ad: 10, ap: 90, engage: 8, frontline: 4, scaling: 7, early: 9, waveclear: 9, objective: 10, tags: ["aoe", "lane-bully", "wombo"], counters: ["ksante", "ornn", "renekton"], counteredBy: ["jayce", "ambessa", "aatrox"] },
  { id: "gnar", name: "Gnar", roles: ["TOP"], ad: 90, ap: 10, engage: 9, frontline: 7, scaling: 7, early: 7, waveclear: 6, objective: 8, tags: ["engage", "sidelane", "blindable"], counters: ["ornn", "sion", "renekton"], counteredBy: ["jax", "camille", "ambessa"] },
  { id: "renekton", name: "Renekton", roles: ["TOP"], ad: 95, ap: 5, engage: 7, frontline: 7, scaling: 4, early: 10, waveclear: 7, objective: 8, tags: ["dive", "early-prio", "skirmisher"], counters: ["jax", "camille", "ambessa"], counteredBy: ["rumble", "gnar", "ksante"] },
  { id: "jax", name: "Jax", roles: ["TOP", "JGL"], ad: 70, ap: 30, engage: 7, frontline: 7, scaling: 10, early: 6, waveclear: 6, objective: 8, tags: ["sidelane", "hypercarry", "duelist"], counters: ["camille", "gnar", "ksante"], counteredBy: ["renekton", "gragas", "poppy"] },
  { id: "ambessa", name: "Ambessa", roles: ["TOP", "MID"], ad: 95, ap: 5, engage: 9, frontline: 6, scaling: 8, early: 7, waveclear: 7, objective: 7, tags: ["dive", "skirmisher", "flex"], counters: ["rumble", "gnar", "jayce"], counteredBy: ["poppy", "renekton", "ksante"] },
  { id: "gwen", name: "Gwen", roles: ["TOP"], ad: 15, ap: 85, engage: 4, frontline: 5, scaling: 10, early: 5, waveclear: 7, objective: 9, tags: ["tank-shredder", "sidelane", "ap-carry"], counters: ["ksante", "ornn", "sion"], counteredBy: ["jax", "jayce", "renekton"] },
  { id: "ornn", name: "Ornn", roles: ["TOP"], ad: 40, ap: 60, engage: 10, frontline: 10, scaling: 10, early: 5, waveclear: 6, objective: 8, tags: ["engage", "frontline", "scaling"], counters: ["jayce", "renekton"], counteredBy: ["gwen", "rumble", "gnar"] },
  { id: "jayce", name: "Jayce", roles: ["TOP", "MID"], ad: 90, ap: 10, engage: 3, frontline: 2, scaling: 6, early: 9, waveclear: 8, objective: 7, tags: ["poke", "lane-bully", "flex"], counters: ["rumble", "gwen", "aurora"], counteredBy: ["ornn", "ambessa", "maokai"] },
  { id: "aatrox", name: "Aatrox", roles: ["TOP"], ad: 95, ap: 5, engage: 6, frontline: 7, scaling: 7, early: 8, waveclear: 7, objective: 7, tags: ["skirmisher", "drain-tank"], counters: ["rumble", "jayce"], counteredBy: ["ksante", "camille", "jax"] },
  { id: "gragas", name: "Gragas", roles: ["TOP", "JGL", "SUP"], ad: 10, ap: 90, engage: 8, frontline: 7, scaling: 7, early: 7, waveclear: 7, objective: 8, tags: ["disengage", "flex", "sustain"], counters: ["jax", "renekton", "camille"], counteredBy: ["sylas", "gwen"] },
  { id: "camille", name: "Camille", roles: ["TOP"], ad: 90, ap: 10, engage: 9, frontline: 5, scaling: 9, early: 6, waveclear: 5, objective: 7, tags: ["pick", "sidelane", "dive"], counters: ["ksante", "gnar", "aatrox"], counteredBy: ["jax", "renekton", "poppy"] },
  { id: "sion", name: "Sion", roles: ["TOP"], ad: 80, ap: 20, engage: 8, frontline: 10, scaling: 8, early: 6, waveclear: 8, objective: 8, tags: ["frontline", "engage", "weakside"], counters: ["jayce"], counteredBy: ["gwen", "gnar", "aatrox"] },

  // JUNGLE / FLEX
  { id: "vi", name: "Vi", roles: ["JGL"], ad: 95, ap: 5, engage: 10, frontline: 7, scaling: 6, early: 8, waveclear: 6, objective: 8, tags: ["pick", "point-click", "dive"], counters: ["ahri", "azir", "zeri"], counteredBy: ["poppy", "maokai", "sejuani"] },
  { id: "sejuani", name: "Sejuani", roles: ["JGL"], ad: 35, ap: 65, engage: 9, frontline: 10, scaling: 7, early: 7, waveclear: 6, objective: 8, tags: ["frontline", "engage", "melee-synergy"], counters: ["vi", "viego"], counteredBy: ["trundle", "lillia", "brand"] },
  { id: "maokai", name: "Maokai", roles: ["JGL", "SUP"], ad: 10, ap: 90, engage: 9, frontline: 9, scaling: 8, early: 6, waveclear: 6, objective: 10, tags: ["vision", "objective", "engage", "flex"], counters: ["jayce", "vi", "nidalee"], counteredBy: ["lillia", "zyra", "trundle"] },
  { id: "skarner", name: "Skarner", roles: ["JGL", "TOP"], ad: 75, ap: 25, engage: 9, frontline: 10, scaling: 8, early: 8, waveclear: 6, objective: 9, tags: ["frontline", "pick", "objective"], counters: ["viego", "xin_zhao"], counteredBy: ["lillia", "gwen", "poppy"] },
  { id: "xin_zhao", name: "Xin Zhao", roles: ["JGL"], ad: 95, ap: 5, engage: 8, frontline: 7, scaling: 5, early: 10, waveclear: 6, objective: 9, tags: ["early-prio", "skirmisher", "dive"], counters: ["nidalee", "zyra", "lillia"], counteredBy: ["poppy", "skarner", "sejuani"] },
  { id: "viego", name: "Viego", roles: ["JGL"], ad: 90, ap: 10, engage: 6, frontline: 5, scaling: 8, early: 7, waveclear: 7, objective: 9, tags: ["reset", "skirmisher", "carry"], counters: ["zyra", "nidalee"], counteredBy: ["poppy", "skarner", "sejuani"] },
  { id: "lillia", name: "Lillia", roles: ["JGL"], ad: 10, ap: 90, engage: 7, frontline: 4, scaling: 9, early: 6, waveclear: 9, objective: 8, tags: ["ap-carry", "tank-shredder", "tempo"], counters: ["sejuani", "maokai", "skarner"], counteredBy: ["vi", "xin_zhao", "nocturne"] },
  { id: "poppy", name: "Poppy", roles: ["JGL", "SUP", "TOP"], ad: 90, ap: 10, engage: 7, frontline: 9, scaling: 6, early: 8, waveclear: 5, objective: 9, tags: ["anti-dash", "disengage", "flex"], counters: ["vi", "ambessa", "jax", "viego", "xin_zhao"], counteredBy: ["zyra", "lillia", "brand"] },
  { id: "nocturne", name: "Nocturne", roles: ["JGL"], ad: 95, ap: 5, engage: 9, frontline: 5, scaling: 6, early: 8, waveclear: 8, objective: 8, tags: ["global", "pick", "dive"], counters: ["lillia", "jhin", "varus"], counteredBy: ["poppy", "sejuani", "braum"] },
  { id: "nidalee", name: "Nidalee", roles: ["JGL"], ad: 15, ap: 85, engage: 3, frontline: 2, scaling: 5, early: 10, waveclear: 8, objective: 8, tags: ["tempo", "poke", "ap-carry"], counters: ["sejuani", "skarner"], counteredBy: ["xin_zhao", "maokai", "vi"] },
  { id: "zyra", name: "Zyra", roles: ["JGL", "SUP"], ad: 5, ap: 95, engage: 6, frontline: 2, scaling: 7, early: 9, waveclear: 10, objective: 10, tags: ["fast-clear", "zone-control", "ap-carry"], counters: ["maokai", "poppy", "sejuani"], counteredBy: ["xin_zhao", "vi", "nocturne"] },
  { id: "trundle", name: "Trundle", roles: ["JGL", "TOP"], ad: 95, ap: 5, engage: 5, frontline: 8, scaling: 7, early: 8, waveclear: 6, objective: 9, tags: ["tank-shredder", "pillar", "objective"], counters: ["sejuani", "maokai", "ornn"], counteredBy: ["lillia", "ahri", "azir"] },

  // MID / FLEX
  { id: "azir", name: "Azir", roles: ["MID"], ad: 10, ap: 90, engage: 8, frontline: 3, scaling: 10, early: 6, waveclear: 10, objective: 9, tags: ["hypercarry", "zone-control", "blindable"], counters: ["orianna", "taliyah", "ahri"], counteredBy: ["yone", "sylas", "vi"] },
  { id: "orianna", name: "Orianna", roles: ["MID"], ad: 10, ap: 90, engage: 7, frontline: 2, scaling: 9, early: 7, waveclear: 9, objective: 9, tags: ["control-mage", "wombo", "blindable"], counters: ["ahri", "sylas", "neeko"], counteredBy: ["azir", "yone", "aurora"] },
  { id: "ahri", name: "Ahri", roles: ["MID"], ad: 10, ap: 90, engage: 8, frontline: 2, scaling: 7, early: 8, waveclear: 8, objective: 7, tags: ["pick", "roam", "safe"], counters: ["taliyah", "aurora", "tristana"], counteredBy: ["vi", "orianna", "sylas"] },
  { id: "yone", name: "Yone", roles: ["MID", "TOP"], ad: 75, ap: 25, engage: 9, frontline: 5, scaling: 10, early: 6, waveclear: 8, objective: 8, tags: ["hypercarry", "wombo", "flex"], counters: ["azir", "orianna", "smolder"], counteredBy: ["poppy", "renekton", "ahri"] },
  { id: "aurora", name: "Aurora", roles: ["MID", "TOP"], ad: 10, ap: 90, engage: 8, frontline: 3, scaling: 8, early: 8, waveclear: 8, objective: 8, tags: ["wombo", "skirmisher", "flex"], counters: ["orianna", "taliyah"], counteredBy: ["ahri", "jayce", "sylas"] },
  { id: "sylas", name: "Sylas", roles: ["MID", "TOP"], ad: 10, ap: 90, engage: 8, frontline: 5, scaling: 8, early: 7, waveclear: 6, objective: 7, tags: ["skirmisher", "counter-ult", "flex"], counters: ["azir", "maokai", "gnar", "alistar"], counteredBy: ["orianna", "taliyah", "poppy"] },
  { id: "taliyah", name: "Taliyah", roles: ["MID", "JGL"], ad: 5, ap: 95, engage: 7, frontline: 2, scaling: 8, early: 8, waveclear: 9, objective: 9, tags: ["roam", "anti-dash", "zone-control"], counters: ["sylas", "vi", "ambessa"], counteredBy: ["azir", "ahri", "aurora"] },
  { id: "corki", name: "Corki", roles: ["MID", "ADC"], ad: 75, ap: 25, engage: 4, frontline: 2, scaling: 8, early: 8, waveclear: 9, objective: 8, tags: ["poke", "prio", "flex"], counters: ["orianna", "smolder"], counteredBy: ["yone", "vi", "sylas"] },
  { id: "tristana", name: "Tristana", roles: ["MID", "ADC"], ad: 90, ap: 10, engage: 5, frontline: 2, scaling: 9, early: 8, waveclear: 8, objective: 10, tags: ["tower-shred", "prio", "flex"], counters: ["corki", "smolder"], counteredBy: ["ahri", "vi", "poppy"] },
  { id: "neeko", name: "Neeko", roles: ["MID", "SUP"], ad: 15, ap: 85, engage: 9, frontline: 3, scaling: 6, early: 9, waveclear: 8, objective: 8, tags: ["engage", "wombo", "flex"], counters: ["ahri", "corki"], counteredBy: ["orianna", "sylas"] },
  { id: "smolder", name: "Smolder", roles: ["MID", "ADC"], ad: 75, ap: 25, engage: 2, frontline: 2, scaling: 10, early: 4, waveclear: 9, objective: 7, tags: ["hypercarry", "scaling", "flex"], counters: ["ornn", "sion"], counteredBy: ["yone", "tristana", "vi"] },

  // BOT / ADC
  { id: "kalista", name: "Kalista", roles: ["ADC"], ad: 95, ap: 5, engage: 7, frontline: 2, scaling: 5, early: 10, waveclear: 7, objective: 10, tags: ["lane-bully", "objective", "prio"], counters: ["kaisa", "zeri", "ezreal"], counteredBy: ["ashe", "varus", "renata"] },
  { id: "varus", name: "Varus", roles: ["ADC"], ad: 75, ap: 25, engage: 7, frontline: 2, scaling: 7, early: 9, waveclear: 8, objective: 8, tags: ["poke", "pick", "blindable"], counters: ["kalista", "kaisa"], counteredBy: ["nocturne", "vi", "nautilus"] },
  { id: "ashe", name: "Ashe", roles: ["ADC"], ad: 90, ap: 10, engage: 9, frontline: 2, scaling: 7, early: 9, waveclear: 7, objective: 8, tags: ["pick", "utility", "vision"], counters: ["kalista", "ezreal", "jhin"], counteredBy: ["nautilus", "vi", "braum"] },
  { id: "kaisa", name: "Kai'Sa", roles: ["ADC"], ad: 60, ap: 40, engage: 6, frontline: 2, scaling: 10, early: 6, waveclear: 7, objective: 8, tags: ["dive", "hypercarry", "mixed-damage"], counters: ["ezreal", "jhin"], counteredBy: ["kalista", "varus", "ashe"] },
  { id: "ezreal", name: "Ezreal", roles: ["ADC"], ad: 75, ap: 25, engage: 2, frontline: 2, scaling: 8, early: 7, waveclear: 6, objective: 7, tags: ["poke", "weakside", "safe"], counters: ["jhin", "nautilus"], counteredBy: ["kalista", "kaisa", "ashe"] },
  { id: "zeri", name: "Zeri", roles: ["ADC"], ad: 80, ap: 20, engage: 4, frontline: 2, scaling: 10, early: 5, waveclear: 8, objective: 8, tags: ["hypercarry", "teamfight"], counters: ["ezreal", "jhin"], counteredBy: ["vi", "kalista", "nautilus"] },
  { id: "jhin", name: "Jhin", roles: ["ADC"], ad: 95, ap: 5, engage: 7, frontline: 2, scaling: 7, early: 8, waveclear: 7, objective: 7, tags: ["pick", "utility", "followup"], counters: ["varus", "kalista"], counteredBy: ["nocturne", "kaisa", "zeri"] },
  { id: "ziggs", name: "Ziggs", roles: ["ADC", "MID"], ad: 5, ap: 95, engage: 3, frontline: 2, scaling: 8, early: 7, waveclear: 10, objective: 9, tags: ["siege", "ap-carry", "weakside"], counters: ["jhin", "varus"], counteredBy: ["kaisa", "vi", "nautilus"] },
  { id: "xayah", name: "Xayah", roles: ["ADC"], ad: 95, ap: 5, engage: 4, frontline: 2, scaling: 9, early: 6, waveclear: 8, objective: 8, tags: ["anti-dive", "hypercarry", "rakan-duo"], counters: ["vi", "nautilus", "nocturne", "kaisa"], counteredBy: ["varus", "ashe", "ziggs"] },

  // SUPPORT
  { id: "rell", name: "Rell", roles: ["SUP"], ad: 20, ap: 80, engage: 10, frontline: 9, scaling: 7, early: 7, waveclear: 4, objective: 8, tags: ["engage", "wombo", "frontline"], counters: ["nautilus", "leona"], counteredBy: ["poppy", "renata", "alistar"] },
  { id: "rakan", name: "Rakan", roles: ["SUP"], ad: 20, ap: 80, engage: 10, frontline: 6, scaling: 8, early: 7, waveclear: 3, objective: 7, tags: ["engage", "roam", "xayah-duo"], counters: ["varus", "ashe"], counteredBy: ["poppy", "nautilus", "alistar"] },
  { id: "nautilus", name: "Nautilus", roles: ["SUP"], ad: 25, ap: 75, engage: 10, frontline: 8, scaling: 6, early: 9, waveclear: 4, objective: 7, tags: ["pick", "engage", "dive"], counters: ["varus", "ashe", "rakan", "ziggs"], counteredBy: ["braum", "renata", "alistar"] },
  { id: "alistar", name: "Alistar", roles: ["SUP"], ad: 20, ap: 80, engage: 9, frontline: 10, scaling: 7, early: 6, waveclear: 3, objective: 8, tags: ["frontline", "disengage", "engage"], counters: ["nautilus", "rell", "rakan", "leona"], counteredBy: ["sylas", "renata", "braum"] },
  { id: "renata", name: "Renata Glasc", roles: ["SUP"], ad: 15, ap: 85, engage: 6, frontline: 3, scaling: 9, early: 7, waveclear: 4, objective: 9, tags: ["disengage", "anti-dive", "kalista-duo"], counters: ["kalista", "rell", "nautilus", "alistar"], counteredBy: ["varus", "ashe", "ziggs"] },
  { id: "braum", name: "Braum", roles: ["SUP"], ad: 25, ap: 75, engage: 6, frontline: 9, scaling: 8, early: 6, waveclear: 3, objective: 8, tags: ["disengage", "frontline", "anti-projectile"], counters: ["nautilus", "ashe", "nocturne", "ornn"], counteredBy: ["renata", "ziggs", "zyra"] },
  { id: "leona", name: "Leona", roles: ["SUP"], ad: 25, ap: 75, engage: 10, frontline: 9, scaling: 6, early: 9, waveclear: 3, objective: 7, tags: ["engage", "dive", "pick"], counters: ["varus", "ashe", "ziggs"], counteredBy: ["alistar", "braum", "rell"] },
];

export const CHAMPION_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));
