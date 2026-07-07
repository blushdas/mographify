'use strict';
// Wrong belief (struck through) → arrow → correct belief (accent)
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'assumption-break',
  name: 'Assumption Break',
  description: 'Crossed-out wrong belief → arrow → correct belief in accent. Classic reframe.',
  slots: ['context', 'label_wrong', 'label_right', 'subtext'],
  render({ context, label_wrong, label_right, subtext }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <text class="anim" style="--d:0ms" x="500" y="180" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="34" letter-spacing="8">${e(context)}</text>

      <text class="pop" style="--d:200ms" x="500" y="360" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(label_wrong, 100, 920, SANS_K)}">${e(label_wrong)}</text>

      <line class="draw" style="--d:600ms"
        x1="130" y1="330" x2="870" y2="330" stroke="#fff" stroke-width="8"/>

      <text class="anim" style="--d:880ms" x="500" y="470" text-anchor="middle"
        fill="#fff" font-size="52">↓</text>

      <text class="pop" style="--d:1060ms" data-pulse x="500" y="660" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(label_right, 118, 920, SANS_K)}">${e(label_right)}</text>

      <text class="up" style="--d:1560ms" x="500" y="800" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(subtext, 52, 920, SERIF_K)}">${e(subtext)}</text>
    `;
  },
};
