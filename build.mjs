// ---------------------------------------------------------------------------
// Static build.
//
//   node build.mjs   →   dist/
//
// Each digital report lives in reports/<slug>/ as three files: report.json
// (the record), body.html (the article) and charts.js (its data visuals).
// This script wraps each in the shared shell and generates everything around
// them — the library pages, the topic facets, the feed, the sitemap and a
// CORS-open reports.json for anything that wants to read the series.
//
// No dependencies, by design: the build must keep working on whatever Node
// Cloudflare Pages happens to ship, years from now, without an install step.
// ---------------------------------------------------------------------------

import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import site, { isProduction } from './site.config.mjs';
import { esc, escAttr } from './lib/inline.mjs';
import { normalizeTopics } from './lib/topics.mjs';
import {
  setAssets,
  head,
  page,
  siteBar,
  footer,
  reportShell,
  longDate,
  monthYear,
  topicHref,
} from './lib/templates.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (rel, body) => {
  const out = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, body);
};
const copyDir = (from, to) => {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
};

// --- load reports -----------------------------------------------------------

function loadReports() {
  const dir = path.join(ROOT, 'reports');
  if (!fs.existsSync(dir)) return [];

  const reports = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => {
      const base = path.join(dir, e.name);
      const recordPath = path.join(base, 'report.json');
      if (!fs.existsSync(recordPath)) {
        console.warn(`  ! reports/${e.name} has no report.json — skipped`);
        return null;
      }
      const record = JSON.parse(read(recordPath));
      const pagePath = path.join(base, 'page.html');
      const bodyPath = path.join(base, 'body.html');
      const hasCustomPage = fs.existsSync(pagePath);
      if (!hasCustomPage && !fs.existsSync(bodyPath)) {
        throw new Error(`reports/${e.name}/body.html (or page.html) is missing`);
      }

      // The directory name is the URL, so it is the slug — no way for the two
      // to drift apart and publish a report at an address nothing links to.
      record.slug = e.name;
      record.dir = base;
      record.hasCustomPage = hasCustomPage;
      record.body = read(hasCustomPage ? pagePath : bodyPath);
      record.topics = normalizeTopics(record);

      // Optional per-report assets, detected rather than declared, so dropping
      // the file in is all it takes to give a report its own look or card.
      record.hasTheme = fs.existsSync(path.join(base, 'theme.css'));
      record.hasOgImage = fs.existsSync(path.join(base, 'og.png'));

      // A report's theme.css and charts.js keep their plain names, so the page
      // references them with a content-hash query. Cloudflare's browser-cache
      // TTL overrides the must-revalidate header below and lets browsers hold
      // these files for hours; without the query a reader can get fresh
      // markup with yesterday's stylesheet.
      const version = (f) => {
        const p = path.join(base, f);
        return fs.existsSync(p)
          ? crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 10)
          : '';
      };
      record.themeVersion = version('theme.css');
      record.chartsVersion = version('charts.js');

      if (!record.abstract || !record.abstract.length) {
        console.warn(`  ! ${e.name} has no abstract — the page will not carry one`);
      }
      return record;
    })
    .filter(Boolean);

  // Report numbers are assigned by `npm run new` from what is on disk, so two
  // sessions working in parallel can allocate the same one. Nothing caught
  // that until a push was rejected, so the build checks it.
  const seen = new Map();
  for (const r of reports) {
    if (seen.has(r.number)) {
      throw new Error(
        `Duplicate report number ${r.number}: reports/${seen.get(r.number)} and reports/${r.slug}. ` +
          'Renumber the one published later.',
      );
    }
    seen.set(r.number, r.slug);
  }

  // Newest first; ties broken numerically by report number so 2026-100 > 2026-99.
  reports.sort((a, b) =>
    b.published.localeCompare(a.published) ||
    String(b.number).localeCompare(String(a.number), undefined, { numeric: true }),
  );
  return reports;
}

// --- shared fragments -------------------------------------------------------

const chip = (t) => `<a class="chip" href="${escAttr(topicHref(t))}">${esc(t)}</a>`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The paper nameplate shared by every library page: a topline, a large serif
 * title over a double rule, and a strap with optional headline stats. The
 * front page uses the same pieces at a larger size.
 */
function fpNameplate({ section, title, strap, stats = [] }) {
  const dl = stats.length
    ? `<dl class="fp-stats">${stats
        .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(String(v))}</dd></div>`)
        .join('')}</dl>`
    : '';
  return `<header class="fp-head">
  <div class="fp-wrap">
    <div class="fp-topline">
      <span>${esc(site.name)} ${esc(site.property)}</span>
      <span>${esc(section)}</span>
    </div>
    <h1 class="fp-title fp-title--page">${esc(title)}</h1>
    <div class="fp-strap">
      <p>${esc(strap)}</p>
      ${dl}
    </div>
  </div>
