// Scaffold the next flagship digital report (v3 Multi-Archetype Editorial System).
//
//   npm run new -- <slug> "Report Title" [--archetype=<name>]
//
// Available archetypes (from lib/archetypes.mjs):
//   hearth-atlas       Warm field monograph & energy ladder (Fraunces + Plus Jakarta Sans)
//   broadsheet-ledger  Economist / FT print-digital broadsheet (Newsreader + Source Sans 3)
//   meridian-dark      Dark physical-risk telemetry atlas (Antonio + Inter)
//   swiss-dossier      McKinsey / Swiss modernist briefing (Bricolage Grotesque + Inter)
//   forest-monograph   Parchment & pine ecological atlas (Newsreader + IBM Plex Sans)
//   cobalt-dispatch    Midnight indigo long-horizon outlook (Sora + Albert Sans)
//
// If --archetype is omitted, the script rotates deterministically by report
// number so consecutive reports never share the same visual identity.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHETYPE_KEYS, pickArchetype } from '../lib/archetypes.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORTS = path.join(ROOT, 'reports');

const rawArgs = process.argv.slice(2);
let requestedArchetype = null;
const positional = [];

for (const arg of rawArgs) {
  if (arg.startsWith('--archetype=')) {
    requestedArchetype = arg.slice('--archetype='.length).trim();
  } else {
    positional.push(arg);
  }
}

const [slugArg, ...titleParts] = positional;

if (!slugArg) {
  console.error('usage: npm run new -- <slug> "Report Title" [--archetype=<name>]');
  console.error(`archetypes: ${ARCHETYPE_KEYS.join(', ')}`);
  process.exit(1);
}

const slug = slugArg
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const dir = path.join(REPORTS, slug);
if (fs.existsSync(dir)) {
  console.error(`reports/${slug}/ already exists.`);
  process.exit(1);
}

const title = titleParts.join(' ') || 'TODO — Report Title';
const today = new Date().toISOString().slice(0, 10);
const year = today.slice(0, 4);

const existing = fs.existsSync(REPORTS)
  ? fs
      .readdirSync(REPORTS, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(REPORTS, e.name, 'report.json')))
      .map((e) => JSON.parse(fs.readFileSync(path.join(REPORTS, e.name, 'report.json'), 'utf8')).number)
      .filter((n) => String(n).startsWith(`${year}-`))
      .map((n) => Number(String(n).split('-')[1]) || 0)
  : [];

const nextSeq = Math.max(0, ...existing) + 1;
const number = `${year}-${String(nextSeq).padStart(2, '0')}`;
const arch = pickArchetype(requestedArchetype, nextSeq);

fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  path.join(dir, 'report.json'),
  `${JSON.stringify(
    {
      number,
      designVersion: 3,
      archetype: arch.key,
      title,
      subtitle: 'TODO — concise consulting/economist subtitle framing the empirical question',
      strapline: 'TODO — central empirical thesis in one crisp, high-signal paragraph.',
      dek: 'TODO — two or three quantitative sentences for homepage cards, RSS, and social previews.',
      abstract: [
        'TODO — paragraph 1: empirical scope, core dataset, and headline finding.',
        'TODO — paragraph 2: regional or sectoral breakdown with concrete numbers and primary sources.',
        'TODO — paragraph 3: economic mechanism, 2nd/3rd-order spillovers, and policy/finance levers.',
      ],
      jel: 'TODO — JEL codes with plain-language glosses',
      method: 'TODO — primary datasets, calculation assumptions, and explicit limitations.',
      author: 'Hunter Hughes',
      institution: 'H Heuristics',
      published: today,
      updated: today,
      readingTime: 15,
      charts: true,
      fontsUrl: arch.fontsUrl,
      themeColor: arch.themeColor,
      topics: ['Energy Transition', 'Emerging Markets'],
      keywords: ['H Heuristics', 'Hunter Hughes', 'Clean Economic Convergence'],
      sections: [
        { id: 'overview', label: 'Overview' },
        { id: 'baseline', label: '1. The Baseline' },
        { id: 'geography', label: '2. Geography & Exposure' },
        { id: 'economics', label: '3. Unit Economics' },
        { id: 'model', label: '4. Interactive Model' },
        { id: 'spillovers', label: '5. Spillovers & Finance' },
        { id: 'faq', label: 'Key Questions' },
        { id: 'references', label: 'Sources' },
      ],
      highlights: [
        { value: 'TODO', label: 'Headline quantitative finding 1' },
        { value: 'TODO', label: 'Headline quantitative finding 2' },
        { value: 'TODO', label: 'Headline quantitative finding 3' },
        { value: 'TODO', label: 'Headline quantitative finding 4' },
      ],
      faq: [
        {
          q: 'TODO — High-intent factual question 1 that readers and AI search engines ask?',
          a: 'TODO — Direct, quantitative, source-backed answer in 2–3 sentences.',
        },
        {
          q: 'TODO — High-intent factual question 2?',
          a: 'TODO — Direct, quantitative, source-backed answer in 2–3 sentences.',
        },
      ],
    },
    null,
    2,
  )}\n`,
);

