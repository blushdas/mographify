---
name: mographify
description: >
  Script/brief → LLM-judged scene routing (mograph visual vs Noske vector text) →
  JSON plan → HTML → self-QA → 1080×1920 60fps MP4. White + desaturated yellow only,
  Helvetica Neue + Georgia only, no subtitles, BIG text.
  Say "/mographify" then paste your content. Optionally pass flags.
allowed-tools: Bash Write Read
---

# Mographify

Slot-filling pipeline. Claude judges each beat (visual vs vector text), writes JSON. Code builds the HTML. QA is a hard gate.

---

## BRAND LAW (non-negotiable)

- Background: `#000000` only
- Text colors: `#ffffff` or accent `#FEF09A` (desaturated yellow) — NOTHING else. No grey, no opacity-dimmed text, no other hues.
- Black text allowed only inside a solid filled box: accent box (stat-highlight) or white pill (hook-title).
- BANNED Noske styles (subtitle territory): `lower_third`, `narration` captions, grey preamble text. Noske structure yes, Noske grey no.
- Fonts: Helvetica Neue (bold sans) + Georgia (italic serif). Nothing else.
- Exactly ONE accent element per scene.
- Text is BIG. Every line readable at arm's length on a phone. If a slot value shrinks the auto-fit below 34px, the copy is too long — cut words, not size.
- NO subtitles, NO scene counters, NO corner labels, NO small bottom caption lines. Title + mograph/vector-text. That's it.

---

## FLAGS (read from user input if present)

