'use strict';
// Noske POV card: small italic setup → punchline in accent at ≥3× the setup size.
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'pov-card',
  name: 'POV Card',
  description: 'Vector text: italic setup line → giant accent punchline (≥3× setup size). Emotional beat.',
  slots: ['setup', 'punchline'],
  render({ setup, punchline }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    // Enforce ≥3:1 punchline:setup ratio by shrinking the setup, never by
    // growing the punchline past what fits the canvas.
    const punchSize = fit(punchline, 180, 920, SANS_K);
    const setupSize = Math.min(fit(setup, 48, 920, SERIF_K), Math.floor(punchSize / 3));
    return `
      <text class="up" style="--d:200ms" x="500" y="480" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${setupSize}">${e(setup)}</text>

      <text class="pop" style="--d:700ms" data-pulse x="500" y="740" text-anchor="middle"
        fill="${e(accent)}"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${punchSize}">${e(punchline)}</text>
    `;
  },
};
