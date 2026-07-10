'use strict';
// Noske kinetic beat: one giant centered word. Three observed variants:
//   bold  — semantic/emphasis word (noun, verb, punchline) → accent, 700
//   light — connector/transitional word (preposition, aux)  → white, 400, smaller
//   serif — emotional/abstract noun (tone shift)            → Georgia italic, white
const { fit, SANS_K, SERIF_K } = require('./fit');
const LIGHT_K = 0.56; // Helvetica Neue 400

module.exports = {
  id: 'kinetic-word',
  name: 'Kinetic Word',
  description: 'Vector text: one giant centered word. Optional variant slot: bold (accent, default) | light (white connector) | serif (italic emotional).',
  slots: ['word'],
  render({ word, variant = 'bold' }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    if (variant === 'light') {
      return `
      <text class="pop" style="--d:200ms" x="500" y="680" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="400" font-size="${fit(word, 190, 920, LIGHT_K)}">${e(word)}</text>
      `;
    }
    if (variant === 'serif') {
      return `
      <text class="pop" style="--d:200ms" x="500" y="680" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(word, 210, 920, SERIF_K)}">${e(word)}</text>
      `;
    }
    return `
      <text class="pop" style="--d:200ms" data-pulse x="500" y="680" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(word, 280, 920, SANS_K)}">${e(word)}</text>
    `;
  },
};
