// Scaffold the next digital report (Modern Scholarly Essay v2).
//
//   npm run new -- <slug> "Report title"
//
// Creates reports/<slug>/ with report.json, page.html, theme.css, and charts.js,
// numbered one past the highest report of the current year. Prose-first academic
// structure with restrained, high-signal visuals (1–2 figures max).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORTS = path.join(ROOT, 'reports');

const [slugArg, ...titleParts] = process.argv.slice(2);

if (!slugArg) {
  console.error('usage: npm run new -- <slug> "Report title"');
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
const number = `${year}-${String(Math.max(0, ...existing) + 1).padStart(2, '0')}`;

fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  path.join(dir, 'report.json'),
  `${JSON.stringify(
    {
      number,
      title,
      subtitle: 'TODO — concise scholarly subtitle',
      strapline: 'TODO — central proposition in one sentence',
      dek: 'TODO — two or three sentences for cards, RSS, and social previews.',
      abstract: [
        'TODO — paragraph 1: formal definition, scope, and central research claim.',
        'TODO — paragraph 2: analytical mechanisms, empirical grounding, and conceptual contribution.',
        'TODO — paragraph 3: policy/institutional implications and limitations.',
      ],
      jel: 'TODO — JEL codes with plain-language glosses',
      method: 'TODO — sources synthesized, analytical boundaries, and what is illustrative rather than measured.',
      author: 'Hunter Hughes',
      institution: 'H Heuristics',
      published: today,
      updated: today,
      readingTime: 8,
      charts: true,
      fontsUrl:
        'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
      themeColor: '#2563eb',
      topics: ['Technology'],
      keywords: ['H Heuristics', 'Hunter Hughes'],
      sections: [
        { id: 'abstract', label: 'Abstract' },
        { id: 'section-1', label: '1. Framework' },
        { id: 'section-2', label: '2. Analysis' },
        { id: 'section-3', label: '3. Implications' },
        { id: 'references', label: 'References' },
      ],
      highlights: [
        { value: 'TODO', label: 'Key empirical or conceptual takeaway 1' },
        { value: 'TODO', label: 'Key empirical or conceptual takeaway 2' },
      ],
    },
    null,
    2,
  )}\n`,
);

fs.writeFileSync(
  path.join(dir, 'page.html'),
  `<div class="hh-progress" aria-hidden="true"><div class="hh-progress__fill" id="hh-progress-fill"></div></div>

<nav class="hh-topbar" aria-label="Primary navigation">
  <div class="hh-topbar__inner">
    <a class="hh-brand" href="/">
      <span class="hh-brand__dot" aria-hidden="true"></span>
      <span>H Heuristics</span>
      <span class="hh-brand__sep">/</span>
      <span class="hh-brand__sub">Digital Reports</span>
    </a>
    <div class="hh-topbar__chapters">
      <a href="#abstract">Abstract</a>
      <a href="#section-1">1. Framework</a>
      <a href="#section-2">2. Analysis</a>
      <a href="#section-3">3. Implications</a>
      <a href="#references">References</a>
    </div>
    <div class="hh-topbar__meta">
      <span class="hh-pill">8 min read</span>
      <a class="hh-link-muted" href="/reports/">All Reports</a>
    </div>
  </div>
</nav>

<header class="hh-paper-hero">
  <div class="hh-paper-hero__inner">
    <div class="hh-eyebrow-row">
      <span class="hh-tag">Digital Report № ${number}</span>
      <span>${today}</span>
      <span>·</span>
      <span>Hunter Hughes, H Heuristics</span>
    </div>
    <h1>${title}</h1>
    <p class="hh-paper-hero__sub">TODO — concise scholarly subtitle.</p>
  </div>
</header>

<main class="hh-paper" id="main">
  <section class="hh-abstract-card" id="abstract">
    <span class="hh-kicker">Abstract &amp; Central Proposition</span>
    <p>TODO — opening scholarly abstract paragraph.</p>
    <p>TODO — second abstract paragraph detailing mechanisms and contribution.</p>
  </section>

  <article class="hh-article">
    <section id="section-1">
      <span class="hh-kicker">Section 01</span>
      <h2>Conceptual Framework</h2>
      <p>TODO — substantive analytical prose (target 65–72ch measure, clear academic argumentation with inline citations).</p>
    </section>

    <section id="section-2">
      <span class="hh-kicker">Section 02</span>
      <h2>Empirical &amp; Analytical Core</h2>
      <p>TODO — core analysis supported by 1–2 restrained, high-signal figures.</p>
      <figure class="hh-figure">
        <div class="hh-figure__head">
          <span class="hh-kicker">Figure 1</span>
          <h3>TODO — Figure Title</h3>
        </div>
        <div class="hh-canvas-wrap"><canvas id="chart-main"></canvas></div>
        <figcaption>TODO — source attribution and methodological note.</figcaption>
      </figure>
    </section>

    <section id="section-3">
      <span class="hh-kicker">Section 03</span>
      <h2>Policy Implications &amp; Limitations</h2>
      <p>TODO — institutional implications, caveats, and research agenda.</p>
    </section>

    <section class="hh-refs-section" id="references">
      <span class="hh-kicker">Scholarly Apparatus</span>
      <h2>References &amp; Citation</h2>
      <ul class="hh-refs">
        <li>TODO — Reference 1.</li>
      </ul>
      <div class="hh-cite">
        <strong>Cite as:</strong> Hughes, Hunter (${year}). “${title}.” <em>H Heuristics Digital Report № ${number}</em>. https://digitalreports.hheuristics.com/reports/${slug}/
      </div>
    </section>
  </article>
</main>

<footer class="hh-footer">
  <div class="hh-footer__inner">
    <div><strong>H Heuristics</strong> · Independent Research &amp; Strategic Advisory</div>
    <div class="hh-footer__links">
      <a href="/">Digital Reports Home</a>
      <a href="/reports/">All Reports</a>
      <a href="https://www.hheuristics.com" rel="noopener" target="_blank">hheuristics.com</a>
    </div>
  </div>
</footer>
`,
);

