#!/usr/bin/env node
/**
 * ui-audit — the mechanical floor for Stage 7.
 *
 *   node ui-audit.mjs <url> [--json out.json] [--widths 320,390,768,1440] [--quiet]
 *
 * Catches the classes of bug that survive visual review: hover-gated controls that
 * do not exist on touch, horizontal overflow, undersized tap targets, contrast
 * failures in either theme, layout collapse when the keyboard opens, and a page
 * that dies when its CDN is blocked.
 *
 * It does NOT know your product. A clean run means the mechanical floor is clear
 * and your judgment is now the bottleneck — not that the UI is good.
 *
 * Needs playwright-core + a Chromium. Set CHROMIUM_PATH if it is somewhere unusual.
 */

import { chromium } from 'playwright-core';
import { existsSync, writeFileSync } from 'node:fs';

/* ── chromium resolution ─────────────────────────────────────────────── */

const CANDIDATES = [
  process.env.CHROMIUM_PATH,
  '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  '/opt/pw-browsers/chromium/chrome-linux/chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

function resolveChromium() {
  for (const p of CANDIDATES) if (existsSync(p)) return p;
  return undefined; // let playwright try its own bundled download
}

/* ── args ────────────────────────────────────────────────────────────── */

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--'));
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const quiet = args.includes('--quiet');
const jsonOut = flag('json', null);
const widths = flag('widths', '320,390,768,1440').split(',').map(Number);

if (!url) {
  console.error('usage: node ui-audit.mjs <url> [--json out.json] [--widths 320,390,1440]');
  process.exit(2);
}

/* ── findings ────────────────────────────────────────────────────────── */

const findings = [];
const add = (level, check, detail, extra = {}) =>
  findings.push({ level, check, detail, ...extra });

const INTERACTIVE =
  'button, a[href], input, select, textarea, [role="button"], [role="link"], [role="tab"], [tabindex]:not([tabindex="-1"])';

/* ── in-page helpers, injected once per page ─────────────────────────── */

const HELPERS = `
window.__audit = {
  effectiveOpacity(el) {
    let o = 1, n = el;
    while (n && n.nodeType === 1) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden') return 0;
      o *= parseFloat(s.opacity);
      n = n.parentElement;
    }
    return o;
  },
  parseColor(c) {
    const m = c && c.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(',').map(v => parseFloat(v.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  },
  bgOf(el) {
    let n = el;
    while (n && n.nodeType === 1) {
      const c = this.parseColor(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.95) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  },
  lum({ r, g, b }) {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  },
  contrast(fg, bg) {
    const [hi, lo] = [this.lum(fg), this.lum(bg)].sort((a, b) => b - a);
    return (hi + 0.05) / (lo + 0.05);
  },
  label(el) {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className
      ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.')
      : '';
    const txt = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28);
    return (el.tagName.toLowerCase() + id + cls + (txt ? ' "' + txt + '"' : '')).slice(0, 90);
  },
};
`;

/* ── checks ──────────────────────────────────────────────────────────── */

async function checkOverflow(page, width) {
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    if (doc.scrollWidth <= window.innerWidth + 1) return null;
    const guilty = [];
    for (const el of document.querySelectorAll('body *')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      if (b.right > window.innerWidth + 1 || b.left < -1) {
        guilty.push({ el: window.__audit.label(el), right: Math.round(b.right), left: Math.round(b.left) });
      }
    }
    return { scrollWidth: doc.scrollWidth, innerWidth: window.innerWidth, guilty: guilty.slice(0, 5) };
  });
  if (r) {
    add('fail', 'horizontal-overflow',
      `page scrolls horizontally at ${width}px (content ${r.scrollWidth}px)`,
      { width, culprits: r.guilty });
  }
}

async function checkClippedControls(page, width) {
  const clipped = await page.evaluate((sel) => {
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (window.__audit.effectiveOpacity(el) < 0.05) continue;
      // A control parked entirely outside the viewport is a closed drawer or an
      // off-canvas panel — deliberate. Only a control straddling the edge is clipped.
      const intersects = b.right > 0 && b.left < window.innerWidth;
      if (!intersects) continue;
      if (b.right > window.innerWidth + 0.5 || b.left < -0.5) {
        out.push({ el: window.__audit.label(el), right: Math.round(b.right) });
      }
    }
    return out.slice(0, 6);
  }, INTERACTIVE);
  for (const c of clipped) {
    add('fail', 'control-clipped',
      `interactive element runs past the viewport edge at ${width}px: ${c.el} (right=${c.right})`,
      { width });
  }
}

async function checkHoverGated(page) {
  const hidden = await page.evaluate((sel) => {
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) continue;            // genuinely not laid out
      if (getComputedStyle(el).display === 'none') continue; // intentionally removed
      if (window.__audit.effectiveOpacity(el) < 0.05) {
        out.push(window.__audit.label(el));
      }
    }
    return out.slice(0, 12);
  }, INTERACTIVE);

  for (const el of hidden) {
    add('fail', 'hover-gated-control',
      `interactive element is invisible on a touch device with no interaction: ${el}`,
      { hint: 'likely opacity:0 + :hover reveal — gate on @media (hover: none) instead' });
  }
}

