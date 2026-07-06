'use strict';
// Approximate single-line width fitting: shrink font-size so text stays inside maxWidth.
// k = average glyph width in em, calibrated uppercase-safe against Chromium renders.
const SANS_K  = 0.64; // Helvetica Neue 700
const SERIF_K = 0.62; // Georgia italic 700

function fit(text, base, maxWidth, k) {
  const len = String(text ?? '').length;
  if (!len) return base;
  const est = len * base * k;
  return est <= maxWidth ? base : Math.max(Math.round(maxWidth / (len * k)), 22);
}

module.exports = { fit, SANS_K, SERIF_K };
