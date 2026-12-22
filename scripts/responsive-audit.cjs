#!/usr/bin/env node
/* Responsive audit (`pnpm audit:responsive`): loads every route once per theme, steps the
   viewport through the breakpoints (320 to 2560px) and runs layout checks in the page:
   horizontal overflow, clipped or overflowing text, heading orphans and mid-word breaks,
   wrapping buttons, header collisions, distorted or upscaled images, lone grid items, unequal
   card heights, line length, touch targets, fixed elements covering the page, CLS on load and
   layout shift on a theme switch. `--sweep` also steps 320→2560 in 40px on key templates.

   Needs a running server (`pnpm dev` or `pnpm build && pnpm start`) and Playwright's Chromium
   (`pnpm exec playwright install chromium`). Writes findings.json to test-results/responsive
   and exits 1 when an unjustified error remains. Accepted findings live in JUSTIFIED below.

   Usage: node scripts/responsive-audit.cjs [--base http://localhost:3000] [--out dir]
          [--routes /,/events] [--widths 320,390] [--themes dark,light] [--sweep]
          [--shots 360,768 --shot-dir dir]
*/
const fs = require('node:fs');
const path = require('node:path');

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}

function loadChromium() {
  const candidates = [process.env.PLAYWRIGHT_MODULE, '@playwright/test', 'playwright'].filter(
    Boolean,
  );
  for (const c of candidates) {
    try {
      return require(require.resolve(c, { paths: [process.cwd(), __dirname] })).chromium;
    } catch {
      /* next */
    }
  }
  throw new Error('playwright not found; set PLAYWRIGHT_MODULE');
}