fs.writeFileSync(
  path.join(dir, 'theme.css'),
  `/* Modern Scholarly Essay v2 — ${title} (${number}) */
:root {
  --bg: #f6f7f9;
  --surface: #ffffff;
  --ink: #0c0f17;
  --ink-2: #334155;
  --muted: #64748b;
  --line: rgba(12, 15, 23, 0.09);
  --accent: #2563eb;
  --accent-dark: #1d4ed8;
  --accent-soft: #eff6ff;
  --display: "Bricolage Grotesque", -apple-system, BlinkMacSystemFont, sans-serif;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans); font-size: 1.02rem; line-height: 1.75; -webkit-font-smoothing: antialiased; }
a { color: var(--accent-dark); text-decoration: none; }
a:hover { text-decoration: underline; }
.hh-progress { position: fixed; top: 0; left: 0; width: 100%; height: 3px; z-index: 200; pointer-events: none; }
.hh-progress__fill { height: 100%; width: 0%; background: var(--accent); transition: width 80ms linear; }
.hh-topbar { position: sticky; top: 0; z-index: 100; background: rgba(246, 247, 249, 0.88); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
.hh-topbar__inner { max-width: 1120px; margin: 0 auto; padding: 0.72rem 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.hh-brand { display: inline-flex; align-items: center; gap: 0.45rem; font-family: var(--display); font-weight: 700; font-size: 0.92rem; color: var(--ink); }
.hh-brand__dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
.hh-brand__sep, .hh-brand__sub { color: var(--muted); font-weight: 500; }
.hh-topbar__chapters { display: flex; gap: 0.25rem; background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 0.22rem; }
.hh-topbar__chapters a { font-size: 0.76rem; font-weight: 500; color: var(--ink-2); padding: 0.28rem 0.68rem; border-radius: 999px; }
.hh-topbar__chapters a.is-active, .hh-topbar__chapters a:hover { background: var(--ink); color: #fff; text-decoration: none; }
.hh-topbar__meta { display: inline-flex; align-items: center; gap: 0.85rem; }
.hh-pill { font-family: var(--mono); font-size: 0.7rem; color: var(--accent-dark); background: var(--accent-soft); padding: 0.24rem 0.6rem; border-radius: 999px; }
.hh-link-muted { font-size: 0.78rem; color: var(--muted); }
.hh-paper-hero { background: linear-gradient(180deg, #fff 0%, var(--bg) 100%); border-bottom: 1px solid var(--line); padding: 3.2rem 1.5rem 2.6rem; }
.hh-paper-hero__inner { max-width: 820px; margin: 0 auto; }
.hh-eyebrow-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; font-family: var(--mono); font-size: 0.74rem; color: var(--muted); margin-bottom: 1.1rem; }
.hh-tag { background: var(--accent-soft); color: var(--accent-dark); font-weight: 600; padding: 0.22rem 0.6rem; border-radius: 6px; }
.hh-paper-hero h1 { font-family: var(--display); font-weight: 800; font-size: clamp(2.2rem, 4.5vw, 3.4rem); line-height: 1.06; letter-spacing: -0.03em; margin: 0 0 0.85rem; }
.hh-paper-hero__sub { font-size: 1.12rem; line-height: 1.58; color: var(--ink-2); margin: 0; max-width: 64ch; }
.hh-paper { max-width: 820px; margin: 0 auto; padding: 2.4rem 1.5rem 4.5rem; }
.hh-abstract-card { background: var(--surface); border: 1px solid var(--line); border-left: 4px solid var(--accent); border-radius: 14px; padding: 1.65rem 1.85rem; margin-bottom: 2.6rem; }
.hh-abstract-card p { margin: 0 0 0.9rem; font-size: 0.96rem; color: var(--ink-2); }
.hh-abstract-card p:last-child { margin-bottom: 0; }
.hh-kicker { display: inline-block; font-family: var(--mono); font-size: 0.68rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-dark); margin-bottom: 0.4rem; }
.hh-article section { scroll-margin-top: 76px; margin-bottom: 3rem; }
.hh-article h2 { font-family: var(--display); font-size: clamp(1.5rem, 2.8vw, 1.95rem); font-weight: 700; letter-spacing: -0.02em; line-height: 1.18; margin: 0 0 1rem; }
.hh-article p { color: var(--ink-2); margin: 0 0 1.15rem; }
.hh-figure { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 1.4rem 1.5rem; margin: 1.8rem 0; }
.hh-figure__head h3 { font-family: var(--display); font-size: 1.12rem; margin: 0 0 0.9rem; }
.hh-canvas-wrap { position: relative; height: 300px; }
.hh-figure figcaption { font-size: 0.8rem; color: var(--muted); margin-top: 0.9rem; padding-top: 0.75rem; border-top: 1px solid var(--line); }
.hh-refs { padding-left: 1.2rem; font-size: 0.88rem; color: var(--ink-2); }
.hh-refs li { margin-bottom: 0.5rem; }
.hh-cite { margin-top: 1.2rem; padding: 0.9rem 1.1rem; background: var(--surface); border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 10px; font-family: var(--mono); font-size: 0.74rem; color: var(--ink-2); }
.hh-footer { border-top: 1px solid var(--line); background: var(--surface); padding: 1.6rem 1.5rem; }
.hh-footer__inner { max-width: 1120px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; font-size: 0.84rem; color: var(--muted); }
.hh-footer__links { display: flex; gap: 1.2rem; }
@media (max-width: 900px) { .hh-topbar__chapters { display: none; } }
`,
);

fs.writeFileSync(
  path.join(dir, 'charts.js'),
  `/* Charts & Reading Progress — ${title} (${number}) */
(function () {
  'use strict';
  function boot() {
    var fill = document.getElementById('hh-progress-fill');
    var links = Array.prototype.slice.call(document.querySelectorAll('.hh-topbar__chapters a[href^="#"]'));
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (fill) fill.style.width = (max > 0 ? Math.max(0, Math.min(100, (window.scrollY / max) * 100)) : 0) + '%';
      var active = -1;
      for (var i = 0; i < sections.length; i++) if (sections[i].getBoundingClientRect().top <= 120) active = i;
      links.forEach(function (a, idx) { a.classList.toggle('is-active', idx === active); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
`,
);

console.log(`✓ reports/${slug}/  (№ ${number}, scholarly v2 page.html)`);
console.log('  edit report.json, page.html, theme.css, and charts.js, then: npm run dev');
