#!/usr/bin/env python3
"""Generate polished H Heuristics editorial page.html + theme.css for reports."""
import os, re, json, html

BASE = "/Users/hunterhughes/Downloads/H Heuristics research reports/digital_reports_repo/reports"

PALETTES = {
    "global-climate-adaptation-architecture": {
        "name": "Deep Spruce & Amber-Gold",
        "bg950": "#101e1c", "bg900": "#172d29", "bg800": "#21403a",
        "acc1": "#38b2ac", "acc1_dark": "#237873", "acc1_soft": "#e6f7f6",
        "acc2": "#d69e2e", "acc2_soft": "#fdf6e7",
        "series": "Climate Adaptation & Resilience",
        "tag": "ADAPTATION ARCHITECTURE · 2026–2075",
        "pills": ["Climate Adaptation", "Triple-Dividend Valuation", "Parametric Finance", "Adaptive Capital", "Resilient Governance"],
        "pages": "23-PAGE EDITION"
    },
    "global-clean-economic-convergence-outlook-2100": {
        "name": "Deep Emerald & Warm Copper",
        "bg950": "#0f2018", "bg900": "#173124", "bg800": "#224634",
        "acc1": "#34d399", "acc1_dark": "#0f7651", "acc1_soft": "#e8faf2",
        "acc2": "#d97706", "acc2_soft": "#fef3e2",
        "series": "Clean Economic Convergence",
        "tag": "CLEAN CONVERGENCE OUTLOOK · 2026–2100",
        "pills": ["Clean Economic Convergence", "Wright's Law Deflation", "WACC Compression", "Leapfrog Industry", "2100 Outlook"],
        "pages": "22-PAGE EDITION"
    },
    "global-emerging-economy-convergence-outlook": {
        "name": "Midnight Sapphire & Terracotta",
        "bg950": "#0f172a", "bg900": "#172542", "bg800": "#22365e",
        "acc1": "#60a5fa", "acc1_dark": "#1d4ed8", "acc1_soft": "#eff6ff",
        "acc2": "#e07a5f", "acc2_soft": "#fdf1ed",
        "series": "Global Macroeconomic Convergence",
        "tag": "EMERGING ECONOMIES · 2026–2075",
        "pills": ["Emerging Economy Convergence", "Structural Transformation", "Factor Reallocation", "Trade & Capital Flows", "Institutional Capability"],
        "pages": "20-PAGE EDITION"
    },
    "reducing-global-systemic-vulnerability": {
        "name": "Smoked Burgundy & Champagne Gold",
        "bg950": "#211118", "bg900": "#331a25", "bg800": "#4a2636",
        "acc1": "#e5a955", "acc1_dark": "#9a6719", "acc1_soft": "#fdf6ea",
        "acc2": "#d96b83", "acc2_soft": "#fceef2",
        "series": "Systemic Risk & Polycrisis Resilience",
        "tag": "SYSTEMIC VULNERABILITY · 2026–2075",
        "pills": ["Systemic Vulnerability", "Production Networks", "Financial Contagion", "Modular Buffering", "Adaptive Governance"],
        "pages": "20-PAGE EDITION"
    },
    "global-diffusion-of-innovation-outlook-2100": {
        "name": "Obsidian Indigo & Cyan-Teal",
        "bg950": "#141229", "bg900": "#201d40", "bg800": "#2f2b5c",
        "acc1": "#818cf8", "acc1_dark": "#4338ca", "acc1_soft": "#eef2ff",
        "acc2": "#2dd4bf", "acc2_soft": "#e6fcf9",
        "series": "Innovation & Technology Diffusion",
        "tag": "INNOVATION DIFFUSION · 2026–2100",
        "pills": ["Innovation Diffusion", "Intensive-Margin Absorption", "General-Purpose Technologies", "Cognitive Human Capital", "Frontier TFP"],
        "pages": "20-PAGE EDITION"
    },
    "global-productivity-multiplier-digital-infrastructure-ai": {
        "name": "Slate Charcoal & Electric Cyan",
        "bg950": "#111820", "bg900": "#1b2633", "bg800": "#27374a",
        "acc1": "#38bdf8", "acc1_dark": "#0369a1", "acc1_soft": "#e8f6fe",
        "acc2": "#a78bfa", "acc2_soft": "#f3effe",
        "series": "Digital Infrastructure & AI Economics",
        "tag": "DIGITAL & AI MULTIPLIERS · 2026–2075",
        "pills": ["Digital Infrastructure", "AI Productivity Multiplier", "Productivity J-Curve", "Intangible Capital", "Digital Public Infrastructure"],
        "pages": "21-PAGE EDITION"
    },
    "global-clean-cooking-transition-human-development": {
        "name": "Smoked Espresso & Sage-Olive",
        "bg950": "#1f1712", "bg900": "#31241c", "bg800": "#493629",
        "acc1": "#a3c948", "acc1_dark": "#5c7a19", "acc1_soft": "#f2f8e4",
        "acc2": "#d9735d", "acc2_soft": "#fceee9",
        "series": "Clean Energy & Human Development",
        "tag": "CLEAN COOKING TRANSITION · 2026–2075",
        "pills": ["Clean Cooking Transition", "Household Air Pollution", "Time-Poverty Dividend", "Solar e-Cooking", "Human Development"],
        "pages": "20-PAGE EDITION"
    },
    "economic-diffusion": {
        "name": "Deep Plum-Slate & Burnished Gold",
        "bg950": "#1a1423", "bg900": "#281f36", "bg800": "#3a2d4f",
        "acc1": "#d4a353", "acc1_dark": "#8c641d", "acc1_soft": "#fbf5e8",
        "acc2": "#c084fc", "acc2_soft": "#f6edff",
        "series": "Economic Diffusion & Convergence",
        "tag": "CAPABILITY DIFFUSION · 2026–2100",
        "pills": ["Economic Diffusion", "Absorptive Capacity", "Cross-Border Transmission", "Global Value Chains", "Economic Convergence"],
        "pages": "20-PAGE EDITION"
    },
    "future-of-digital-connectivity-global-development-convergence": {
        "name": "Arctic Navy & Coral-Amber",
        "bg950": "#0d1b2a", "bg900": "#1b263b", "bg800": "#293a54",
        "acc1": "#4ea8de", "acc1_dark": "#1a659e", "acc1_soft": "#eaf5fc",
        "acc2": "#e07a5f", "acc2_soft": "#fdf1ed",
        "series": "Digital Connectivity & Development",
        "tag": "DIGITAL CONNECTIVITY · 2026–2075",
        "pills": ["Digital Connectivity", "Subsea Fiber & LEO", "Usage Gap", "Digital Public Infrastructure", "Catch-Up Growth"],
        "pages": "20-PAGE EDITION"
    },
}