const BASE = arg('base', process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000');
const OUT = path.resolve(arg('out', path.join(__dirname, '..', 'test-results', 'responsive')));
const SWEEP = Boolean(arg('sweep', false));
const SHOTS = arg('shots', '');
const SHOT_DIR = arg('shot-dir', path.join(OUT, 'shots'));

const ROUTES = (
  arg('routes', '') ||
  [
    '/',
    '/about-us',
    '/events',
    '/startups',
    '/startup-details/12',
    '/partners',
    '/members',
    '/members/ss25',
    '/news',
    '/news/start-hack-munich-2026',
    '/member-journey',
    '/member-network',
    '/join-start/2026',
    '/labs',
    '/eventpage/rtss',
    '/eventpage/bayarea',
    '/legal-notice',
    '/privacy-policy',
    '/does-not-exist',
  ].join(',')
).split(',');

const HEIGHTS = {
  320: 568,
  360: 740,
  390: 844,
  430: 932,
  600: 960,
  768: 1024,
  834: 1194,
  1024: 768,
  1180: 820,
  1280: 800,
  1440: 900,
  1680: 1050,
  1920: 1080,
  2560: 1440,
};
const WIDTHS = String(arg('widths', Object.keys(HEIGHTS).join(',')))
  .split(',')
  .map(Number);
const THEMES = String(arg('themes', 'dark,light')).split(',');
const SWEEP_ROUTES = [
  '/',
  '/events',
  '/startups',
  '/about-us',
  '/news/start-hack-munich-2026',
  '/eventpage/rtss',
];

const JUSTIFIED = [
  {
    category: 'fixed-cover',
    route: '/eventpage/bayarea',
    reason:
      'Standalone Bay Area document: the scroll-pinned journey covers the viewport by design.',
  },
  {
    category: 'heading-orphan',
    route: '/eventpage/bayarea',
    reason: 'Standalone static Bay Area document, outside the Next.js layout.',
  },
  {
    category: 'grid-lone-item',
    match: /advisory-board|base-ui-|Prof\. Dr\. Theresa/,
    reason: 'People grid: portraits keep their size; a trailing portrait stays in reading order.',
  },
  {
    category: 'image-upscaled',
    reason:
      'Measured at DPR 1; next/image serves 2x/3x on real devices. Sizes not changed: new widths would hit the exhausted Vercel image quota (402).',
  },
];

function heightFor(w) {
  if (HEIGHTS[w]) return HEIGHTS[w];
  if (w < 600) return 844;
  if (w < 1024) return 1024;
  return Math.round(w * 0.5625);
}

/* Runs inside the page. Returns an array of findings for the current viewport. */
function inPageChecks(opts) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const out = [];
  const seen = new Set();
  const push = (category, el, detail, severity = 'error') => {
    const sel = describe(el);
    const key = category + '|' + sel + '|' + (detail.key || '');
    if (seen.has(key)) return;
    seen.add(key);
    delete detail.key;
    out.push({ category, severity, selector: sel, ...detail });
  };

  function describe(el) {
    if (!el || el === document) return 'document';
    const parts = [];
    let n = el;
    for (let i = 0; n && n.nodeType === 1 && i < 4; i++) {
      let s = n.tagName.toLowerCase();
      if (n.id) {
        s += '#' + n.id;
        parts.unshift(s);
        break;
      }
      const slot = n.getAttribute('data-slot');
      if (slot) s += `[data-slot=${slot}]`;
      const cls = (n.getAttribute('class') || '')
        .split(/\s+/)
        .filter((c) => c && !c.includes(':') && c.length < 28)
        .slice(0, 3);
      if (cls.length) s += '.' + cls.join('.');
      parts.unshift(s);
      n = n.parentElement;
    }
    return parts.join(' > ');
  }
  const textOf = (el) =>
    (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);

  function visible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)
      return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  // Ancestors that clip horizontally (scroll containers, overflow hidden/clip).
  function clippedX(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox !== 'visible') return p;
    }
    return null;
  }

  const srOnly = (el) => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.position === 'absolute' && (cs.clip !== 'auto' || cs.clipPath.startsWith('inset(50%')))
        return true;
      const r = n.getBoundingClientRect();
      if (r.width <= 1 && r.height <= 1 && cs.overflow === 'hidden') return true;
    }
    return false;
  };
  const ignore = (el) =>
    el.closest(
      'nextjs-portal, [data-nextjs-toast], #__next-build-watcher, .sr-only, [aria-hidden="true"].pointer-events-none',
    ) || srOnly(el);

  const all = Array.from(document.body.querySelectorAll('*')).filter(
    (el) => !ignore(el) && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE',
  );

  // 1. Horizontal overflow
  const docOverflow = document.documentElement.scrollWidth - vw;
  if (docOverflow > 1) {
    out.push({
      category: 'overflow-document',
      severity: 'error',
      selector: 'document',
      amount: docOverflow,
    });
  }
  const offenders = [];
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1 || r.left < -1) {
      if (clippedX(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' && (cs.visibility === 'hidden' || cs.transform !== 'none'))
        continue;
      offenders.push(el);
    }
  }
  for (const el of offenders) {
    if (offenders.includes(el.parentElement)) continue;
    const r = el.getBoundingClientRect();
    push('overflow-element', el, {
      right: Math.round(r.right),
      left: Math.round(r.left),
      vw,
      text: textOf(el),
    });
  }

  // Text containers: elements with a direct non-empty text node
  const textEls = all.filter(
    (el) =>
      visible(el) &&
      Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0),
  );

  function lines(el) {
    // word boxes grouped by line top
    const words = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && ignore(node.parentElement)) continue;
      const t = node.textContent;
      const re = /\S+/g;
      let m;
      while ((m = re.exec(t))) {
        const range = document.createRange();
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
        if (!rects.length) continue;
        words.push({ word: m[0], rects });
      }
    }
    const rows = [];
    for (const w of words) {
      const last = w.rects[w.rects.length - 1];
      // same line when the boxes overlap vertically by more than half (mixed font sizes)
      let row = rows.find(
        (r) =>
          Math.min(r.bottom, last.bottom) - Math.max(r.top, last.top) >
          Math.min(r.bottom - r.top, last.height) / 2,
      );
      if (!row) rows.push((row = { top: last.top, bottom: last.bottom, words: [] }));
      row.words.push(w);
    }
    rows.sort((a, b) => a.top - b.top);
    return { words, rows };
  }

  // 2. Text overflowing its box / clipped
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tr = { left: Infinity, right: -Infinity };
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const rr of range.getClientRects()) {
        if (rr.width === 0) continue;
        tr.left = Math.min(tr.left, rr.left);
        tr.right = Math.max(tr.right, rr.right);
      }
    }
    if (tr.right === -Infinity) continue;
    const truncating =
      cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none');
    if (truncating) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        push('text-truncated', el, { text: textOf(el), key: '' }, 'info');
      }
      continue;
    }
    if (
      cs.display.startsWith('inline') &&
      cs.display !== 'inline-block' &&
      cs.display !== 'inline-flex'
    )
      continue;
    if (tr.right > r.right + 2 || tr.left < r.left - 2) {
      push('text-overflow', el, {
        text: textOf(el),
        by: Math.round(Math.max(tr.right - r.right, r.left - tr.left)),
      });
    } else if (
      cs.overflow !== 'visible' &&
      el.scrollHeight > el.clientHeight + 2 &&
      cs.overflowY !== 'auto' &&
      cs.overflowY !== 'scroll'
    ) {
      push('text-clipped', el, { text: textOf(el) });
    }
  }

  // 3. Headings: orphans, mid-word breaks
  const headings = Array.from(
    document.querySelectorAll(
      'h1, h2, h3, [class*="text-display-"], [class*="text-heading-2"], [class*="text-heading-3"], [class*="text-heading-4"]',
    ),
  ).filter(
    (el) => visible(el) && !ignore(el) && !el.querySelector('h1,h2,h3,[class*="text-display-"]'),
  );
  for (const el of headings) {
    const hcs = getComputedStyle(el);
    if (hcs.webkitLineClamp && hcs.webkitLineClamp !== 'none') continue;
    if (hcs.textOverflow === 'ellipsis') continue;
    const { words, rows } = lines(el);
    if (!words.length) continue;
    for (const w of words) {
      if (/[-\/–—]/.test(w.word.slice(0, -1))) continue;
      const distinctTops = new Set(w.rects.map((r) => Math.round(r.top)));
      if (distinctTops.size > 1) {
        push('heading-midword-break', el, { text: textOf(el), word: w.word, key: w.word });
      }
    }
    // An orphan is awkward when a short word is left alone after a longer heading; a balanced
    // two- or three-word heading, or a long last word, is how text-wrap: balance resolves it.
    const lastWord = rows.length ? rows[rows.length - 1].words[0].word : '';
    if (
      rows.length > 1 &&
      rows[rows.length - 1].words.length === 1 &&
      words.length >= 5 &&
      lastWord.replace(/\W/g, '').length < 8
    ) {
      push(
        'heading-orphan',
        el,
        {
          text: textOf(el),
          lastWord: rows[rows.length - 1].words[0].word,
          lines: rows.length,
        },
        'warn',
      );
    }
    const cs = getComputedStyle(el);
    if (cs.hyphens === 'auto') push('heading-hyphenation', el, { text: textOf(el) }, 'warn');
  }

  // 4. Buttons / pills wrapping or overflowing
  const controls = Array.from(
    document.querySelectorAll(
      'button, [data-slot=button], a[class*="rounded-full"], a[class*="h-9"], a[class*="h-10"], [data-slot=badge], [role=tab], [role=radio]',
    ),
  ).filter((el) => visible(el) && !ignore(el));
  for (const el of controls) {
    if (el.matches('[data-slot=accordion-trigger], [aria-expanded][aria-controls]')) continue;
    const ccs = getComputedStyle(el);
    const stacked =
      ccs.flexDirection === 'column' ||
      Array.from(el.children).some((c) => getComputedStyle(c).display === 'block');
    const { rows } = lines(el);
    if (rows.length > 1 && !stacked)
      push('control-wrap', el, { text: textOf(el), lines: rows.length });
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible')
      push('control-overflow', el, { text: textOf(el) });
  }

  // 5. Header collisions / wrapping
  const header = document.querySelector('header');
  if (header && visible(header)) {
    const items = Array.from(header.querySelectorAll('a, button, [role=button]')).filter(
      (el) =>
        visible(el) &&
        !el.closest('[data-slot=navigation-menu-content], [role=menu]') &&
        el.getBoundingClientRect().top < 120,
    );
    for (let i = 0; i < items.length; i++) {
      const a = items[i].getBoundingClientRect();
      for (let j = i + 1; j < items.length; j++) {
        if (items[i].contains(items[j]) || items[j].contains(items[i])) continue;
        const b = items[j].getBoundingClientRect();
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1)
          push('header-collision', items[i], {
            with: describe(items[j]),
            a: textOf(items[i]),
            b: textOf(items[j]),
          });
      }
      const { rows } = lines(items[i]);
      if (rows.length > 1) push('header-wrap', items[i], { text: textOf(items[i]) });
    }
    const hr = header.getBoundingClientRect();
    if (hr.height > 80 && getComputedStyle(header).position !== 'static')
      push('header-tall', header, { height: Math.round(hr.height) }, 'warn');
  }

  // 6. Images
  for (const img of Array.from(document.images)) {
    if (!visible(img) || !img.complete || !img.naturalWidth || ignore(img)) continue;
    const r = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    const nr = img.naturalWidth / img.naturalHeight;
    const rr = r.width / r.height;
    const src = (img.currentSrc || img.src).slice(-80);
    if (cs.objectFit === 'fill' && Math.abs(nr - rr) / nr > 0.03 && !src.endsWith('.svg'))
      push('image-distorted', img, {
        natural: `${img.naturalWidth}x${img.naturalHeight}`,
        rendered: `${Math.round(r.width)}x${Math.round(r.height)}`,
        src,
      });
    const needW = cs.objectFit === 'cover' ? Math.max(r.width, r.height * nr) : r.width;
    if (!/\.svg/.test(img.currentSrc || img.src) && needW > img.naturalWidth * 1.25 && r.width > 64)
      push(
        'image-upscaled',
        img,
        {
          natural: `${img.naturalWidth}x${img.naturalHeight}`,
          rendered: `${Math.round(r.width)}x${Math.round(r.height)}`,
          src,
        },
        'warn',
      );
  }

  // 7/8. Grids: lone last items, unequal heights
  const containers = all.filter((el) => {
    const d = getComputedStyle(el).display;
    return (
      (d === 'grid' ||
        d === 'inline-grid' ||
        (d === 'flex' && getComputedStyle(el).flexWrap === 'wrap')) &&
      visible(el)
    );
  });
  for (const g of containers) {
    const kids = Array.from(g.children).filter(
      (k) => visible(k) && getComputedStyle(k).position !== 'absolute',
    );
    if (kids.length < 3) continue;
    // a deliberate layout grid (items spanning rows/columns), not a list of peers
    if (kids.some((k) => /span/.test(getComputedStyle(k).gridRowEnd))) continue;
    const rows = [];
    for (const k of kids) {
      const r = k.getBoundingClientRect();
      let row = rows.find((x) => Math.abs(x.top - r.top) < 4);
      if (!row) rows.push((row = { top: r.top, items: [] }));
      row.items.push({ k, r });
    }
    rows.sort((a, b) => a.top - b.top);
    const cols = Math.max(...rows.map((r) => r.items.length));
    if (rows.length < 2 || cols < 2) continue;
    const isFlex = getComputedStyle(g).display === 'flex';
    const last = rows[rows.length - 1];
    const sizesEqual = kids.every(
      (k) => Math.abs(k.getBoundingClientRect().width - kids[0].getBoundingClientRect().width) < 4,
    );
    if (!isFlex && sizesEqual && last.items.length === 1 && cols >= 2) {
      push(
        'grid-lone-item',
        g,
        { cols, items: kids.length, text: textOf(last.items[0].k).slice(0, 40) },
        cols >= 3 ? 'error' : 'warn',
      );
    } else if (!isFlex && sizesEqual && last.items.length < cols && cols >= 3) {
      push(
        'grid-uneven-last-row',
        g,
        { cols, last: last.items.length, items: kids.length },
        'info',
      );
    }
    if (!isFlex) {
      for (const row of rows) {
        if (row.items.length < 2) continue;
        // compare the visible card: the child itself, or its only element child if the child is a bare wrapper
        const surface = (n) => {
          const cs = getComputedStyle(n);
          return (
            cs.borderTopWidth !== '0px' ||
            cs.boxShadow !== 'none' ||
            cs.backgroundColor !== 'rgba(0, 0, 0, 0)'
          );
        };
        const pick = (k) => (surface(k) || k.children.length !== 1 ? k : k.children[0]);
        const hs = row.items.map(({ k }) => pick(k).getBoundingClientRect().height);
        const spread = Math.max(...hs) - Math.min(...hs);
        if (spread > 6 && sizesEqual) {
          const cardLike = row.items.some(({ k }) => surface(pick(k)));
          if (cardLike)
            push(
              'grid-unequal-heights',
              g,
              { spread: Math.round(spread), cols: row.items.length },
              'warn',
            );
          break;
        }
      }
    }
  }

  // 9. Section paddings (collected; compared across routes later)
  const main = document.querySelector('main');
  const sections = main
    ? Array.from(
        main.querySelectorAll(':scope > section, :scope > * > section, :scope > div > section'),
      ).filter(visible)
    : [];
  const sectionPads = sections.map((s) => {
    const cs = getComputedStyle(s);
    const inner = s.querySelector('.page-container, [data-slot=container]') || s;
    const ci = getComputedStyle(inner);
    return {
      selector: describe(s),
      padTop: parseFloat(cs.paddingTop),
      padBottom: parseFloat(cs.paddingBottom),
      gutter: Math.round(inner.getBoundingClientRect().left + parseFloat(ci.paddingLeft)),
    };
  });

  // 10. Line length
  for (const p of Array.from(document.querySelectorAll('p, li, dd, blockquote')).filter(
    (el) => visible(el) && !ignore(el),
  )) {
    const text = (p.textContent || '').trim();
    if (text.length < 160) continue;
    const { rows } = lines(p);
    if (rows.length < 2) continue;
    const full = rows.slice(0, -1);
    // measure in the element's own ch (Geist's "0"), the unit the brand's 65ch measure uses
    const ctx = (window.__chCanvas ||= document.createElement('canvas')).getContext('2d');
    const pcs = getComputedStyle(p);
    ctx.font = `${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`;
    const ch = ctx.measureText('0').width || parseFloat(pcs.fontSize) * 0.55;
    const widest = Math.max(
      ...full.map((r) => {
        const xs = r.words.flatMap((w) => w.rects.map((x) => [x.left, x.right]));
        return Math.max(...xs.map((x) => x[1])) - Math.min(...xs.map((x) => x[0]));
      }),
    );
    const measure = widest / ch;
    if (measure > 72)
      push('line-length', p, { ch: Math.round(measure), text: text.slice(0, 50) }, 'warn');
  }

  // 11. Touch targets (phones and tablets)
  if (vw <= 834) {
    const targets = Array.from(
      document.querySelectorAll(
        'a[href], button, [role=button], input:not([type=hidden]), select, textarea, [role=radio], [role=tab]',
      ),
    ).filter((el) => visible(el) && !ignore(el));
    const rects = targets.map((t) => t.getBoundingClientRect());
    for (const el of targets) {
      // WCAG 2.5.8 exempts links inside running text
      if (
        el.tagName === 'A' &&
        el.closest('p, li, dd') &&
        getComputedStyle(el).display === 'inline' &&
        !el.closest('nav, header')
      )
        continue;
      const r = el.getBoundingClientRect();
      const min = Math.min(r.width, r.height);
      // spacing exception: a 24px circle on the target's centre must not touch another target
      const cx = r.left + r.width / 2,
        cy = r.top + r.height / 2;
      const crowded = rects.some((o, i) => {
        if (targets[i] === el || targets[i].contains(el) || el.contains(targets[i])) return false;
        const dx = Math.max(o.left - cx, 0, cx - o.right),
          dy = Math.max(o.top - cy, 0, cy - o.bottom);
        return dx * dx + dy * dy < 144;
      });
      if (min < 24 && crowded)
        push('touch-target', el, {
          size: `${Math.round(r.width)}x${Math.round(r.height)}`,
          text: textOf(el) || el.getAttribute('aria-label') || '',
        });
      else if (min < 24)
        push(
          'touch-target-spaced',
          el,
          { size: `${Math.round(r.width)}x${Math.round(r.height)}`, text: textOf(el) },
          'info',
        );
      else if (min < 44 && opts.strictTouch)
        push(
          'touch-target-small',
          el,
          { size: `${Math.round(r.width)}x${Math.round(r.height)}` },
          'info',
        );
    }
  }

  // 12. Fixed / sticky elements covering the viewport
  for (const el of all) {
    const cs = getComputedStyle(el);
    if ((cs.position === 'fixed' || cs.position === 'sticky') && visible(el)) {
      const r = el.getBoundingClientRect();
      const area =
        (Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) *
          Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0))) /
        (vw * vh);
      if (area > 0.25 && cs.pointerEvents !== 'none' && !el.matches('main, body, [role=dialog]'))
        push('fixed-cover', el, { area: Math.round(area * 100) + '%' });
    }
  }

  return { findings: out, sectionPads, docWidth: document.documentElement.scrollWidth, vw };
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
}