</header>`;
}

const seriesStats = (reports, topics) => {
  const first = reports.length ? reports[reports.length - 1].published.slice(0, 4) : '';
  return [['Reports', reports.length], ['Topics', topics.length], ...(first ? [['Since', first]] : [])];
};

const topicTile = ([t, list]) =>
  `<a class="fp-topic" href="${escAttr(topicHref(t))}"><b>${list.length}</b><span>${esc(t)}</span></a>`;

// --- front page fragments ----------------------------------------------------
//
// The front page reads as an editorial index: a paper nameplate, the lead
// report beside a "cover" set in that report's own masthead colour, recent
// reports as cover cards, and the whole series as a numbered contents list.

const COVER_FALLBACK = '#1a1f2b';
const coverColor = (r) =>
  /^#[0-9a-f]{3,8}$/i.test(r.themeColor || '') ? r.themeColor : COVER_FALLBACK;
const issueNo = (r) => String(r.number).split('-').pop();

function fpLead(r) {
  const highlights = (r.highlights || [])
    .map((h) => `<li><b>${esc(h.value)}</b><span>${esc(h.label)}</span></li>`)
    .join('');
  const href = `/reports/${escAttr(r.slug)}/`;

  return `<section class="fp-lead" style="--rc:${escAttr(coverColor(r))}" aria-labelledby="fp-lead-title">
  <div class="fp-lead__text">
    <p class="fp-kicker"><span>Latest report</span> № ${esc(r.number)} · ${esc(longDate(r.published))} · ${esc(String(r.readingTime))} min read</p>
    <h2 id="fp-lead-title"><a href="${href}">${esc(r.title)}</a></h2>
    ${r.subtitle ? `<p class="fp-lead__sub">${esc(r.subtitle)}</p>` : ''}
    <p class="fp-lead__dek">${esc(r.dek)}</p>
    <div class="fp-lead__foot">
      <a class="readbtn" href="${href}">Read the report</a>
      <div class="fp-chips">${(r.topics || []).map(chip).join(' ')}</div>
    </div>
  </div>
  <a class="fp-cover" href="${href}" aria-label="${escAttr(`${r.title}: key figures`)}">
    <span class="fp-cover__no" aria-hidden="true">${esc(issueNo(r))}</span>
    <span class="fp-cover__label">Key figures</span>
    ${highlights ? `<ul>${highlights}</ul>` : ''}
  </a>
</section>`;
}

function fpCard(r) {
  const q = [r.number, r.title, r.subtitle, r.dek, ...(r.topics || [])].join(' ').toLowerCase();
  return `<article class="fp-card" style="--rc:${escAttr(coverColor(r))}" data-q="${escAttr(q)}">
  <div class="fp-card__band" aria-hidden="true">
    <span class="fp-card__no">${esc(issueNo(r))}</span>
    <span class="fp-card__topic">${esc((r.topics || [])[0] || '')}</span>
  </div>
  <div class="fp-card__body">
    <p class="fp-card__meta">№ ${esc(r.number)} · ${esc(monthYear(r.published))} · ${esc(String(r.readingTime))} min</p>
    <h3><a href="/reports/${escAttr(r.slug)}/">${esc(r.title)}</a></h3>
    <p>${esc(r.dek)}</p>
  </div>
</article>`;
}

function fpIndexRow(r) {
  return `<li style="--rc:${escAttr(coverColor(r))}">
  <span class="fp-idx__no">${esc(r.number)}</span>
  <span class="fp-idx__title"><a href="/reports/${escAttr(r.slug)}/">${esc(r.title)}</a>${r.subtitle ? `<small>${esc(r.subtitle)}</small>` : ''}</span>
  <span class="fp-idx__topics">${(r.topics || []).slice(0, 2).map(esc).join(' · ')}</span>
  <span class="fp-idx__date">${esc(longDate(r.published))}</span>