async function checkTapTargets(page) {
  const small = await page.evaluate((sel) => {
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (window.__audit.effectiveOpacity(el) < 0.05) continue;
      // inline links inside running text are held to a different standard
      const inProse = el.tagName === 'A' && el.closest('p, li, td');
      if (inProse) continue;
      if (b.width < 44 || b.height < 44) {
        out.push({ el: window.__audit.label(el), w: Math.round(b.width), h: Math.round(b.height) });
      }
    }
    return out.slice(0, 10);
  }, INTERACTIVE);

  for (const s of small) {
    add('warn', 'tap-target', `${s.el} is ${s.w}×${s.h}, under the 44×44 minimum`);
  }
}

async function checkInputZoom(page) {
  const small = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('input, textarea, select')) {
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 16) out.push({ el: window.__audit.label(el), fs });
    }
    return out;
  });
  for (const s of small) {
    add('warn', 'ios-input-zoom',
      `${s.el} has font-size ${s.fs}px — iOS zooms the page on focus below 16px`);
  }
}

async function checkContrast(page, theme) {
  const bad = await page.evaluate(() => {
    const out = [];
    const seen = new Set();
    for (const el of document.querySelectorAll('body *')) {
      const txt = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (!txt) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 4 || b.height < 4) continue;
      if (window.__audit.effectiveOpacity(el) < 0.5) continue;

      const cs = getComputedStyle(el);
      const fg = window.__audit.parseColor(cs.color);
      if (!fg || fg.a < 0.5) continue;
      const bg = window.__audit.bgOf(el);
      const ratio = window.__audit.contrast(fg, bg);

      const size = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold);
      const floor = large ? 3 : 4.5;

      if (ratio < floor) {
        const key = window.__audit.label(el);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ el: key, ratio: Math.round(ratio * 100) / 100, floor, size });
      }
    }
    return out.slice(0, 10);
  });

  for (const b of bad) {
    add('fail', 'contrast',
      `[${theme}] ${b.el} is ${b.ratio}:1, below the ${b.floor}:1 floor for ${b.size}px text`);
  }
}

async function checkKeyboard(page) {
  const field = page.locator('textarea, input[type="text"], input:not([type])').first();
  if (!(await field.count())) return;

  await field.click({ timeout: 3000 }).catch(() => {});
  const before = page.viewportSize();
  await page.setViewportSize({ width: before.width, height: Math.round(before.height * 0.45) });
  await page.waitForTimeout(450); // let deferred corrections settle

  const result = await page.evaluate(() => {
    const bottomFixed = [...document.querySelectorAll('body *')].filter((el) => {
      const s = getComputedStyle(el);
      if (s.position !== 'fixed' && s.position !== 'sticky') return false;
      if (window.__audit.effectiveOpacity(el) < 0.5) return false;
      const b = el.getBoundingClientRect();
      return b.height > 0 && b.bottom > window.innerHeight - 8 && b.top > window.innerHeight * 0.3;
    });

    const hits = [];
    for (const bar of bottomFixed) {
      const bb = bar.getBoundingClientRect();
      for (const el of document.querySelectorAll('button, a[href], [role="button"], p, li, h1, h2, h3')) {
        if (bar.contains(el) || el.contains(bar)) continue;
        if (window.__audit.effectiveOpacity(el) < 0.5) continue;
        const b = el.getBoundingClientRect();
        if (b.height === 0 || b.bottom <= 0) continue;
        const covered = b.bottom > bb.top + 2 && b.top < bb.bottom;
        if (covered) {
          hits.push({ hidden: window.__audit.label(el), behind: window.__audit.label(bar) });
        }
      }
    }
    return {
      overflowY: document.documentElement.scrollHeight > window.innerHeight + 2,
      hits: hits.slice(0, 5),
    };
  });

  for (const h of result.hits) {
    add('fail', 'keyboard-overlap',
      `with the viewport shrunk (keyboard open), ${h.hidden} sits behind ${h.behind}`,
      { hint: 'scrollTop does not move when the container shrinks — see failure-catalog §2.3' });
  }

  await page.setViewportSize(before);
}

async function checkReducedMotion(page) {
  const moving = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const s = getComputedStyle(el);
      const dur = Math.max(parseFloat(s.animationDuration) || 0, parseFloat(s.transitionDuration) || 0);
      const named = s.animationName && s.animationName !== 'none';
      if (dur > 0.12 && named) out.push({ el: window.__audit.label(el), dur });
    }
    return out.slice(0, 6);
  });
  for (const m of moving) {
    add('warn', 'reduced-motion',
      `${m.el} still runs a ${m.dur}s animation under prefers-reduced-motion: reduce`);
  }
}

