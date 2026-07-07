'use strict';
// Noske title card: ALL CAPS white title + accent subtitle. Section divider beat.
const { fit, SANS_K } = require('./fit');
module.exports = {
  id: 'title-card',
  name: 'Title Card',
  description: 'Vector text: ALL CAPS white title + accent subtitle. Chapter/section divider.',
  slots: ['title', 'subtitle'],
  render({ title, subtitle }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const t = String(title ?? '').toUpperCase();
    const sub = String(subtitle ?? '').toUpperCase();
    return `
      <text class="up" style="--d:200ms" x="500" y="600" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(t, 130, 920, SANS_K)}">${e(t)}</text>

      <text class="up" style="--d:600ms" data-pulse x="500" y="720" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(sub, 62, 920, SANS_K)}" letter-spacing="3">${e(sub)}</text>
    `;
  },
};
