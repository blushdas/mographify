'use strict';
// Left: before (white). Arrow. Right: after (accent). Bottom insight.
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'before-after',
  name: 'Before / After',
  description: 'Old state (white, left) → arrow → new state (accent, right). Transformation pattern.',
  slots: ['before_label', 'before_sub', 'after_label', 'after_sub', 'insight'],
  render({ before_label, before_sub, after_label, after_sub, insight }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <g class="left" style="--d:200ms">
        <rect x="40" y="280" width="360" height="220" rx="20"
          fill="none" stroke="#fff" stroke-width="3"/>
        <text x="220" y="378" text-anchor="middle"
          fill="#fff"
          font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(before_label, 56, 320, SANS_K)}">${e(before_label)}</text>
        <text x="220" y="450" text-anchor="middle"
          fill="#fff"
          font-family="Georgia,serif" font-style="italic" font-size="${fit(before_sub, 34, 320, SERIF_K)}">${e(before_sub)}</text>
      </g>

      <g class="anim" style="--d:600ms">
        <line x1="430" y1="390" x2="570" y2="390" stroke="#fff" stroke-width="4"/>
        <polygon points="558,376 584,390 558,404" fill="#fff"/>
      </g>

      <g class="right" style="--d:800ms">
        <rect x="600" y="280" width="360" height="220" rx="20"
          fill="${e(accent)}" fill-opacity="0.07" stroke="${e(accent)}" stroke-width="4"/>
        <text x="780" y="378" text-anchor="middle" data-pulse
          fill="${e(accent)}"
          font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(after_label, 56, 320, SANS_K)}">${e(after_label)}</text>
        <text x="780" y="450" text-anchor="middle"
          fill="${e(accent)}"
          font-family="Georgia,serif" font-style="italic" font-size="${fit(after_sub, 34, 320, SERIF_K)}">${e(after_sub)}</text>
      </g>

      <line class="draw" style="--d:1100ms"
        x1="120" y1="580" x2="880" y2="580" stroke="#fff" stroke-width="2"/>

      <text class="up" style="--d:1300ms" x="500" y="730" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(insight, 58, 920, SERIF_K)}">${e(insight)}</text>
    `;
  },
};