def make_theme_css(p):
    return f"""/* H Heuristics Digital Report — {p['name']} */
:root {{
  --hh-bg-950: {p['bg950']};
  --hh-bg-900: {p['bg900']};
  --hh-bg-800: {p['bg800']};
  --hh-acc1: {p['acc1']};
  --hh-acc1-dark: {p['acc1_dark']};
  --hh-acc1-soft: {p['acc1_soft']};
  --hh-acc2: {p['acc2']};
  --hh-acc2-soft: {p['acc2_soft']};

  --hh-paper: #faf9f6;
  --hh-surface: #ffffff;
  --hh-tint: #f3f1ec;
  --hh-border: #e4dfd7;
  --hh-border-strong: #cfc7bc;
  --hh-ink: #1c1917;
  --hh-ink-soft: #44403c;
  --hh-muted: #6b655e;

  --font-serif: Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif;
  --font-sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --max-w: 1200px;
  --shadow-card: 0 10px 28px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.05);
  --shadow-float: 0 22px 48px rgba(15, 23, 42, 0.22), 0 4px 12px rgba(15, 23, 42, 0.12);
}}

*, *::before, *::after {{ box-sizing: border-box; }}
html {{ scroll-behavior: smooth; background: var(--hh-paper); color: var(--hh-ink); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }}
body {{ margin: 0; padding: 0; background: var(--hh-paper); color: var(--hh-ink); line-height: 1.72; font-size: 16px; overflow-x: hidden; }}
a {{ color: var(--hh-acc1-dark); text-decoration: none; transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease; }}
a:hover {{ color: var(--hh-acc2); }}

/* Topbar */
.hh-topbar {{
  position: sticky; top: 0; z-index: 60;
  background: color-mix(in srgb, var(--hh-bg-950) 96%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid color-mix(in srgb, var(--hh-acc1) 28%, transparent);
}}
.hh-topbar__inner {{
  max-width: var(--max-w); margin: 0 auto; padding: 14px 28px;
  display: flex; align-items: center; justify-content: space-between; gap: 20px;
}}
.hh-brand {{ display: flex; flex-direction: column; line-height: 1.15; }}
.hh-brand__eyebrow {{ font-size: 11px; letter-spacing: 0.2em; font-weight: 700; color: #f8fafc; }}
.hh-brand__sub {{ font-family: var(--font-serif); font-style: italic; font-size: 13px; color: var(--hh-acc1); margin-top: 2px; }}
.hh-nav {{ display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }}
.hh-nav a {{ font-size: 13.5px; color: rgba(248, 250, 252, 0.82); font-weight: 500; }}
.hh-nav a:hover {{ color: #ffffff; }}
.hh-nav a.is-pill {{
  padding: 5px 12px; border-radius: 6px;
  background: color-mix(in srgb, var(--hh-acc1) 16%, transparent);
  border: 1px solid color-mix(in srgb, var(--hh-acc1) 42%, transparent);
  color: #ffffff;
}}

/* Hero */
.hh-hero {{
  position: relative; overflow: hidden;
  background: linear-gradient(135deg, var(--hh-bg-950) 0%, var(--hh-bg-900) 56%, var(--hh-bg-800) 100%);
  color: #f8fafc;
  border-bottom: 3px solid var(--hh-acc1);
}}
.hh-hero__art {{
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; opacity: 0.85;
}}
.hh-hero__inner {{
  position: relative; z-index: 2;
  max-width: var(--max-w); margin: 0 auto;
  padding: 52px 28px 68px 28px;
}}
.hh-breadcrumb {{
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  font-size: 12.5px; color: rgba(248, 250, 252, 0.72); margin-bottom: 14px;
}}
.hh-breadcrumb a {{ color: var(--hh-acc1); text-decoration: underline; text-underline-offset: 3px; }}
.hh-kicker {{
  font-size: 11.5px; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--hh-acc1); font-weight: 700; margin-bottom: 12px;
}}
.hh-hero h1 {{
  font-family: var(--font-serif); font-size: clamp(2rem, 3.8vw, 3.05rem);
  line-height: 1.13; font-weight: 700; margin: 0 0 16px 0; max-width: 920px; color: #ffffff;
}}
.hh-hero__sub {{
  font-family: var(--font-serif); font-style: italic; font-size: clamp(1.08rem, 1.7vw, 1.32rem);
  line-height: 1.48; color: rgba(248, 250, 252, 0.88); margin: 0 0 20px 0; max-width: 820px;
}}
.hh-hero__author {{ font-size: 14px; color: rgba(248, 250, 252, 0.82); margin-bottom: 22px; }}
.hh-hero__author strong {{ color: #ffffff; }}
.hh-hero__pills {{ display: flex; flex-wrap: wrap; gap: 8px; }}
.hh-pill {{
  display: inline-block; padding: 5px 13px; border-radius: 999px;
  font-size: 12px; font-weight: 500; color: rgba(248, 250, 252, 0.92);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid color-mix(in srgb, var(--hh-acc1) 42%, transparent);
}}

/* Two-column editorial shell */
.hh-shell {{
  max-width: var(--max-w); margin: 0 auto;
  padding: 0 28px 72px 28px;
  display: grid; grid-template-columns: 310px minmax(0, 1fr); gap: 44px;
  align-items: start;
}}

/* Left Floating Cover Card */
.hh-rail {{ position: relative; margin-top: -46px; z-index: 10; }}
.hh-cover-card {{
  background: var(--hh-surface);
  border: 1px solid var(--hh-border);
  border-radius: 14px;
  padding: 18px 20px 22px 20px;
  box-shadow: var(--shadow-float);
}}
.hh-cover-card__top {{
  background: linear-gradient(135deg, var(--hh-bg-950), var(--hh-bg-800));
  color: #ffffff; border-radius: 9px; padding: 14px 16px;
  font-size: 11px; letter-spacing: 0.16em; font-weight: 700; text-transform: uppercase;
  border-bottom: 2px solid var(--hh-acc1);
  margin-bottom: 14px;
}}
.hh-cover-card__tag {{
  font-size: 10.5px; letter-spacing: 0.13em; font-weight: 700; text-transform: uppercase;
  color: var(--hh-acc2); margin-bottom: 14px; line-height: 1.4;
}}
.hh-pdf-actions {{
  display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px;
}}
.hh-btn-pdf {{
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; padding: 11px 16px; border-radius: 6px;
  font-size: 14px; font-weight: 600; text-align: center; text-decoration: none;
  transition: transform 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
}}
.hh-btn-pdf--primary {{
  background: var(--hh-bg-900); color: #ffffff; border: 1px solid var(--hh-bg-900);
}}
.hh-btn-pdf--primary:hover {{
  background: var(--hh-bg-800); color: #ffffff; transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
}}
.hh-btn-pdf--secondary {{
  background: #ffffff; color: var(--hh-bg-900); border: 1px solid var(--hh-border-strong);
}}
.hh-btn-pdf--secondary:hover {{
  border-color: var(--hh-bg-900); background: var(--hh-tint); color: var(--hh-bg-950);
}}
.hh-cover-card__title {{
  font-family: var(--font-serif); font-size: 1.08rem; line-height: 1.32;
  margin: 0 0 8px 0; color: var(--hh-ink);
}}
.hh-cover-card__sub {{
  font-size: 12.5px; line-height: 1.5; color: var(--hh-acc1-dark);
  margin: 0 0 16px 0; padding-bottom: 14px; border-bottom: 1px solid var(--hh-border);
}}
.hh-cover-meta {{
  display: grid; grid-template-columns: 78px 1fr; gap: 8px 10px;
  margin: 0; font-size: 12.5px; line-height: 1.45;
}}
.hh-cover-meta dt {{ color: var(--hh-muted); font-weight: 500; }}
.hh-cover-meta dd {{ margin: 0; color: var(--hh-ink-soft); word-break: break-word; }}
.hh-cover-meta dd a {{ color: var(--hh-acc1-dark); font-family: var(--font-mono); font-size: 11.5px; }}

/* Right Main Column */
.hh-main {{ padding-top: 34px; }}
.hh-section {{ margin-bottom: 34px; }}
.hh-section__eyebrow {{
  font-size: 11.5px; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--hh-acc2); font-weight: 700; margin-bottom: 6px;
}}
.hh-section h2 {{
  font-family: var(--font-serif); font-size: 1.85rem; line-height: 1.2;
  margin: 0 0 18px 0; padding-bottom: 12px;
  border-bottom: 2px solid var(--hh-ink); color: var(--hh-ink);
}}
.hh-section h3 {{
  font-family: var(--font-serif); font-size: 1.28rem; line-height: 1.3;
  margin: 26px 0 12px 0; color: var(--hh-ink);
}}
.hh-section p {{ margin: 0 0 16px 0; color: var(--hh-ink-soft); font-size: 16px; }}

.hh-findings {{
  background: var(--hh-surface);
  border: 1px solid var(--hh-border);
  border-left: 4px solid var(--hh-acc1-dark);
  border-radius: 10px;
  padding: 22px 26px;
  box-shadow: var(--shadow-card);
  margin: 24px 0;
}}
.hh-findings h3 {{ margin-top: 0; font-size: 1.15rem; }}
.hh-findings ul, .hh-findings ol {{ margin: 10px 0 0 0; padding-left: 20px; }}
.hh-findings li {{ margin-bottom: 10px; color: var(--hh-ink-soft); font-size: 15px; line-height: 1.62; }}
.hh-findings li:last-child {{ margin-bottom: 0; }}

.hh-cite {{
  background: var(--hh-tint);
  border: 1px solid var(--hh-border);
  border-radius: 10px;
  padding: 18px 22px;
  font-size: 14px; color: var(--hh-ink-soft);
}}
.hh-cite__label {{
  font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
  font-weight: 700; color: var(--hh-muted); margin-bottom: 6px;
}}
.hh-cite code {{ font-family: var(--font-mono); font-size: 12.5px; color: var(--hh-acc1-dark); }}

/* Footer */
.hh-footer {{
  border-top: 1px solid var(--hh-border);
  background: var(--hh-surface);
  padding: 24px 28px; font-size: 13.5px; color: var(--hh-muted);
}}
.hh-footer__inner {{
  max-width: var(--max-w); margin: 0 auto;
  display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
}}

@media (max-width: 920px) {{
  .hh-shell {{ grid-template-columns: 1fr; gap: 28px; }}
  .hh-rail {{ margin-top: -28px; }}
  .hh-main {{ padding-top: 8px; }}
}}
"""

