'use strict';
// Noske kinetic beat: one giant word or stat, centered, accent. Nothing else.
const { fit, SANS_K } = require('./fit');
module.exports = {
  id: 'kinetic-word',
  name: 'Kinetic Word',
  description: 'Vector text: one giant centered word or stat in accent. Single-punch beat, no structure.',
  slots: ['word'],
  render({ word }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return `
      <text class="pop" style="--d:200ms" data-pulse x="500" y="680" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(word, 280, 920, SANS_K)}">${e(word)}</text>
    `;
  },
};