</li>`;
}

const libraryPageParts = ({ title, desc, pathname, current, body }) => ({
  headHtml: head({
    title,
    desc,
    path: pathname,
    css: ['/assets/platform.css'],
    jsonLd: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: `${site.name} ${site.property}`,
      url: site.siteUrl,
      description: site.description,
      publisher: { '@type': 'Organization', name: site.publisher },
    }),
  }),
  body: `${siteBar(current)}\n${body}\n${footer()}`,
  scripts: [],
});

const libraryPage = (opts) => page(libraryPageParts(opts));

// --- assets -----------------------------------------------------------------

/**
 * Copy assets/ into dist/assets/ under content-hashed names and return a map
 * from the source path to the published one.
 *
 * Without this, a returning reader can hold a week-old report.css alongside
 * today's HTML and a report's freshly-deployed theme.css — which is exactly
 * how the abstract lost its padding while keeping its border. Hashed names
 * make a mismatch impossible and let the files be cached indefinitely.
 */
function buildAssets() {
  const from = path.join(ROOT, 'assets');
  const map = {};
  if (!fs.existsSync(from)) return map;

  const out = path.join(DIST, 'assets');
  fs.mkdirSync(out, { recursive: true });

  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const buf = fs.readFileSync(path.join(from, entry.name));
    const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
    const ext = path.extname(entry.name);
    const hashed = `${path.basename(entry.name, ext)}.${hash}${ext}`;
    fs.writeFileSync(path.join(out, hashed), buf);
    map[`/assets/${entry.name}`] = `/assets/${hashed}`;
  }
  return map;
}

// --- pages ------------------------------------------------------------------

function buildHome(reports) {
  const [lead, ...rest] = reports;
  const featured = rest.slice(0, site.homeFeatured);
  const topics = topicIndex(reports);
  const popularTopics = [...topics]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, 20);
  const recentIndex = reports.slice(0, 15);
  const firstYear = reports.length ? reports[reports.length - 1].published.slice(0, 4) : '';

  const tiles = popularTopics.map(topicTile).join('');

  const body = `<header class="fp-head">
  <div class="fp-wrap">
    <div class="fp-topline">
      <span>${esc(site.name)} · ${esc(site.tagline)}</span>
      ${lead ? `<span>Latest № ${esc(lead.number)} · ${esc(longDate(lead.published))}</span>` : ''}
    </div>
    <h1 class="fp-title">Digital Reports</h1>
    <div class="fp-strap">
      <p>${esc(site.description)}</p>
      <dl class="fp-stats">
        <div><dt>Reports</dt><dd>${reports.length}</dd></div>
        <div><dt>Topics</dt><dd>${topics.length}</dd></div>
        ${firstYear ? `<div><dt>Since</dt><dd>${esc(firstYear)}</dd></div>` : ''}
      </dl>
    </div>
  </div>
</header>
<main class="fp" id="main">
  ${
    lead
      ? fpLead(lead)
      : `<div class="empty">No reports published yet. Add one with <code>npm run new</code>.</div>`
  }

  ${
    featured.length
      ? `<section class="fp-band">
    <h2 class="fp-band__title"><span>Recent reports</span><a href="/reports/">All ${reports.length} reports →</a></h2>
    <div class="fp-grid">${featured.map(fpCard).join('\n')}</div>
  </section>`
      : ''
  }

  ${
    popularTopics.length
      ? `<section class="fp-band">
    <h2 class="fp-band__title"><span>Popular topics</span><a href="/topics/">All ${topics.length} topics →</a></h2>
    <div class="fp-topics">${tiles}</div>
  </section>`
      : ''
  }

  ${
    recentIndex.length
      ? `<section class="fp-band">
    <h2 class="fp-band__title"><span>Latest ${recentIndex.length} reports</span><a href="/reports/">Browse all ${reports.length} reports →</a></h2>
    <ol class="fp-idx">${recentIndex.map(fpIndexRow).join('\n')}</ol>
    ${reports.length > recentIndex.length ? `<p class="fp-more"><a href="/reports/">View all ${reports.length} reports (25 per section) →</a></p>` : ''}
  </section>`
      : ''
  }

  <section class="fp-band fp-about">
    <h2 class="fp-band__title"><span>About the series</span></h2>
    <div class="fp-about__cols">
      <p>${esc(site.name)} ${esc(site.property)} are web-native research reports: read in the browser, with live data visuals, source links on every quantitative claim, and a full citation on every page.</p>
      <p>Citable PDF editions of the underlying research are held in the <a href="${escAttr(site.archive.url)}" rel="noopener" target="_blank">${esc(site.archive.label)}</a>, indexed for Google Scholar. <a href="/about/">More about the series →</a></p>
    </div>
  </section>