def extract_sections(body_html, dek):
    # Remove the top button div if present
    cleaned = re.sub(r'^\s*<div[^>]*>.*?Download PDF.*?</div>\s*', '', body_html, count=1, flags=re.S)
    # Remove any duplicate DOI line if present
    cleaned = re.sub(r'<p[^>]*>\s*<strong>DOI:</strong>.*?</p>', '', cleaned, flags=re.S)
    # Extract paragraphs before Key Contributions or lists
    # Split into abstract html and findings html
    m_ul = re.search(r'(<h2[^>]*>.*?Key Contributions.*?</h2>\s*<ul.*?</ul>)', cleaned, re.S | re.I)
    findings_html = ""
    if m_ul:
        findings_html = m_ul.group(1)
        findings_html = re.sub(r'<h2[^>]*>(.*?)</h2>', r'<h3>\1</h3>', findings_html, flags=re.S)
        abstract_part = cleaned[:m_ul.start()] + cleaned[m_ul.end():]
    else:
        abstract_part = cleaned

    # Clean out redundant Abstract heading and Monograph Structure heading
    abstract_part = re.sub(r'<h2[^>]*>\s*Abstract\s*</h2>', '', abstract_part, flags=re.I)
    abstract_part = re.sub(r'<h2[^>]*>\s*Monograph Structure\s*</h2>.*$', '', abstract_part, flags=re.S | re.I)
    abstract_part = abstract_part.strip()
    if not abstract_part and dek:
        abstract_part = f"<p>{html.escape(dek)}</p>"
    return abstract_part, findings_html

