'use strict';
// Noske stat highlight: white sentence, stat inside a solid accent box, closing line.
const { fit, SANS_K, SERIF_K } = require('./fit');
module.exports = {
  id: 'stat-highlight',
  name: 'Stat Highlight',
  description: 'Vector text: white lead sentence + stat in a solid accent highlight box + closing line.',
  slots: ['prefix', 'stat', 'suffix'],
  render({ prefix, stat, suffix }, { accent = '#FEF09A' } = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const statSize = fit(stat, 120, 800, SANS_K);
    const boxW = Math.min(Math.round(String(stat ?? '').length * statSize * 0.64) + 120, 920);
    const boxX = Math.round((1000 - boxW) / 2);
    return `
      <text class="up" style="--d:200ms" x="500" y="440" text-anchor="middle"
        fill="#fff"
        font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${fit(prefix, 54, 920, SANS_K)}">${e(prefix)}</text>

      <g class="pop" style="--d:600ms">
        <rect x="${boxX}" y="530" width="${boxW}" height="${statSize + 90}" rx="18" fill="${e(accent)}"/>
        <text x="500" y="${530 + Math.round((statSize + 90) / 2) + Math.round(statSize * 0.34)}" text-anchor="middle" data-pulse
          fill="#000"
          font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${statSize}">${e(stat)}</text>
      </g>

      <text class="up" style="--d:1100ms" x="500" y="${530 + statSize + 90 + 130}" text-anchor="middle"
        fill="#fff"
        font-family="Georgia,serif" font-style="italic" font-size="${fit(suffix, 50, 920, SERIF_K)}">${e(suffix)}</text>
    `;
  },
};
