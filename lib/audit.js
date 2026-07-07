'use strict';

// Serialized into the QA page via toString() and run with page.evaluate on the
// active scene. Must stay self-contained — no closures over Node scope.
function auditActiveScene() {
  const EDGE_MARGIN = 12;   // px inside the 1000×1300 viewBox
  const BOX_PAD = 6;        // min gap between text and its containing rect
  const OVERLAP_TOL = 6;    // px of bbox intersection tolerated before "collision"
  const MIN_CONTRAST = 3;   // WCAG large-text minimum

  const scene = document.querySelector('.scene.active');
  const svg = scene && scene.querySelector('svg');
  if (!svg) return [{ type: 'no-svg', detail: 'active scene has no svg' }];
  const vb = svg.viewBox.baseVal;
  const issues = [];

  const parseHex = (h) => {
    if (!h || h[0] !== '#') return null;
    let s = h.slice(1);
    if (s.length === 3) s = s.split('').map(c => c + c).join('');
    if (s.length !== 6) return null;
    return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  };
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const l1 = Math.max(luminance(a), luminance(b));
    const l2 = Math.min(luminance(a), luminance(b));
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const blend = (fg, bg, alpha) => fg.map((c, i) => c * alpha + bg[i] * (1 - alpha));
  const round = (b) => ({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) });

  const texts = Array.from(svg.querySelectorAll('text'))
    .filter(t => t.textContent.trim())
    .map(t => ({ el: t, box: t.getBBox(), label: t.textContent.trim().slice(0, 48) }));

  // 1 — out of frame / touching edges
  for (const { box, label } of texts) {
    if (box.x < vb.x + EDGE_MARGIN || box.y < vb.y + EDGE_MARGIN ||
        box.x + box.width > vb.x + vb.width - EDGE_MARGIN ||
        box.y + box.height > vb.y + vb.height - EDGE_MARGIN) {
      issues.push({ type: 'out-of-frame', text: label, box: round(box) });
    }
  }

  // 2 — text/text collisions
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].box, b = texts[j].box;
      const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (ox > OVERLAP_TOL && oy > OVERLAP_TOL) {
        issues.push({ type: 'collision', a: texts[i].label, b: texts[j].label, overlap: { x: Math.round(ox), y: Math.round(oy) } });
      }
    }
  }

  // 3 — text must fit inside its group's rect (pills, boxes, nodes)
  // 4 — contrast of text over a solidly-filled rect
  for (const { el, box, label } of texts) {
    const g = el.closest('g');
    const rect = g && g.querySelector('rect');
    if (!rect) continue;
    const rb = rect.getBBox();
    if (box.x < rb.x + BOX_PAD || box.x + box.width > rb.x + rb.width - BOX_PAD ||
        box.y < rb.y || box.y + box.height > rb.y + rb.height) {
      issues.push({ type: 'text-exceeds-box', text: label, textBox: round(box), rectBox: round(rb) });
    }
    const rectFill = parseHex(rect.getAttribute('fill'));
    const rectAlpha = parseFloat(rect.getAttribute('fill-opacity') ?? '1');
    if (rectFill && rectAlpha >= 0.5) {
      const bg = blend(rectFill, [0, 0, 0], rectAlpha);
      const textFill = parseHex(el.getAttribute('fill'));
      if (textFill) {
        const ratio = contrast(textFill, bg);
        if (ratio < MIN_CONTRAST) {
          issues.push({ type: 'low-contrast', text: label, ratio: Math.round(ratio * 100) / 100, textFill: el.getAttribute('fill'), rectFill: rect.getAttribute('fill') });
        }
      }
    }
  }

  // 5 — every text node declares the brand font stack (skip glyph-only decorations like arrows)
  for (const { el, label } of texts) {
    if (!/[a-zA-Z0-9]/.test(label)) continue;
    const ff = (el.getAttribute('font-family') || '').toLowerCase();
    if (!ff.includes('helvetica') && !ff.includes('georgia')) {
      issues.push({ type: 'off-brand-font', text: label, fontFamily: el.getAttribute('font-family') || '(none)' });
    }
  }

  // 6 — brand color: text must be white, accent, or black (inside a solid accent box)
  const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase();
  const norm = (h) => {
    const rgb = parseHex((h || '').trim().toLowerCase());
    return rgb ? rgb.map(c => Math.round(c * 255)).join(',') : null;
  };
  const allowed = new Set(['255,255,255', '0,0,0', norm(accentHex)].filter(Boolean));
  for (const { el, label } of texts) {
    if (!/[a-zA-Z0-9]/.test(label)) continue;
    const fill = norm(el.getAttribute('fill'));
    if (!fill || !allowed.has(fill)) {
      issues.push({ type: 'off-brand-color', text: label, fill: el.getAttribute('fill') || '(none)' });
    }
  }

  // 7 — grey text: any opacity below 1 on a text node renders white as grey
  for (const { el, label } of texts) {
    const fo = parseFloat(el.getAttribute('fill-opacity') ?? '1');
    const o  = parseFloat(el.getAttribute('opacity') ?? '1');
    if (fo < 1 || o < 1) {
      issues.push({ type: 'grey-text', text: label, fillOpacity: fo, opacity: o });
    }
  }

  // 8 — minimum text size: everything must read at arm's length (skip glyph-only)
  const MIN_FONT = 34;
  for (const { el, label } of texts) {
    if (!/[a-zA-Z0-9]/.test(label)) continue;
    const size = parseFloat(el.getAttribute('font-size') || '0');
    if (size && size < MIN_FONT) {
      issues.push({ type: 'text-too-small', text: label, fontSize: size, min: MIN_FONT });
    }
  }

  // 9 — subtitle chrome: scene labels / counters are banned
  if (scene.querySelector('.scene-label, .counter')) {
    issues.push({ type: 'subtitle-chrome', detail: 'scene-label or counter element present' });
  }

  return issues;
}

module.exports = { auditActiveScene };