def build_page_html(slug, rj, p, abstract_html, findings_html):
    num = rj.get("number", "")
    title = rj.get("title", "")
    subtitle = rj.get("subtitle", "")
    doi = rj.get("doi", "")
    jel = rj.get("jel", "")
    if isinstance(jel, list):
        jel = ", ".join(jel)
    pdf_file = f"./{slug}.pdf"
    pills_html = "\n      ".join(f'<span class="hh-pill">{html.escape(x)}</span>' for x in p["pills"])
    doi_dd = f'<a href="https://doi.org/{html.escape(doi)}" target="_blank" rel="noopener">{html.escape(doi)}</a>' if doi else "Pending"

    findings_block = f'\n      <div class="hh-findings">\n        {findings_html}\n      </div>' if findings_html else ""

    return f"""<header class="hh-topbar">
  <div class="hh-topbar__inner">
    <a class="hh-brand" href="/">
      <span class="hh-brand__eyebrow">H HEURISTICS</span>
      <span class="hh-brand__sub">Digital Reports · {html.escape(p['series'])}</span>
    </a>
    <nav class="hh-nav" aria-label="Main navigation">
      <a href="/">Latest</a>
      <a href="/reports/" class="is-pill">All reports</a>
      <a href="/topics/">Topics</a>
      <a href="/about/">About</a>
      <a href="/feed.xml">RSS</a>
    </nav>
  </div>
</header>

<section class="hh-hero">
  <svg class="hh-hero__art" viewBox="0 0 1440 480" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="arcPrimary" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="{p['acc1']}" stop-opacity="0.16" />
        <stop offset="50%" stop-color="{p['acc1']}" stop-opacity="0.92" />
        <stop offset="100%" stop-color="{p['acc1']}" stop-opacity="0.28" />
      </linearGradient>
      <linearGradient id="arcSecondary" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="{p['acc2']}" stop-opacity="0.14" />
        <stop offset="55%" stop-color="{p['acc2']}" stop-opacity="0.78" />
        <stop offset="100%" stop-color="{p['acc2']}" stop-opacity="0.22" />
      </linearGradient>
    </defs>
    <g fill="none" stroke="rgba(248,250,252,0.09)" stroke-width="1">
      <path d="M-60,40 C360,72 860,152 1500,320" />
      <path d="M-60,96 C360,122 860,184 1500,282" />
      <path d="M-60,152 C360,168 860,210 1500,244" />
      <path d="M-60,208 C360,214 860,228 1500,206" />
      <path d="M-60,264 C360,256 860,244 1500,168" />
      <path d="M-60,320 C360,298 860,260 1500,130" />
      <path d="M-60,376 C360,340 860,276 1500,92" />
      <path d="M-60,432 C360,382 860,292 1500,54" />
    </g>
    <path d="M-40,272 C420,278 920,236 1480,168" fill="none" stroke="url(#arcPrimary)" stroke-width="2.6" />
    <path d="M-40,326 C460,286 950,204 1480,130" fill="none" stroke="url(#arcSecondary)" stroke-width="1.6" />
  </svg>

  <div class="hh-hero__inner">
    <div class="hh-breadcrumb">
      <a href="/reports/">Economic Research Monograph</a>
      <span>/</span>
      <span>{html.escape(p['series'])} · Report № {html.escape(num)}</span>
    </div>
    <div class="hh-kicker">ECONOMIC RESEARCH MONOGRAPH · DECEMBER 2026 · {html.escape(p['pages'])}</div>
    <h1>{html.escape(title)}</h1>
    <p class="hh-hero__sub">{html.escape(subtitle)}</p>
    <div class="hh-hero__author"><strong>Hunter Hughes</strong>, Founder, H Heuristics · Independent Economic Research</div>
    <div class="hh-hero__pills">
      {pills_html}
    </div>
  </div>
</section>

<div class="hh-shell">
  <aside class="hh-rail" aria-label="Report download and metadata">
    <div class="hh-cover-card">
      <div class="hh-cover-card__top">ECONOMIC RESEARCH MONOGRAPH</div>
      <div class="hh-cover-card__tag">{html.escape(p['tag'])}</div>
      <div class="hh-pdf-actions">
        <a class="hh-btn-pdf hh-btn-pdf--primary" href="{pdf_file}" target="_blank" rel="noopener noreferrer">Open PDF in Browser Tab</a>
        <a class="hh-btn-pdf hh-btn-pdf--secondary" href="{pdf_file}" download="{slug}.pdf">Download PDF</a>
      </div>
      <h2 class="hh-cover-card__title">{html.escape(title)}</h2>
      <p class="hh-cover-card__sub">{html.escape(subtitle)}</p>
      <dl class="hh-cover-meta">
        <dt>Published</dt>
        <dd>December 2026 (№ {html.escape(num)})</dd>
        <dt>Author</dt>
        <dd>Hunter Hughes</dd>
        <dt>Affiliation</dt>
        <dd>H Heuristics · United States</dd>
        <dt>DOI</dt>
        <dd>{doi_dd}</dd>
        <dt>JEL Codes</dt>
        <dd>{html.escape(jel)}</dd>
      </dl>
    </div>
  </aside>

  <main class="hh-main">
    <section class="hh-section" id="abstract">
      <div class="hh-section__eyebrow">ABSTRACT &amp; EXECUTIVE SUMMARY</div>
      <h2>Abstract &amp; Executive Summary</h2>
      {abstract_html}{findings_block}
    </section>

    <section class="hh-section" id="cite">
      <div class="hh-cite">
        <div class="hh-cite__label">Suggested Citation</div>
        Hughes, Hunter (2026). <em>{html.escape(title)}</em>. H Heuristics Economic Research Monograph № {html.escape(num)}. December 2026. DOI: <code>{html.escape(doi)}</code>.
      </div>
    </section>
  </main>
</div>

<footer class="hh-footer">
  <div class="hh-footer__inner">
    <div><strong>H Heuristics Digital Reports</strong> · № {html.escape(num)} · {html.escape(title)}</div>
    <div><a href="/reports/">All reports</a> · <a href="/topics/">Topics</a> · <a href="/about/">About</a></div>
  </div>
</footer>
"""