async function checkCdnResilience(browser, exec) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/cdn\.|unpkg\.com|jsdelivr|cdnjs|googleapis|gstatic/, (r) => r.abort());
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(800);
    const alive = await page.evaluate(() => document.body && document.body.innerText.trim().length > 20);
    if (!alive) add('fail', 'cdn-resilience', 'page renders no content when CDN requests are blocked');
    for (const e of errors.slice(0, 3)) {
      add('fail', 'cdn-resilience', `uncaught error with CDN blocked: ${e.slice(0, 120)}`,
        { hint: 'feature-detect CDN globals and provide a degraded path' });
    }
  } catch {
    add('fail', 'cdn-resilience', 'page failed to load at all with CDN requests blocked');
  }
  await ctx.close();
}

/* ── run ─────────────────────────────────────────────────────────────── */

const exec = resolveChromium();
const browser = await chromium.launch({ executablePath: exec, args: ['--no-sandbox'] });
const runtimeErrors = [];

try {
  // Pass 1 — widths, on a touch profile so hover-gating is visible
  for (const width of widths) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 500 ? 844 : 900 },
      deviceScaleFactor: 2,
      hasTouch: width < 900,
      isMobile: width < 900,
      colorScheme: 'dark',
    });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => runtimeErrors.push(`PAGEERROR ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && runtimeErrors.push(m.text()));
    await page.addInitScript(HELPERS);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
    await page.waitForTimeout(300);

    await checkOverflow(page, width);
    await checkClippedControls(page, width);

    if (width === 390) {
      const touchOk = await page.evaluate(() => matchMedia('(hover: none)').matches);
      if (!touchOk) add('warn', 'harness', 'touch emulation did not take effect — hover checks unreliable');
      await checkHoverGated(page);
      await checkTapTargets(page);
      await checkInputZoom(page);
      await checkKeyboard(page);
    }
    await ctx.close();
  }

  // Pass 2 — contrast in every theme the app actually has.
  // Two mechanisms exist in the wild: prefers-color-scheme, and an attribute on
  // the root toggled by JS. Detect which one this app uses and drive only that,
  // otherwise the same theme gets audited twice and every finding is duplicated.
  {
    const probe = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const probePage = await probe.newPage();
    await probePage.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
    const attrThemes = await probePage.evaluate(() => {
      const vals = new Set();
      for (const sheet of document.styleSheets) {
        let rules;
        try { rules = sheet.cssRules; } catch { continue; } // cross-origin
        for (const r of rules) {
          for (const m of (r.selectorText || '').matchAll(/\[data-theme=["']?([\w-]+)["']?\]/g)) {
            vals.add(m[1]);
          }
        }
      }
      return [...vals];
    });
    await probe.close();

    if (attrThemes.length) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
      });
      const page = await ctx.newPage();
      await page.addInitScript(HELPERS);
      await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
      for (const t of attrThemes) {
        await page.evaluate((v) => document.documentElement.setAttribute('data-theme', v), t);
        await page.waitForTimeout(180);
        await checkContrast(page, t);
      }
      await ctx.close();
    } else {
      for (const theme of ['dark', 'light']) {
        const ctx = await browser.newContext({
          viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: theme,
        });
        const page = await ctx.newPage();
        await page.addInitScript(HELPERS);
        await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
        await page.waitForTimeout(300);
        await checkContrast(page, theme);
        await ctx.close();
      }
    }
  }

  // Pass 3 — reduced motion
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    await page.addInitScript(HELPERS);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
    await page.waitForTimeout(400);
    await checkReducedMotion(page);
    await ctx.close();
  }

  // Pass 4 — survive a blocked CDN
  await checkCdnResilience(browser, exec);
} finally {
  await browser.close();
}

for (const e of [...new Set(runtimeErrors)].slice(0, 5)) {
  // A failed subresource is worth knowing about but is not a broken page; an
  // uncaught exception is. Favicons in particular are pure harness noise.
  const subresource = /Failed to load resource/i.test(e);
  const favicon = /favicon/i.test(e);
  if (favicon) continue;
  add(subresource ? 'warn' : 'fail', 'console-error', e.slice(0, 160));
}

/* ── report ──────────────────────────────────────────────────────────── */

const fails = findings.filter((f) => f.level === 'fail');
const warns = findings.filter((f) => f.level === 'warn');

if (!quiet) {
  const groups = {};
  for (const f of findings) (groups[f.check] ||= []).push(f);

  console.log(`\nui-audit  ${url}`);
  console.log(`${fails.length} fail · ${warns.length} warn\n`);

  for (const [check, items] of Object.entries(groups)) {
    console.log(`${items[0].level === 'fail' ? 'FAIL' : 'WARN'}  ${check}`);
    for (const i of items) {
      console.log(`      ${i.detail}`);
      if (i.culprits) for (const c of i.culprits) console.log(`        ↳ ${c.el} (right=${c.right})`);
      if (i.hint) console.log(`        → ${i.hint}`);
    }
    console.log();
  }
  if (!findings.length) {
    console.log('Mechanical floor is clear. That is permission to start looking, not a pass —');
    console.log('the audit cannot judge hierarchy, copy, or whether the design suits the brief.\n');
  }
}

if (jsonOut) {
  writeFileSync(jsonOut, JSON.stringify({ url, findings, fails: fails.length, warns: warns.length }, null, 2));
  if (!quiet) console.log(`json → ${jsonOut}`);
}

process.exit(fails.length ? 1 : 0);