- `duration=N` — seconds per scene (default 10)
- `exit=N` — exit transition seconds (default 1.2)
- `scenes=N` — target number of scenes (default 4–6)
- `accent=#HEX` — custom accent color (default `#FEF09A`, don't change unless told)

---

## STEP 1 — Normalize input

Whatever the user pastes (structured brief, script, bullet notes, raw paragraphs), split it into **beats** — one idea per beat:
- **HOOK** — tension or provocative opener
- **PREMISE** — core argument or reframe
- **POINTS** — 2–4 key supporting ideas
- **CLOSE** — why it matters / CTA

---

## STEP 2 — JUDGE each beat: MOGRAPH VISUAL vs VECTOR TEXT

You are the judge. For every beat, decide the scene class before picking a template. State your verdict + one-line reason per beat.

**VECTOR TEXT** (Noske-style — the words ARE the visual) when the beat is:
- A single punch: one word, one stat, one short declaration
- An emotional/POV moment ("pov: you didn't quit" → **2025**)
- A naming moment ("this is called ___")
- A chapter/section break
- Anything with NO internal structure — nothing to diagram

**MOGRAPH VISUAL** (diagram) when the beat contains:
- A relationship: A vs B, A → B, before/after, myth/reality
- A flow or process: steps, pipeline, chain
- A hierarchy or stack: layers, inputs converging to output
- 3+ data points that relate to each other

**Tiebreak:** if you'd have to invent structure to diagram it → VECTOR TEXT. If the words alone lose the relationship → MOGRAPH.
A good video mixes both. Never all-diagram, never all-text. Hook and close are usually VECTOR TEXT; middle points usually MOGRAPH.

**Kinetic variant sub-judgment** (when a beat routes to `kinetic-word`, pick the variant by word class — from direct @tomnoske observation):
- Semantic weight (noun / verb / punchline / stat) → `bold` — accent color, biggest
- Connector (preposition / aux verb / article) → `light` — white, regular weight, smaller
- Emotionally weighted abstract noun (tone shift) → `serif` — Georgia italic, white

**hook-title routing:** when the video will overlay Troy's filmed footage and the first beat is a premise sentence (not a stat), open with `hook-title` — the Noske white-pill first-frame card.

---

## STEP 3 — Map beats to templates

Target 4–6 scenes. Pick by semantic structure, not surface words.

### Vector-text templates (Noske)

**kinetic-word** — one giant centered word/stat
slots: `word` + optional `variant`: `bold` (accent, default) | `light` (white connector) | `serif` (italic emotional)

**hook-title** — white rounded pill + black premise sentence, upper frame (Noske first-frame card)
slots: `title` (full sentence ok, wraps automatically)

**pov-card** — italic setup → giant accent punchline (≥3× setup)
slots: `setup` `punchline`

**stat-highlight** — white sentence + stat in solid accent box + closing line
slots: `prefix` `stat` `suffix`

**title-card** — ALL CAPS white title + accent subtitle
slots: `title` `subtitle`

### Mograph visual templates

**hook-line** — serif/sans contrast opener
slots: `context` `hero_italic` `hero_bold` `punchline`

**assumption-break** — wrong belief struck through → correct belief
slots: `context` `label_wrong` `label_right` `subtext`

**divide** — two-column comparison, right side accent
slots: `left_label` `left_sub` `right_label` `right_sub` `insight`

**big-number** — massive stat with context
slots: `context` `number` `unit` `insight`

**convergence** — 3 inputs → 1 output
slots: `input_1` `input_2` `input_3` `output` `clarifier`

**stack-reveal** — layers build up to output cap
slots: `context` `layers` (array 3–5) `output` `subtext`

**before-after** — old state → new state
slots: `before_label` `before_sub` `after_label` `after_sub` `insight`

**single-truth** — one giant centered statement
slots: `headline` `subtext`

**chain** — A → B → C linear steps
slots: `steps` (array 3–5) `accent_step` (must match one step exactly) `conclusion`

**why-it-matters** — closing scene with CTA
slots: `context` `line_1` `line_2` `insight` `cta`

---

## STEP 4 — Slot rules

- Most slots: **1–4 words max**
- `subtext` `insight` `clarifier` `conclusion` `cta` `punchline` `prefix` `suffix` `setup`: up to 8 words — ONLY when the slot spans the full 920px canvas width
- `kinetic-word` `word`: 1 word or 1 stat, never a phrase
- `layers` / `steps` arrays: 3–5 items, each 1–3 words
- `accent_step` must exactly match one value in `steps`

**Narrow-column exception** — these slots render inside a fixed-width box narrower than the canvas. Cap them at **1–4 words**:
- `divide`: `left_sub` `right_sub` (430px column)
- `before-after`: `before_sub` `after_sub` (320px panel)
- `convergence`: `input_1` `input_2` `input_3` (330px node), `output` (790px pill)
- `chain` / `stack-reveal` step/layer labels (650–780px box)

Auto-fit shrinks font-size to prevent overflow but long copy now FAILS QA (`text-too-small`). Write it short at authoring time.

---

## STEP 5 — Write JSON plan

Write ONLY the JSON to `$TMPDIR/mographify-plan.json`. No HTML, no SVG, no explanation.

```json
{
  "topic": "short-slug",
  "accent": "#FEF09A",
  "duration": 10000,
  "exitDuration": 1200,
  "scenes": [
    {
      "id": 0,
      "label": "HOOK",
      "template": "pov-card",
      "slots": {
        "setup": "everyone claims agentic AI.",
        "punchline": "130 ARE REAL"
      }
    }
  ]
}
```

Apply any flags to `duration`, `exitDuration`, `accent`.

---

## STEP 6 — Assemble HTML

```bash
node ~/Documents/GitHub/mographify/bin/mographify.js assemble $TMPDIR/mographify-plan.json
```

Note the HTML path from the output.

---

## STEP 7 — SELF-QA (dangerouslyDisableSandbox)

```bash
node ~/Documents/GitHub/mographify/bin/mographify.js qa <HTML_PATH>
```

Automated audit on every scene (exit 0 = clean, exit 2 = issues):
- `out-of-frame` — text bbox outside the 1000×1300 viewBox margin
- `collision` — two text elements overlapping
- `text-exceeds-box` — text wider than its pill/node rect
- `low-contrast` — text on a filled rect below WCAG 3:1
- `off-brand-font` — text not Helvetica Neue / Georgia
- `off-brand-color` — text fill not white / accent / black-in-accent-box
- `grey-text` — any text with opacity < 1
- `text-too-small` — any text below 34px (slot copy too long)
- `subtitle-chrome` — scene labels or counters present

Details in `qa-report.json` (path printed). On exit 2 → fix the offending slot values in `mographify-plan.json` → re-assemble → re-QA. Max 2 iterations.

Then read each `scene-N.png` with the Read tool as the visual layer the audit can't judge:
1. Composition balanced, nothing cramped, text fills the frame confidently (BIG)
2. Exactly 1 accent element per scene
3. Nothing that reads as a subtitle or caption strip
4. Judge call sanity: does the scene class (visual vs vector text) fit the beat?

---

## STEP 8 — Record (dangerouslyDisableSandbox)

```bash
node ~/Documents/GitHub/mographify/bin/mographify.js record <HTML_PATH>
```

## STEP 8B — PNG overlay export (only when Troy films himself and needs overlays for the editor)

```bash
node ~/Documents/GitHub/mographify/bin/mographify.js png <HTML_PATH>
```

Exports every scene as a static 1080×1920 PNG to `~/Desktop/<slug>-pngs/`. Runs the same QA audit first — export is BLOCKED (exit 2) on any brand violation. Use instead of (or alongside) record when the deliverable is text overlays on filmed footage, not a standalone MP4.

---

## STEP 9 — Upload to Notion (when a Notion script page is the target)

Upload the MP4 **as a file attachment into the Notion page** — never an external/temp link (tmpfiles.org, Discord CDN expire and kill the asset).

Requires `NOTION_API_KEY` (internal integration with access to Content Planner). Three-step File Upload API:

```bash
# 1. Create upload slot
UPLOAD=$(curl -s -X POST https://api.notion.com/v1/file_uploads \
  -H "Authorization: Bearer $NOTION_API_KEY" -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json" -d '{"mode":"single_part","filename":"<SLUG>.mp4"}')
UPLOAD_ID=$(echo "$UPLOAD" | jq -r .id)

# 2. Send the file
curl -s -X POST "https://api.notion.com/v1/file_uploads/$UPLOAD_ID/send" \
  -H "Authorization: Bearer $NOTION_API_KEY" -H "Notion-Version: 2022-06-28" \
  -F "file=@<MP4_PATH>"

# 3. Attach to the page under a "MOGRAPH" heading
curl -s -X PATCH "https://api.notion.com/v1/blocks/<PAGE_ID>/children" \
  -H "Authorization: Bearer $NOTION_API_KEY" -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json" \
  -d "{\"children\":[{\"type\":\"file\",\"file\":{\"type\":\"file_upload\",\"file_upload\":{\"id\":\"$UPLOAD_ID\"}}}]}"
```

If `NOTION_API_KEY` is unset: report "MOGRAPH upload pending — [local path]" and tell Troy. Do NOT substitute a temp hosting link.

## STEP 10 — Report

- MP4 path + size
- Judge verdicts (scene class per beat)
- Notion upload: done / pending (why)
- QA: pass/fail/iterations