if __name__ == "__main__":
    for slug, pal in PALETTES.items():
        rdir = os.path.join(BASE, slug)
        rj_path = os.path.join(rdir, "report.json")
        body_path = os.path.join(rdir, "body.html")
        rj = json.load(open(rj_path))
        body_html = open(body_path).read() if os.path.exists(body_path) else ""

        abstract_html, findings_html = extract_sections(body_html, rj.get("dek", ""))

        # Ensure report.json has abstract array and themeColor
        if not rj.get("abstract"):
            plain_abs = re.sub(r'<[^>]+>', ' ', abstract_html)
            plain_abs = re.sub(r'\s+', ' ', plain_abs).strip()
            rj["abstract"] = [rj.get("dek") or plain_abs]
        rj["themeColor"] = pal["bg900"]
        with open(rj_path, "w") as f:
            json.dump(rj, f, indent=2, ensure_ascii=False)
            f.write("\n")

        with open(os.path.join(rdir, "theme.css"), "w") as f:
            f.write(make_theme_css(pal))

        with open(os.path.join(rdir, "page.html"), "w") as f:
            f.write(build_page_html(slug, rj, pal, abstract_html, findings_html))

        if os.path.exists(body_path):
            os.remove(body_path)

        print(f"Upgraded {rj.get('number')} ({slug}) -> {pal['name']}")
