'use strict';
// Two-column comparison. Left white, right accent. Vertical divider. Bottom insight.
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'divide',
  name: 'Divide',
  description: 'Two-column split: left (white/wrong) vs right (accent/right). Insight line below.',
  slots: ['left_label', 'left_sub', 'right_label', 'right_sub', 'insight'],
  render({ left_label, left_sub, right_label, right_sub, insight }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <line class="draw" style="--d:80ms"
        x1="500" y1="180" x2="500" y2="660" stroke="#fff" stroke-width="2"/>

      <text class="left" style="--d:260ms" x="250" y="420" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(left_label, 108, 430, SANS_K)}">${e(left_label)}</text>

      <text class="left" style="--d:420ms" x="250" y="520" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(left_sub, 44, 430, SERIF_K)}">${e(left_sub)}</text>

      <text class="right" style="--d:260ms" data-pulse x="750" y="420" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(right_label, 108, 430, SANS_K)}">${e(right_label)}</text>

      <text class="right" style="--d:420ms" x="750" y="520" text-anchor="middle"
        fill="${e(accent)}"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(right_sub, 44, 430, SERIF_K)}">${e(right_sub)}</text>

      <line class="draw" style="--d:680ms"
        x1="120" y1="660" x2="880" y2="660" stroke="#fff" stroke-width="2"/>

      <text class="up" style="--d:900ms" x="500" y="820" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(insight, 60, 920, SERIF_K)}">${e(insight)}</text>
    `;
  },
};
