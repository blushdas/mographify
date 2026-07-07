'use strict';
// Closer scene: context → 2-line statement → accent bar → insight → CTA
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'why-it-matters',
  name: 'Why It Matters',
  description: 'Closing scene. Context label → bold 2-line statement → accent bar → insight → CTA.',
  slots: ['context', 'line_1', 'line_2', 'insight', 'cta'],
  render({ context, line_1, line_2, insight, cta }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <text class="anim" style="--d:0ms" x="500" y="180" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="34" letter-spacing="8">${e(context)}</text>

      <text class="up" style="--d:220ms" x="500" y="390" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(line_1, 92, 920, SANS_K)}">${e(line_1)}</text>

      <text class="up" style="--d:400ms" x="500" y="505" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(line_2, 92, 920, SANS_K)}">${e(line_2)}</text>

      <rect class="pop" style="--d:720ms" data-pulse
        x="100" y="570" width="800" height="10" rx="5" fill="${e(accent)}"/>

      <text class="up" style="--d:960ms" x="500" y="730" text-anchor="middle"
        fill="${e(accent)}"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(insight, 74, 920, SERIF_K)}">${e(insight)}</text>

      <text class="up" style="--d:1300ms" x="500" y="860" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(cta, 40, 920, SANS_K)}" letter-spacing="4">${e(cta)}</text>
    `;
  },
};
