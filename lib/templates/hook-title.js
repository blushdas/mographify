'use strict';
// Noske hook title: white rounded pill with black text, upper frame.
// First-frame hook/premise line — overlays footage before speech starts.
const SANS_R_K = 0.52; // Helvetica Neue 500, sentence case

function wrap(text, size, maxWidth) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const perLine = Math.max(Math.floor(maxWidth / (size * SANS_R_K)), 8);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (test.length > perLine && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

module.exports = {
  id: 'hook-title',
  name: 'Hook Title',
  description: 'Vector text: white rounded pill + black hook line, upper frame. First-frame premise card (Noske signature).',
  slots: ['title'],
  render({ title }, {} = {}) {
    const e = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const size = 46, lineH = 66, padX = 56, padY = 42;
    const lines = wrap(title, size, 720);
    const textW = Math.min(Math.max(...lines.map(l => l.length)) * size * SANS_R_K, 740);
    const boxW = Math.round(textW + padX * 2);
    const boxH = lines.length * lineH + padY * 2 - (lineH - size);
    const boxX = Math.round((1000 - boxW) / 2);
    const boxY = 160;
    const tspans = lines.map((l, i) =>
      `<tspan x="500" dy="${i === 0 ? 0 : lineH}">${e(l)}</tspan>`).join('');
    return `
      <g class="pop" style="--d:120ms">
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="34" fill="#fff"/>
        <text x="500" y="${boxY + padY + size - 8}" text-anchor="middle"
          fill="#000"
          font-family="'Helvetica Neue',Arial,sans-serif" font-weight="500" font-size="${size}">${tspans}</text>
      </g>
    `;
  },
};