async function run() {
  const chromium = loadChromium();
  const exe = process.env.PLAYWRIGHT_CHROMIUM || undefined;
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const results = [];
  const pads = [];
  const sweep = [];
  const cls = [];
  fs.mkdirSync(OUT, { recursive: true });
  const shotWidths = SHOTS ? String(SHOTS).split(',').map(Number) : [];
  if (shotWidths.length) fs.mkdirSync(SHOT_DIR, { recursive: true });

  for (const route of ROUTES) {
    for (const theme of THEMES) {
      const ctx = await browser.newContext({
        viewport: { width: WIDTHS[0], height: heightFor(WIDTHS[0]) },
        reducedMotion: 'reduce',
      });
      await ctx.addInitScript((t) => {
        try {
          localStorage.setItem('theme', t);
        } catch {}
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      }, theme);
      const page = await ctx.newPage();
      const t0 = Date.now();
      try {
        await page.goto(BASE + route, { waitUntil: 'load', timeout: 90000 });
      } catch (e) {
        results.push({
          route,
          theme,
          width: 0,
          findings: [
            { category: 'load-error', severity: 'error', detail: String(e).slice(0, 200) },
          ],
        });
        await ctx.close();
        continue;
      }
      await page.waitForTimeout(800);
      await autoScroll(page);
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      const loadCls = await page.evaluate(() => window.__cls);
      cls.push({ route, theme, cls: Number(loadCls.toFixed(4)) });

      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: heightFor(w) });
        await page.waitForTimeout(250);
        const r = await page.evaluate(inPageChecks, { strictTouch: false });
        results.push({ route, theme, width: w, findings: r.findings });
        if (theme === THEMES[0]) pads.push({ route, width: w, sections: r.sectionPads });
        if (shotWidths.includes(w)) {
          const name = `${route === '/' ? 'home' : route.slice(1).replace(/\//g, '_')}-${w}-${theme}.png`;
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: path.join(SHOT_DIR, name), fullPage: true });
        }
      }

      // Theme switch shift: flip the theme via the footer switcher, compare section boxes
      if (theme === THEMES[0]) {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForTimeout(200);
        const before = await page.evaluate(() =>
          Array.from(document.querySelectorAll('main section, header, footer')).map((s) =>
            Math.round(s.getBoundingClientRect().height),
          ),
        );
        const target = theme === 'dark' ? 'Light' : 'Dark';
        const radio = page
          .locator(
            `[data-slot=theme-switcher] [aria-label="${target}"], [data-slot=theme-switcher] >> text=${target}`,
          )
          .first();
        if (await radio.count()) {
          await radio.click({ force: true }).catch(() => {});
          await page.waitForTimeout(400);
          const after = await page.evaluate(() =>
            Array.from(document.querySelectorAll('main section, header, footer')).map((s) =>
              Math.round(s.getBoundingClientRect().height),
            ),
          );
          const diffs = before.map((h, i) => Math.abs(h - (after[i] ?? h))).filter((d) => d > 1);
          if (diffs.length || before.length !== after.length)
            results.push({
              route,
              theme: 'switch',
              width: 1440,
              findings: [
                {
                  category: 'theme-switch-shift',
                  severity: 'error',
                  selector: 'sections',
                  diffs,
                  count: before.length + '->' + after.length,
                },
              ],
            });
        }
      }

      if (SWEEP && theme === THEMES[0] && SWEEP_ROUTES.includes(route)) {
        for (let w = 320; w <= 2560; w += 40) {
          await page.setViewportSize({ width: w, height: heightFor(w) });
          await page.waitForTimeout(120);
          const r = await page.evaluate(inPageChecks, { strictTouch: false });
          const keep = r.findings.filter((f) =>
            /overflow|collision|header-wrap|control-wrap|midword|text-overflow/.test(f.category),
          );
          if (keep.length) sweep.push({ route, width: w, findings: keep });
        }
      }
      await ctx.close();
      process.stderr.write(`${route} ${theme} ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);
    }
  }
  await browser.close();

  // Section padding consistency per width across routes
  const padIssues = [];
  for (const w of WIDTHS) {
    const vals = {};
    for (const p of pads.filter((x) => x.width === w)) {
      for (const s of p.sections) {
        if (s.padTop === 0 && s.padBottom === 0) continue;
        const k = `${s.padTop}/${s.padBottom}`;
        (vals[k] ||= new Set()).add(p.route);
      }
    }
    const gutters = {};
    for (const p of pads.filter((x) => x.width === w))
      for (const s of p.sections) (gutters[s.gutter] ||= new Set()).add(p.route);
    padIssues.push({
      width: w,
      paddings: Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, [...v]])),
      gutters: Object.fromEntries(Object.entries(gutters).map(([k, v]) => [k, [...v]])),
    });
  }

  const flat = results.flatMap((r) =>
    r.findings.map((f) => ({ route: r.route, theme: r.theme, width: r.width, ...f })),
  );
  // Reviewed and accepted: kept in the report, counted separately.
  for (const f of flat) {
    const j = JUSTIFIED.find(
      (x) =>
        x.category === f.category &&
        (!x.route || x.route === f.route) &&
        (!x.match || x.match.test(`${f.selector} ${f.text || ''}`)),
    );
    if (j) {
      f.severity = 'justified';
      f.reason = j.reason;
    }
  }
  const counts = {};
  for (const f of flat) {
    counts[f.category] ||= { error: 0, warn: 0, info: 0, justified: 0 };
    counts[f.category][f.severity] = (counts[f.category][f.severity] || 0) + 1;
  }
  const report = {
    base: BASE,
    at: new Date().toISOString(),
    widths: WIDTHS,
    themes: THEMES,
    routes: ROUTES,
    counts,
    cls,
    sweep,
    padIssues,
    findings: flat,
  };
  const file = path.join(OUT, arg('name', 'findings.json'));
  fs.writeFileSync(file, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(counts, null, 1));
  console.log('written', file);
  const open = flat.filter((f) => f.severity === 'error');
  if (open.length) {
    console.error(`${open.length} unjustified errors, e.g. ${JSON.stringify(open[0])}`);
    process.exitCode = 1;
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
