// ---------------------------------------------------------------------------
// H Heuristics Digital Reports — v3 Multi-Archetype Editorial System
//
// Six distinct consulting/economist-grade publication aesthetics. Each
// archetype pairs a curated type stack, surface system, masthead geometry,
// inline SVG motif, section-heading signature, and Chart.js colour palette
// so every 15-minute digital report looks like its own bespoke publication
// while sharing the structural backbone of report.css + report-v3.css.
// ---------------------------------------------------------------------------

export const ARCHETYPES = {
  'hearth-atlas': {
    name: 'Hearth Atlas',
    bestFor: 'Clean cooking, energy access, bio-economy, household economics, rural infrastructure',
    themeColor: '#1c1816',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Hearth Atlas (Warm Field Monograph & Energy Ladder)
   =========================================================================== */

:root {
  --bg: #f7f3ec;
  --bg-card: #fffdf9;
  --bg-accent: #efe8dc;
  --bg-dark: #1c1816;
  --bg-dark-2: #120f0e;

  --text: #1c1917;
  --text-secondary: #44403c;
  --text-muted: #78716c;
  --text-inverse: #f7f3ec;

  --primary: #1c1816;
  --primary-light: #0f6b7a;
  --accent: #c2410c;
  --accent-light: #fb923c;

  --border: #ddd3c4;
  --border-light: #ebe3d6;
  --rule: #c7baa6;

  --chart-blue: #0f6b7a;
  --chart-blue-light: #67b7c4;
  --chart-gold: #b45309;
  --chart-red: #b91c1c;
  --chart-teal: #2f6f55;
  --chart-gray: #78716c;
  --chart-orange: #c2410c;
  --chart-purple: #6d28d9;

  --serif: "Fraunces", Georgia, "Times New Roman", serif;
  --sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --v3-kicker-color: var(--accent);
  --hearth-motif: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='340' viewBox='0 0 900 340'%3E%3Cdefs%3E%3ClinearGradient id='g1' x1='0' y1='1' x2='1' y2='0'%3E%3Cstop offset='0%25' stop-color='%23c2410c' stop-opacity='0.55'/%3E%3Cstop offset='55%25' stop-color='%23d97706' stop-opacity='0.35'/%3E%3Cstop offset='100%25' stop-color='%230f6b7a' stop-opacity='0.65'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M0 295 Q180 280 310 215 T620 120 T900 45 L900 340 L0 340 Z' fill='url(%23g1)' opacity='0.24'/%3E%3Cpath d='M0 265 Q200 250 360 190 T680 95 T900 30' fill='none' stroke='%23fb923c' stroke-width='1.8' stroke-opacity='0.55'/%3E%3Cpath d='M0 305 Q220 295 410 235 T740 140 T900 80' fill='none' stroke='%2367b7c4' stroke-width='1.5' stroke-dasharray='5 5' stroke-opacity='0.6'/%3E%3Cline x1='0' y1='110' x2='900' y2='110' stroke='%23f7f3ec' stroke-opacity='0.12' stroke-dasharray='3 6'/%3E%3Cline x1='0' y1='210' x2='900' y2='210' stroke='%23f7f3ec' stroke-opacity='0.12' stroke-dasharray='3 6'/%3E%3C/svg%3E");
}

.progress__bar {
  background: linear-gradient(90deg, var(--accent), var(--chart-gold), var(--chart-blue));
}

.masthead {
  position: relative;
  background:
    linear-gradient(95deg, rgba(18, 15, 14, 0.96) 0%, rgba(28, 24, 22, 0.86) 54%, rgba(28, 24, 22, 0.45) 100%),
    var(--hearth-motif) right bottom / 880px auto no-repeat,
    linear-gradient(180deg, #1f1a17, #120f0e);
  color: var(--text-inverse);
  border-bottom: 4px solid var(--accent);
  padding: 3.5rem var(--gutter) 3.4rem;
}

.masthead h1 {
  font-family: var(--serif);
  font-weight: 700;
  font-size: clamp(2.25rem, 5vw, 3.6rem);
  line-height: 1.06;
  letter-spacing: -0.025em;
  max-width: 22ch;
  color: #fffdf9;
}

.masthead .subtitle {
  font-size: clamp(1.06rem, 2vw, 1.24rem);
  color: #e7dfd3;
  max-width: 60ch;
}

.masthead .strapline {
  font-family: var(--sans);
  font-style: normal;
  font-size: 0.98rem;
  color: #f3ece1;
  border-left: 3px solid var(--accent-light);
  background: rgba(18, 15, 14, 0.55);
  padding: 0.7rem 1rem;
  max-width: 66ch;
}

.sticky-nav {
  background: rgba(247, 243, 236, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}

.nav-inner a {
  font-family: var(--mono);
  font-size: 0.76rem;
}

section > h2 {
  font-family: var(--serif);
  font-size: clamp(1.65rem, 3vw, 2.15rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
  border-bottom: 0;
  border-left: 4px solid var(--accent);
  padding-left: 0.9rem;
  margin-bottom: 0.65rem;
}
`,
  },

  'broadsheet-ledger': {
    name: 'Broadsheet Ledger',
    bestFor: 'Macroeconomics, WACC, development finance, fiscal health, trade & sovereign debt',
    themeColor: '#881337',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Broadsheet Ledger (Economist / Financial Times Print-Digital)
   =========================================================================== */

:root {
  --bg: #fbf6f0;
  --bg-card: #ffffff;
  --bg-accent: #f3eae0;
  --bg-dark: #1c1917;
  --bg-dark-2: #111827;

  --text: #111827;
  --text-secondary: #374151;
  --text-muted: #6b7280;
  --text-inverse: #fbf6f0;

  --primary: #881337;
  --primary-light: #0d5c63;
  --accent: #881337;
  --accent-light: #e11d48;

  --border: #dfd3c3;
  --border-light: #ede4d8;
  --rule: #111827;

  --chart-blue: #0d5c63;
  --chart-blue-light: #5ea3a8;
  --chart-gold: #926c15;
  --chart-red: #881337;
  --chart-teal: #1d6f5a;
  --chart-gray: #6b7280;
  --chart-orange: #c2410c;
  --chart-purple: #5b21b6;

  --serif: "Newsreader", Georgia, "Times New Roman", serif;
  --sans: "Source Sans 3", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
}

.progress__bar { background: var(--accent); }

.masthead {
  background: var(--bg);
  color: var(--text);
  border-top: 6px solid var(--accent);
  border-bottom: 3px double var(--text);
  padding: 3rem var(--gutter) 2.6rem;
}

.masthead .overline { color: var(--accent); font-weight: 600; }
.masthead h1 {
  font-family: var(--serif);
  font-weight: 700;
  font-size: clamp(2.4rem, 5vw, 3.7rem);
  line-height: 1.05;
  color: var(--text);
  max-width: 24ch;
}
.masthead .subtitle { color: var(--text-secondary); font-weight: 400; font-size: 1.2rem; }
.masthead .strapline {
  color: var(--text-secondary);
  border-left: 3px solid var(--accent);
  font-style: italic;
}
.masthead .meta-row { border-top: 1px solid var(--border); color: var(--text-muted); }
.masthead .meta-row strong { color: var(--text); }

section > h2 {
  font-family: var(--serif);
  font-size: clamp(1.65rem, 2.9vw, 2.15rem);
  border-top: 2px solid var(--text);
  border-bottom: 1px solid var(--border);
  padding: 0.65rem 0 0.5rem;
}
`,
  },

  'meridian-dark': {
    name: 'Meridian Dark Telemetry',
    bestFor: 'Climate physics, extreme heat, cooling access, water stress, physical risk',
    themeColor: '#0b1f24',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Antonio:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Meridian Dark Telemetry (Physical-Risk & Spatial Data Atlas)
   =========================================================================== */

:root {
  --bg: #f1f5f4;
  --bg-card: #fcfdfd;
  --bg-accent: #e3ecea;
  --bg-dark: #0b1f24;
  --bg-dark-2: #061317;

  --text: #102124;
  --text-secondary: #334a4e;
  --text-muted: #5d7478;
  --text-inverse: #eef5f4;

  --primary: #0e3a42;
  --primary-light: #1a7a7c;
  --accent: #d9481f;
  --accent-light: #ff9a6a;

  --border: #c8d7d4;
  --border-light: #dfeae8;
  --rule: #acc2be;

  --chart-blue: #1a7a7c;
  --chart-blue-light: #89c7c4;
  --chart-gold: #d9a21b;
  --chart-red: #b8102e;
  --chart-teal: #2a8f86;
  --chart-gray: #6e8285;
  --chart-orange: #d9481f;
  --chart-purple: #6a1f5c;

  --serif: "Antonio", "Arial Narrow", sans-serif;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}

.progress__bar {
  background: linear-gradient(90deg, var(--chart-teal), var(--chart-gold), var(--accent), var(--chart-red));
}

.masthead {
  background: radial-gradient(ellipse at 85% 0%, #164047, transparent 60%), linear-gradient(180deg, #0b1f24, #061317);
  border-bottom: 4px solid var(--accent);
  padding: 3.4rem var(--gutter) 3.4rem;
}

.masthead h1 {
  font-family: var(--serif);
  font-size: clamp(2.5rem, 5.5vw, 4.1rem);
  line-height: 1.02;
  color: #ffffff;
}

section > h2 {
  font-family: var(--serif);
  font-size: clamp(1.8rem, 3.2vw, 2.35rem);
  letter-spacing: 0.01em;
  border-bottom: 2px solid var(--primary);
  padding-bottom: 0.35rem;
}
`,
  },

  'swiss-dossier': {
    name: 'Swiss Institutional Dossier',
    bestFor: 'AI diffusion, digital infrastructure, industrial policy, productivity, consulting briefs',
    themeColor: '#0f172a',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Swiss Institutional Dossier (Consulting / Tech-Macro Grid)
   =========================================================================== */

:root {
  --bg: #f8f9fb;
  --bg-card: #ffffff;
  --bg-accent: #eef2f7;
  --bg-dark: #0f172a;
  --bg-dark-2: #090e1a;

  --text: #0f172a;
  --text-secondary: #334155;
  --text-muted: #64748b;
  --text-inverse: #f8fafc;

  --primary: #0f172a;
  --primary-light: #1d4ed8;
  --accent: #1d4ed8;
  --accent-light: #60a5fa;

  --border: #d8e0ec;
  --border-light: #e8edf5;
  --rule: #cbd5e1;

  --chart-blue: #1d4ed8;
  --chart-blue-light: #93c5fd;
  --chart-gold: #b45309;
  --chart-red: #dc2626;
  --chart-teal: #047857;
  --chart-gray: #64748b;
  --chart-orange: #ea580c;
  --chart-purple: #6d28d9;

  --serif: "Bricolage Grotesque", -apple-system, BlinkMacSystemFont, sans-serif;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}

.progress__bar { background: var(--accent); }

.masthead {
  background:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px) 0 0 / 32px 32px,
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px) 0 0 / 32px 32px,
    linear-gradient(135deg, #0f172a 0%, #172554 100%);
  border-bottom: 4px solid var(--accent);
}

.masthead h1 {
  font-family: var(--serif);
  font-weight: 800;
  font-size: clamp(2.2rem, 4.8vw, 3.5rem);
  letter-spacing: -0.03em;
  line-height: 1.06;
}

section > h2 {
  font-family: var(--serif);
  font-weight: 700;
  letter-spacing: -0.025em;
  border-bottom: 1px solid var(--border);
  padding-bottom: 0.45rem;
}
`,
  },

  'forest-monograph': {
    name: 'Forest Field Monograph',
    bestFor: 'Water-energy-food nexus, land use, forestry, biochar, ecological adaptation',
    themeColor: '#163026',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600;6..72,700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Forest Field Monograph (Parchment & Pine Ecological Atlas)
   =========================================================================== */

:root {
  --bg: #f5f2ea;
  --bg-card: #fdfcf9;
  --bg-accent: #eae4d6;
  --bg-dark: #163026;
  --bg-dark-2: #0f221b;

  --text: #192620;
  --text-secondary: #3c4d44;
  --text-muted: #66776e;
  --text-inverse: #f5f2ea;

  --primary: #163026;
  --primary-light: #2b5947;
  --accent: #a8492a;
  --accent-light: #e08d6c;

  --border: #d5cebe;
  --border-light: #e5dfd1;
  --rule: #b8b09e;

  --chart-blue: #24576b;
  --chart-blue-light: #7fb0c0;
  --chart-gold: #9a7426;
  --chart-red: #a8492a;
  --chart-teal: #2b5947;
  --chart-gray: #6d7a73;
  --chart-orange: #c05621;
  --chart-purple: #5b4376;

  --serif: "Newsreader", Georgia, serif;
  --sans: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
}

.progress__bar { background: var(--accent); }

.masthead {
  background: var(--bg);
  color: var(--text);
  border-top: 8px solid var(--primary);
  border-bottom: 2px solid var(--primary);
}
.masthead .overline { color: var(--accent); font-weight: 600; }
.masthead h1 { color: var(--primary); font-size: clamp(2.25rem, 5vw, 3.45rem); }
.masthead .subtitle { color: var(--text-secondary); }
.masthead .strapline { color: var(--text-secondary); border-left: 3px solid var(--accent); }
.masthead .meta-row { border-top: 1px solid var(--border); color: var(--text-muted); }
.masthead .meta-row strong { color: var(--primary); }

section > h2 {
  border-bottom: 0;
  border-left: 4px solid var(--accent);
  padding-left: 0.85rem;
  color: var(--primary);
}
`,
  },

  'cobalt-dispatch': {
    name: 'Cobalt Long-Horizon Dispatch',
    bestFor: 'Demography, century trajectories, systemic risk, geopolitical realignment',
    themeColor: '#161b33',
    fontsUrl:
      'https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Albert+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600&display=swap',
    themeCss: (title, number) => `/* ===========================================================================
   Theme — Report ${number}: ${title}
   Archetype: Cobalt Long-Horizon Dispatch (Midnight Indigo & Copper)
   =========================================================================== */

:root {
  --bg: #f6f7fb;
  --bg-card: #ffffff;
  --bg-accent: #ebedf7;
  --bg-dark: #161b33;
  --bg-dark-2: #0e1224;

  --text: #161b33;
  --text-secondary: #3b4260;
  --text-muted: #68708f;
  --text-inverse: #f4f6fc;

  --primary: #161b33;
  --primary-light: #3730a3;
  --accent: #c2591a;
  --accent-light: #f59e0b;

  --border: #d5daec;
  --border-light: #e7eaf5;
  --rule: #bcc3dc;

  --chart-blue: #3730a3;
  --chart-blue-light: #818cf8;
  --chart-gold: #c2591a;
  --chart-red: #be123c;
  --chart-teal: #1e6b7b;
  --chart-gray: #68708f;
  --chart-orange: #d97706;
  --chart-purple: #6d28d9;

  --serif: "Sora", -apple-system, BlinkMacSystemFont, sans-serif;
  --sans: "Albert Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}

.progress__bar { background: linear-gradient(90deg, var(--primary-light), var(--accent)); }

.masthead {
  background: radial-gradient(ellipse at 90% 10%, #2b3467, transparent 58%), linear-gradient(180deg, #161b33, #0e1224);
  border-bottom: 4px solid var(--accent);
}
.masthead h1 { font-family: var(--serif); font-weight: 800; letter-spacing: -0.03em; }
section > h2 { font-family: var(--serif); font-weight: 700; border-bottom: 2px solid var(--primary-light); padding-bottom: 0.35rem; }
`,
  },
};

export const ARCHETYPE_KEYS = Object.keys(ARCHETYPES);

/** Pick an archetype by explicit name or deterministically rotate by report number. */
export function pickArchetype(requested, reportNumber = 1) {
  if (requested && ARCHETYPES[requested]) {
    return { key: requested, ...ARCHETYPES[requested] };
  }
  const idx = Math.abs(Number(reportNumber) || 0) % ARCHETYPE_KEYS.length;
  const key = ARCHETYPE_KEYS[idx];
  return { key, ...ARCHETYPES[key] };
}