fs.writeFileSync(
  path.join(dir, 'body.html'),
  `<section id="overview">
  <p class="section-kicker">Executive Overview</p>
  <h2>Overview</h2>
  <p class="section-dek">TODO — sharp, Economist-grade standfirst stating why the conventional framing misses the binding constraint.</p>

  <div class="prose-cols">
    <p>TODO — opening column framing the empirical reality and primary evidence base.</p>
    <p>TODO — second column explaining what this report measures, its interactive model, and how sections 1–5 unfold.</p>
  </div>

  <div class="kpi-board" role="list">
    <div class="kpi kpi--accent" role="listitem">
      <div class="kpi-value">TODO</div>
      <div class="kpi-label">Headline metric 1 with concrete context</div>
      <div class="kpi-source">Source · Year</div>
    </div>
    <div class="kpi kpi--teal" role="listitem">
      <div class="kpi-value">TODO</div>
      <div class="kpi-label">Headline metric 2 with concrete context</div>
      <div class="kpi-source">Source · Year</div>
    </div>
    <div class="kpi kpi--gold" role="listitem">
      <div class="kpi-value">TODO</div>
      <div class="kpi-label">Headline metric 3 with concrete context</div>
      <div class="kpi-source">Source · Year</div>
    </div>
    <div class="kpi kpi--red" role="listitem">
      <div class="kpi-value">TODO</div>
      <div class="kpi-label">Headline metric 4 with concrete context</div>
      <div class="kpi-source">Source · Year</div>
    </div>
  </div>

  <div class="exec-brief">
    <p class="exec-brief__title">The Argument in Brief</p>
    <p>TODO — tight 120-word synthesis with bolded quantitative claims so both executive readers and generative search engines can extract the thesis cleanly.</p>
  </div>
</section>

<hr class="section-rule">

<section id="baseline">
  <p class="section-kicker">01 // Empirical Baseline</p>
  <h2>1. The Baseline</h2>
  <p class="section-dek">TODO — section standfirst.</p>

  <div class="prose-cols prose-cols--3">
    <p>TODO — paragraph 1.</p>
    <p>TODO — paragraph 2.</p>
    <p>TODO — paragraph 3.</p>
  </div>

  <div class="panel panel--hero">
    <div class="panel-head">
      <div>
        <span class="panel-kicker">Figure 1</span>
        <p class="panel-title">TODO — Primary Chart Title</p>
      </div>
      <p class="panel-meta">Units · coverage · primary source</p>
    </div>
    <div class="chart-frame chart-frame--tall">
      <canvas id="chart-main" role="img" aria-label="TODO — accessible description of Figure 1"></canvas>
    </div>
    <p class="panel-note">TODO — methodological note and full source citation.</p>
  </div>
</section>

<hr class="section-rule">

<section id="geography">
  <p class="section-kicker">02 // Spatial &amp; Regional Distribution</p>
  <h2>2. Geography &amp; Exposure</h2>
  <p class="section-dek">TODO — section standfirst.</p>

  <div class="dash-grid">
    <div class="panel">
      <div class="panel-head">
        <div>
          <span class="panel-kicker">Figure 2A</span>
          <p class="panel-title">TODO — Regional Comparison</p>
        </div>
        <p class="panel-meta">Source · Year</p>
      </div>
      <div class="chart-frame"><canvas id="chart-reg-a"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <div>
          <span class="panel-kicker">Figure 2B</span>
          <p class="panel-title">TODO — Distribution / Trajectory</p>
        </div>
        <p class="panel-meta">Source · Year</p>
      </div>
      <div class="chart-frame"><canvas id="chart-reg-b"></canvas></div>
    </div>
  </div>
</section>

<hr class="section-rule">

<section id="economics">
  <p class="section-kicker">03 // Unit Economics</p>
  <h2>3. Unit Economics</h2>
  <p class="section-dek">TODO — section standfirst.</p>

  <div class="tbl-scroll">
    <table class="data-table">
      <thead>
        <tr>
          <th>Category</th>
          <th class="num">Metric A</th>
          <th class="num">Metric B</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Example Row</strong></td>
          <td class="num">0.0</td>
          <td class="num">0.0</td>
          <td><span class="badge badge--clean">Baseline</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<hr class="section-rule">

<section id="model">
  <p class="section-kicker">04 // Interactive Scenario Engine</p>
  <h2>4. Interactive Model</h2>
  <p class="section-dek">TODO — let the reader stress-test key assumptions directly in the browser.</p>

  <div class="panel panel--hero">
    <div class="panel-head">
      <div>
        <span class="panel-kicker">Interactive Calculator</span>
        <p class="panel-title">TODO — Scenario Explorer</p>
      </div>
      <p class="panel-meta">Adjust parameters to compare outcomes</p>
    </div>
    <div class="controls">
      <div class="slider">
        <div class="slider-top"><label for="param-a">Parameter A</label><output id="param-a-out" for="param-a">50</output></div>
        <input type="range" id="param-a" min="10" max="100" step="5" value="50">
      </div>
    </div>
    <div class="tile-row">
      <div class="stat-tile stat-tile--accent"><p class="stat-tile-value" id="out-1">—</p><p class="stat-tile-label">Computed metric 1</p></div>
      <div class="stat-tile stat-tile--teal"><p class="stat-tile-value" id="out-2">—</p><p class="stat-tile-label">Computed metric 2</p></div>
      <div class="stat-tile stat-tile--gold"><p class="stat-tile-value" id="out-3">—</p><p class="stat-tile-label">Computed metric 3</p></div>
      <div class="stat-tile stat-tile--red"><p class="stat-tile-value" id="out-4">—</p><p class="stat-tile-label">Computed metric 4</p></div>
    </div>
  </div>
</section>

<hr class="section-rule">

<section id="spillovers">
  <p class="section-kicker">05 // 2nd–4th Order Spillovers &amp; Finance</p>
  <h2>5. Spillovers &amp; Finance</h2>
  <p class="section-dek">TODO — cross-system cascades and financing architecture.</p>

  <div class="mechanism-grid">
    <div class="mechanism-card">
      <span class="mechanism-card__order">2nd-Order Effect</span>
      <h3>TODO — Spillover 1</h3>
      <p>TODO — concise empirical mechanism.</p>
    </div>
    <div class="mechanism-card">
      <span class="mechanism-card__order">3rd-Order Effect</span>
      <h3>TODO — Spillover 2</h3>
      <p>TODO — concise empirical mechanism.</p>
    </div>
    <div class="mechanism-card">
      <span class="mechanism-card__order">4th-Order Effect</span>
      <h3>TODO — Spillover 3</h3>
      <p>TODO — concise empirical mechanism.</p>
    </div>
  </div>
</section>

<hr class="section-rule">

<section id="faq">
  <p class="section-kicker">Key Questions</p>
  <h2>Key Questions Answered</h2>
  <div class="faq-list">
    <div class="faq-item">
      <h3>TODO — High-intent factual question 1?</h3>
      <p>TODO — Direct, quantitative, source-backed answer.</p>
    </div>
    <div class="faq-item">
      <h3>TODO — High-intent factual question 2?</h3>
      <p>TODO — Direct, quantitative, source-backed answer.</p>
    </div>
  </div>
</section>

<hr class="section-rule">

<section id="references">
  <p class="section-kicker">Primary Sources</p>
  <h2>Sources &amp; References</h2>
  <ol class="ref-list">
    <li><span class="ref-org">Primary Source Organization</span> — Full citation and year.</li>
  </ol>
</section>
`,
);

fs.writeFileSync(path.join(dir, 'theme.css'), arch.themeCss(title, number));

fs.writeFileSync(
  path.join(dir, 'charts.js'),
  `/* Data visuals for ${title} (${number}) */
(function () {
  'use strict';
  if (!window.HH) return;

  HH.onReady(function () {
    if (typeof Chart === 'undefined') return;
    var C = HH.palette;

    HH.chart('chart-main', {
      type: 'bar',
      data: {
        labels: ['Category A', 'Category B', 'Category C', 'Category D'],
        datasets: [
          {
            label: 'Primary series',
            data: [42, 68, 54, 81],
            backgroundColor: [C.blue, C.teal, C.gold, C.orange],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Units' }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return String(v); } })],
    });
  });
})();
`,
);

console.log(`Created reports/${slug}/ (Report № ${number}, archetype: ${arch.key} — ${arch.name})`);
console.log('  • report.json  (v3 metadata + GEO FAQPage schema)');
console.log('  • body.html    (15-min consulting/economist report skeleton)');
console.log('  • theme.css    (bespoke archetype palette, typography & masthead)');
console.log('  • charts.js    (Chart.js v4 visuals using HH.palette)');
console.log('Next: customize content & data visuals, then run `npm run dev`.');
