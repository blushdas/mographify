'use strict';
// Massive stat with unit, accent separator, insight.
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'big-number',
  name: 'Big Number',
  description: 'Massive stat (10×, 47%, etc.) with unit label, accent line, insight phrase.',
  slots: ['context', 'number', 'unit', 'insight'],
  render({ context, number, unit, insight }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <text class="anim" style="--d:0ms" x="500" y="180" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="34" letter-spacing="8">${e(context)}</text>

      <text class="pop" style="--d:200ms" x="500" y="520" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(number, 240, 920, SANS_K)}">${e(number)}</text>

      <text class="anim" style="--d:680ms" x="500" y="620" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="36" letter-spacing="8">${e(unit)}</text>

      <line class="draw" style="--d:900ms" data-pulse
        x1="240" y1="700" x2="760" y2="700" stroke="${e(accent)}" stroke-width="4"/>

      <text class="up" style="--d:1100ms" x="500" y="850" text-anchor="middle"
        fill="${e(accent)}"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(insight, 64, 920, SERIF_K)}">${e(insight)}</text>
    `;
  },
};