</main>`;

  write('index.html', libraryPage({
    title: `${site.name} ${site.property}`,
    desc: site.description,
    pathname: '/',
    current: '/',
    body,
  }));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Progressive enhancement for /reports/: a covers/list view switch, live text
// filter across all reports, and 25-report windowed sections with top & bottom
// section navigation. Without JavaScript the page remains readable.
const REPORTS_SCRIPT = `<script>
(function () {
  var PAGE_SIZE = 25;
  var main = document.getElementById('main');
  var input = document.getElementById('fp-filter');
  var out = document.getElementById('fp-filter-count');
  var none = document.getElementById('fp-none');
  var pagers = [].slice.call(document.querySelectorAll('[data-pager]'));
  var cards = [].slice.call(main.querySelectorAll('.fp-card'));
  var bands = [].slice.call(main.querySelectorAll('[data-band]'));
  var view = 'covers';
  var currentSection = 1;
  try { view = localStorage.getItem('hh-reports-view') || 'covers'; } catch (e) {}
  try {
    var qs = new URLSearchParams(window.location.search);
    var p = parseInt(qs.get('section') || qs.get('page') || '1', 10);
    if (p > 0) currentSection = p;
  } catch (e) {}

  function setView(v) {
    view = v === 'list' ? 'list' : 'covers';
    main.classList.toggle('fp--list', view === 'list');
    [].forEach.call(document.querySelectorAll('[data-view]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === view));
    });
    try { localStorage.setItem('hh-reports-view', view); } catch (e) {}
  }

  function syncUrl(sec, totalSections) {
    try {
      var url = new URL(window.location.href);
      if (sec <= 1 || totalSections <= 1) {
        url.searchParams.delete('section');
        url.searchParams.delete('page');
      } else {
        url.searchParams.set('section', String(sec));
        url.searchParams.delete('page');
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function renderPagers(total, totalSections, startIdx, endIdx) {
    pagers.forEach(function (nav) {
      if (totalSections <= 1) {
        nav.hidden = true;
        nav.innerHTML = '';
        return;
      }
      nav.hidden = false;
      var rangeText = 'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total + ' reports · Section ' + currentSection + ' of ' + totalSections;
      var html = '<div class="fp-pager__meta">' + rangeText + '</div><div class="fp-pager__btns">';
      html += '<button type="button" class="fp-pager__btn" data-go="' + (currentSection - 1) + '"' + (currentSection <= 1 ? ' disabled' : '') + '>← Prev</button>';
      for (var i = 1; i <= totalSections; i++) {
        var rStart = (i - 1) * PAGE_SIZE + 1;
        var rEnd = Math.min(total, i * PAGE_SIZE);
        html += '<button type="button" class="fp-pager__btn' + (i === currentSection ? ' is-current' : '') + '" data-go="' + i + '" aria-label="Section ' + i + ' (reports ' + rStart + ' to ' + rEnd + ')"' + (i === currentSection ? ' aria-current="page"' : '') + '>Section ' + i + ' <small>' + rStart + '–' + rEnd + '</small></button>';
      }
      html += '<button type="button" class="fp-pager__btn" data-go="' + (currentSection + 1) + '"' + (currentSection >= totalSections ? ' disabled' : '') + '>Next →</button>';
      html += '</div>';
      nav.innerHTML = html;
      [].forEach.call(nav.querySelectorAll('[data-go]'), function (btn) {
        btn.addEventListener('click', function () {
          var target = parseInt(btn.getAttribute('data-go'), 10);
          if (target >= 1 && target <= totalSections && target !== currentSection) {
            currentSection = target;
            render(true);
          }
        });
      });
    });
  }

  function render(shouldScroll) {
    var terms = input.value.toLowerCase().trim().split(/\\s+/).filter(Boolean);
    var matched = [];
    cards.forEach(function (c) {
      var q = c.getAttribute('data-q');
      var ok = terms.every(function (t) { return q.indexOf(t) !== -1; });
      if (ok) matched.push(c);
      c.hidden = true;
      c.style.display = 'none';
    });

    var total = matched.length;
    var totalSections = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentSection > totalSections) currentSection = totalSections;
    if (currentSection < 1) currentSection = 1;

    var startIdx = (currentSection - 1) * PAGE_SIZE;
    var endIdx = Math.min(total, startIdx + PAGE_SIZE);
    for (var i = startIdx; i < endIdx; i++) {
      matched[i].hidden = false;
      matched[i].style.display = '';
    }

    bands.forEach(function (b) {
      var n = b.querySelectorAll('.fp-card:not([hidden])').length;
      b.hidden = n === 0;
      b.style.display = n === 0 ? 'none' : '';
      b.querySelector('.fp-band__count').textContent = n + (n === 1 ? ' report' : ' reports');
    });

    if (terms.length) {
      out.textContent = total + ' matching of ' + cards.length + ' reports';
    } else {
      out.textContent = (total ? (startIdx + 1) + '–' + endIdx + ' of ' : '') + cards.length + ' reports';
    }
    none.hidden = total !== 0;
    renderPagers(total, totalSections, startIdx, endIdx);
    syncUrl(currentSection, totalSections);

    if (shouldScroll) {
      var tools = document.querySelector('.fp-tools');
      if (tools && tools.scrollIntoView) {
        tools.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  document.querySelector('.fp-tools').hidden = false;
  [].forEach.call(document.querySelectorAll('[data-view]'), function (b) {
    b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
  });
  input.addEventListener('input', function () {
    currentSection = 1;
    render(false);
  });
  setView(view);
  render(false);
})();
</script>`;

function buildReportIndex(reports) {
  const topics = topicIndex(reports);
  const byMonth = new Map();
  for (const r of reports) {
    const key = r.published.slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(r);
  }

  const bands = [...byMonth.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, list]) => {
      const [y, m] = key.split('-');
      return `<section class="fp-band" data-band>
    <h2 class="fp-band__title"><span>${esc(MONTHS[Number(m) - 1])} ${esc(y)}</span><span class="fp-band__count">${plural(list.length, 'report')}</span></h2>
    <div class="fp-grid">${list.map(fpCard).join('\n')}</div>
  </section>`;
    })
    .join('\n\n  ');

  const body = `${fpNameplate({
    section: 'The series',
    title: 'Reports',
    strap: 'Every digital report published to date, newest first — 25 reports per section, each in the colour of its own masthead.',
    stats: seriesStats(reports, topics),
  })}
<main class="fp" id="main">
  <div class="fp-tools" hidden>
    <label class="fp-filter"><span>Filter</span><input id="fp-filter" type="search" placeholder="Title, topic or number" autocomplete="off"></label>
    <span class="fp-tools__count" id="fp-filter-count" aria-live="polite"></span>
    <div class="fp-views" role="group" aria-label="View">
      <button type="button" data-view="covers" aria-pressed="true">Covers</button>
      <button type="button" data-view="list" aria-pressed="false">List</button>
    </div>
  </div>
  <nav class="fp-pager fp-pager--top" data-pager aria-label="Report sections" hidden></nav>
  ${bands || '<div class="empty">No reports published yet.</div>'}
  <p class="fp-none" id="fp-none" hidden>No reports match that filter.</p>
  <nav class="fp-pager fp-pager--bottom" data-pager aria-label="Report sections" hidden></nav>
</main>`;

  write('reports/index.html', page({
    ...libraryPageParts({
      title: 'Reports',
      desc: 'Every H Heuristics digital report published to date.',
      pathname: '/reports/',
      current: '/reports/',
      body,
    }),
    scripts: [REPORTS_SCRIPT],
  }));
}

function topicIndex(reports) {
  const map = new Map();
  for (const r of reports) {
    for (const t of r.topics || []) {
      if (!map.has(t)) map.set(t, []);
      map.get(t).push(r);
    }
  }
  // Configured topics first, in configured order; anything new sorts after.
  return [...map.entries()].sort((a, b) => {
    const ia = site.topicOrder.indexOf(a[0]);
    const ib = site.topicOrder.indexOf(b[0]);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a[0].localeCompare(b[0]);
  });
}

function buildTopics(reports) {
  const topics = topicIndex(reports);
  const byPopularity = [...topics].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]),
  );
  const popularTopics = byPopularity.slice(0, 20);
  const remainingTopics = byPopularity.slice(20);
  const FEATURED_THEMES = 5;
  const PREVIEW = 2; // 1 lead card + 2 compact rows = 3 reports per theme (15 total)

  const sections = popularTopics
    .slice(0, FEATURED_THEMES)
    .map(([t, list]) => {
      const [latest, ...others] = list;
      const more = list.length - 1 - PREVIEW;
      return `<section class="fp-band" id="${escAttr(topicHref(t).split('/')[2])}">
    <h2 class="fp-band__title"><span>${esc(t)}</span><a href="${escAttr(topicHref(t))}">${plural(list.length, 'report')} →</a></h2>
    <div class="fp-split">
      ${fpCard(latest)}
      ${
        others.length
          ? `<div><ol class="fp-idx fp-idx--compact">${others.slice(0, PREVIEW).map(fpIndexRow).join('\n')}</ol>${
              more > 0 ? `<p class="fp-more"><a href="${escAttr(topicHref(t))}">and ${plural(more, 'more report')} in ${esc(t)} →</a></p>` : ''
            }</div>`
          : '<p class="fp-more">The first report in this theme.</p>'
      }
    </div>
  </section>`;
    })
    .join('\n\n  ');

  write('topics/index.html', libraryPage({
    title: 'Topics',
    desc: 'Browse the H Heuristics digital report series by topic.',
    pathname: '/topics/',
    current: '/topics/',
    body: `${fpNameplate({
      section: 'The series',
      title: 'Topics',
      strap: 'The core research themes running through the series. Most reports sit in more than one, so the themes overlap by design.',
      stats: [['Topics', topics.length], ['Reports', reports.length]],
    })}
<main class="fp" id="main">
  ${
    topics.length
      ? `<section class="fp-band">
    <h2 class="fp-band__title"><span>Popular topics</span><span class="fp-band__count">Top ${popularTopics.length} of ${topics.length} themes</span></h2>
    <div class="fp-topics">${popularTopics.map(topicTile).join('')}</div>
    ${
      remainingTopics.length
        ? `<details class="fp-details">
      <summary>Browse remaining ${remainingTopics.length} topics (${topics.length} total)</summary>
      <div class="fp-topics">${remainingTopics.map(topicTile).join('')}</div>
    </details>`
        : ''
    }
  </section>
  ${sections}`
      : '<div class="empty">No topics yet.</div>'
  }
</main>`,
  }));

  for (const [topic, list] of topics) {
    const href = topicHref(topic);
    const others = byPopularity.filter(([t]) => t !== topic).slice(0, 20);
    write(`${href.slice(1)}index.html`, libraryPage({
      title: topic,
      desc: `H Heuristics digital reports on ${topic.toLowerCase()}.`,
      pathname: href,
      current: '/topics/',
      body: `${fpNameplate({
        section: 'Topic',
        title: topic,
        strap: `${plural(list.length, 'report')} in this theme, newest first.`,
        stats: [['Reports', list.length], ['Latest', `№ ${issueNo(list[0])}`]],
      })}
<main class="fp" id="main">
  <section class="fp-band">
    <h2 class="fp-band__title"><span>${esc(topic)}</span><a href="/topics/">← All topics</a></h2>
    <div class="fp-grid">${list.map(fpCard).join('\n')}</div>
  </section>
  ${
    others.length
      ? `<section class="fp-band">
    <h2 class="fp-band__title"><span>Popular topics</span><a href="/topics/">All ${topics.length} topics →</a></h2>
    <div class="fp-topics">${others.map(topicTile).join('')}</div>
  </section>`
      : ''
  }
</main>`,
    }));
  }
}

const ABOUT_SCRIPT = `<script>
(function () {
  var PAGE_SIZE = 25;
  var list = document.getElementById('about-idx');
  if (!list) return;
  var rows = [].slice.call(list.querySelectorAll('li'));
  var pagers = [].slice.call(document.querySelectorAll('[data-about-pager]'));
  var countEl = document.getElementById('about-idx-count');
  var sectionBand = document.getElementById('published-so-far');
  var total = rows.length;
  var totalSections = Math.max(1, Math.ceil(total / PAGE_SIZE));
  var currentSection = 1;

  try {
    var qs = new URLSearchParams(window.location.search);
    var p = parseInt(qs.get('section') || qs.get('page') || '1', 10);
    if (p >= 1 && p <= totalSections) currentSection = p;
  } catch (e) {}

  function syncUrl(sec) {
    try {
      var url = new URL(window.location.href);
      if (sec <= 1 || totalSections <= 1) {
        url.searchParams.delete('section');
        url.searchParams.delete('page');
      } else {
        url.searchParams.set('section', String(sec));
        url.searchParams.delete('page');
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function renderPagers(startIdx, endIdx) {
    pagers.forEach(function (nav) {
      if (totalSections <= 1) {
        nav.hidden = true;
        nav.innerHTML = '';
        return;
      }
      nav.hidden = false;
      var rangeText = 'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total + ' reports · Section ' + currentSection + ' of ' + totalSections;
      var html = '<div class="fp-pager__meta">' + rangeText + '</div><div class="fp-pager__btns">';
      html += '<button type="button" class="fp-pager__btn" data-go="' + (currentSection - 1) + '"' + (currentSection <= 1 ? ' disabled' : '') + '>← Prev</button>';
      for (var i = 1; i <= totalSections; i++) {
        var rStart = (i - 1) * PAGE_SIZE + 1;
        var rEnd = Math.min(total, i * PAGE_SIZE);
        html += '<button type="button" class="fp-pager__btn' + (i === currentSection ? ' is-current' : '') + '" data-go="' + i + '" aria-label="Section ' + i + ' (reports ' + rStart + ' to ' + rEnd + ')"' + (i === currentSection ? ' aria-current="page"' : '') + '>Section ' + i + ' <small>' + rStart + '–' + rEnd + '</small></button>';
      }
      html += '<button type="button" class="fp-pager__btn" data-go="' + (currentSection + 1) + '"' + (currentSection >= totalSections ? ' disabled' : '') + '>Next →</button>';
      html += '</div>';
      nav.innerHTML = html;
      [].forEach.call(nav.querySelectorAll('[data-go]'), function (btn) {
        btn.addEventListener('click', function () {
          var target = parseInt(btn.getAttribute('data-go'), 10);
          if (target >= 1 && target <= totalSections && target !== currentSection) {
            currentSection = target;
            render(true);
          }
        });
      });
    });
  }

  function render(shouldScroll) {
    var startIdx = (currentSection - 1) * PAGE_SIZE;
    var endIdx = Math.min(total, startIdx + PAGE_SIZE);
    for (var i = 0; i < total; i++) {
      var show = i >= startIdx && i < endIdx;
      rows[i].hidden = !show;
      rows[i].style.display = show ? '' : 'none';
    }
    if (countEl) {
      countEl.textContent = (startIdx + 1) + '–' + endIdx + ' of ' + total + ' reports, newest first';
    }
    renderPagers(startIdx, endIdx);
    syncUrl(currentSection);
    if (shouldScroll && sectionBand && sectionBand.scrollIntoView) {
      sectionBand.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  render(false);
})();
</script>`;

function buildAbout(reports) {
  const topics = topicIndex(reports);
  const principles = [
    ['Built for the browser', 'Charts are live data visuals rather than pictures of charts: hover for values, switch layers and scenarios, and read the numbers off the figure.'],
    ['Sourced claim by claim', 'Every quantitative claim links to its primary source. Where a figure is a schematic or an illustrative scenario rather than a measurement, the caption says so.'],
    ['Citable and stable', 'Each report carries a number, a publication date and a citation line, and stays online at a stable address so it can be referenced like any working paper.'],
  ];

  const body = `${fpNameplate({
    section: 'About',
    title: 'About the series',
    strap: 'What these reports are, how they are made, and how to cite them.',
    stats: seriesStats(reports, topics),
  })}
<main class="fp" id="main">
  <section class="fp-band">
    <h2 class="fp-band__title"><span>What this is</span></h2>
    <div class="fp-about__cols fp-about__cols--lead">
      <p>${esc(site.name)} ${esc(site.property)} is an independent research series on systemic risk, climate resilience, development finance and the energy transition — the interlocking pressures that decide how well societies absorb the shocks now arriving together.</p>
      <p>The series is cumulative: earlier reports stay online at stable addresses, and the argument develops across them rather than restarting each time. Each report is a hybrid of long-form analysis and interactive dashboard, set in its own visual identity.</p>
    </div>
  </section>

  <section class="fp-band">
    <h2 class="fp-band__title"><span>How the reports are made</span></h2>
    <ol class="fp-principles">${principles
      .map(([h, p], i) => `<li><span class="fp-principles__no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`)
      .join('')}</ol>
    <div class="fp-about__cols">
      <p>The reports are syntheses and original analyses. They draw on institutional and peer-reviewed research — the IEA, IRENA, the IPCC, the World Bank, UNEP, the WHO and the WMO among others — on open datasets analysed for the report, and on primary reporting of country programmes.</p>
      <p>They are analytical rather than predictive. Projections are labelled as scenarios, data limits are stated alongside the findings they qualify, and the method behind each figure is set out in the report's own methods section.</p>
    </div>
  </section>

  <section class="fp-band">
    <h2 class="fp-band__title"><span>Citation and licence</span></h2>
    <div class="fp-about__cols">
      <p>Each report page carries a full citation line in its footer. Citable PDF editions of the underlying research are held in the <a href="${escAttr(site.archive.url)}" rel="noopener" target="_blank">${esc(site.archive.label)}</a>, where they are indexed for Google Scholar.</p>
      <p>Published under <a href="${escAttr(site.license.url)}" rel="license noopener" target="_blank">${esc(site.license.name)}</a>. Machine-readable metadata for the whole series is available at <a href="/reports.json">/reports.json</a>, and updates at <a href="/feed.xml">/feed.xml</a>.</p>
    </div>
  </section>

  <section class="fp-band">
    <h2 class="fp-band__title"><span>Contact</span></h2>
    <p class="fp-contact">${esc(site.author)} — <a href="mailto:${escAttr(site.email)}">${esc(site.email)}</a></p>
  </section>

  ${
    reports.length
      ? `<section class="fp-band" id="published-so-far">
    <h2 class="fp-band__title"><span>Published so far</span><span class="fp-band__count" id="about-idx-count">${plural(reports.length, 'report')}, newest first</span></h2>
    <nav class="fp-pager fp-pager--top" data-about-pager aria-label="Published report sections" hidden></nav>
    <ol class="fp-idx" id="about-idx">${reports.map(fpIndexRow).join('\n')}</ol>
    <nav class="fp-pager fp-pager--bottom" data-about-pager aria-label="Published report sections" hidden></nav>
  </section>`
      : ''
  }
</main>`;

  write('about/index.html', page({
    ...libraryPageParts({
      title: 'About',
      desc: 'About the H Heuristics digital report series — method, citation and licence.',
      pathname: '/about/',
      current: '/about/',
      body,
    }),
    scripts: [ABOUT_SCRIPT],
  }));
}

function build404() {
  write('404.html', libraryPage({
    title: 'Not found',
    desc: 'That page does not exist.',
    pathname: '/404.html',
    current: '',
    body: `${fpNameplate({
      section: 'Error 404',
      title: 'Page not found',
      strap: 'That address does not match a report in this series.',
    })}
<main class="fp" id="main">
  <section class="fp-band">
    <p><a class="readbtn" href="/reports/">Browse all reports</a></p>
  </section>
</main>`,
  }));
}

// --- machine-readable outputs ------------------------------------------------

function buildFeeds(reports) {
  const now = new Date().toUTCString();

  const items = reports
    .map((r) => {
      const url = `${site.siteUrl}/reports/${r.slug}/`;
      return `  <item>
    <title>${esc(r.title)}</title>
    <link>${esc(url)}</link>
    <guid isPermaLink="true">${esc(url)}</guid>
    <pubDate>${new Date(`${r.published}T09:00:00Z`).toUTCString()}</pubDate>
    <dc:creator>${esc(r.author || site.author)}</dc:creator>
    <description>${esc(r.dek)}</description>
${
  (r.abstract || []).length
    ? `    <content:encoded><![CDATA[${(r.abstract || [])
        .map((p) => `<p>${p}</p>`)
        .join('')}]]></content:encoded>\n`
    : ''
}    ${(r.topics || []).map((t) => `<category>${esc(t)}</category>`).join('\n    ')}
  </item>`;
    })
    .join('\n');

  write(
    'feed.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>${esc(site.name)} ${esc(site.property)}</title>
  <link>${esc(site.siteUrl)}/</link>
  <atom:link href="${esc(site.siteUrl)}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>${esc(site.description)}</description>
  <language>${esc(site.language)}</language>
  <lastBuildDate>${now}</lastBuildDate>
${items}
</channel>
</rss>
`,
  );

  const urls = [
    { loc: `${site.siteUrl}/`, pri: '1.0' },
    { loc: `${site.siteUrl}/reports/`, pri: '0.9' },
    { loc: `${site.siteUrl}/topics/`, pri: '0.6' },
    { loc: `${site.siteUrl}/about/`, pri: '0.5' },
    ...topicIndex(reports).map(([t]) => ({ loc: site.siteUrl + topicHref(t), pri: '0.5' })),
    ...reports.map((r) => ({
      loc: `${site.siteUrl}/reports/${r.slug}/`,
      pri: '0.9',
      lastmod: r.updated || r.published,
    })),
  ];

  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.pri}</priority></url>`,
  )
  .join('\n')}
</urlset>
`,
  );

  write(
    'reports.json',
    JSON.stringify(
      {
        series: `${site.name} ${site.property}`,
        url: `${site.siteUrl}/`,
        license: site.license.url,
        generated: new Date().toISOString(),
        count: reports.length,
        reports: reports.map((r) => ({
          number: r.number,
          slug: r.slug,
          title: r.title,
          subtitle: r.subtitle,
          dek: r.dek,
          abstract: r.abstract || [],
          url: `${site.siteUrl}/reports/${r.slug}/`,
          author: r.author || site.author,
          institution: r.institution || site.publisher,
          published: r.published,
          updated: r.updated || r.published,
          topics: r.topics || [],
          keywords: r.keywords || [],
          jel: r.jel || null,
          readingTime: r.readingTime,
          license: site.license.url,
        })),
      },
      null,
      2,
    ),
  );

  write(
    'llms.txt',
    `# ${site.name} ${site.property}\n\n` +
      `> ${site.description}\n\n` +
      `- Canonical Site: ${site.siteUrl}/\n` +
      `- Author & Founder: ${site.author} (${site.publisher})\n` +
      `- Machine-Readable Index: ${site.siteUrl}/reports.json\n` +
      `- RSS Feed: ${site.siteUrl}/feed.xml\n` +
      `- Total Published Reports: ${reports.length}\n\n` +
      `## Flagship & Recent Digital Reports\n\n` +
      reports
        .slice(0, 60)
        .map(
          (r) =>
            `- [${r.title} (${r.number})](${site.siteUrl}/reports/${r.slug}/): ${r.dek}`,
        )
        .join('\n') +
      `\n`,
  );

  write(
    'robots.txt',
    isProduction
      ? `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`
      : 'User-agent: *\nDisallow: /\n',
  );

  // Shared assets carry a content hash, so they can be cached indefinitely.
  // Everything under /reports/ — the pages themselves and each report's own
  // theme.css and charts.js — is unhashed and must revalidate, or a reader
  // ends up pairing a stale stylesheet with fresh markup.
  write(
    '_headers',
    `/assets/*
  Cache-Control: public, max-age=31536000, immutable

/reports/*
  Cache-Control: public, max-age=0, must-revalidate

/reports.json
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=3600

/llms.txt
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=3600

/feed.xml
  Cache-Control: public, max-age=3600

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
`,
  );
}

// --- run ---------------------------------------------------------------------

function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  const reports = loadReports();

  copyDir(path.join(ROOT, 'public'), DIST);
  setAssets(buildAssets());

  for (const r of reports) {
    write(`reports/${r.slug}/index.html`, reportShell(r, r.body));

    // Everything else in the report directory travels with it — charts.js,
    // and any images or data files a particular report needs.
    for (const entry of fs.readdirSync(r.dir, { withFileTypes: true })) {
      if (entry.name === 'report.json' || entry.name === 'body.html') continue;
      const src = path.join(r.dir, entry.name);
      const dst = path.join(DIST, 'reports', r.slug, entry.name);
      if (entry.isDirectory()) copyDir(src, dst);
      else fs.copyFileSync(src, dst);
    }
  }

  buildHome(reports);
  buildReportIndex(reports);
  buildTopics(reports);
  buildAbout(reports);
  build404();
  buildFeeds(reports);

  console.log(`✓ built ${reports.length} report${reports.length === 1 ? '' : 's'} → dist/`);
  console.log(`  origin: ${site.siteUrl}${isProduction ? '' : '  (preview — noindex)'}`);
  for (const r of reports) console.log(`  · ${r.number}  /reports/${r.slug}/`);
}

main();
