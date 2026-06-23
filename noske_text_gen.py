#!/usr/bin/env python3
"""
noske_text_gen.py
-----------------
Generates Tom Noske-style text graphic overlays from a script input.
Unified with the mographify pillar color system.

USAGE:
    python noske_text_gen.py --script "your script text" --style [style] --pillar [pillar]
    python noske_text_gen.py --file script.txt --style plan --pillar strategy

STYLES:
    lower_third   — Small italic sentence at bottom (narration/context line)
    stat          — "Sentence text $NUMBER in year" with pillar-accent highlight box
    pov           — Two-line title card: small italic preamble + large bold punchline
    kinetic       — Word-by-word caption overlays (one word per frame)
    title_card    — ALL CAPS bold stacked section header on dark background
    plan          — Shot plan (visual vs text classifier) + generate text PNGs only
    auto          — Auto-detect style per line and generate all graphics
    all           — Same as auto

PILLARS:
    build     → #FEF09A butter yellow
    mindset   → #7DD3FC sky blue
    process   → #86EFAC mint green
    content   → #FB923C warm orange
    strategy  → #C4B5FD soft purple
    default   → #FEF09A butter yellow (fallback)

Outputs PNG files to ./output/
"""

from __future__ import annotations

import argparse
import sys
import re
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("Installing Pillow...")
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "Pillow", "--break-system-packages", "-q"])
    from PIL import Image, ImageDraw, ImageFont


# ── SHARED PILLAR COLOR SYSTEM ────────────────────────────────────────────────
# Matches the mographify diagram mode pillar palette exactly.

PILLAR_COLORS = {
    "build":    (254, 240, 154),  # #FEF09A butter yellow
    "mindset":  (125, 211, 252),  # #7DD3FC sky blue
    "process":  (134, 239, 172),  # #86EFAC mint green
    "content":  (251, 146,  60),  # #FB923C warm orange
    "strategy": (196, 181, 253),  # #C4B5FD soft purple
    "default":  (254, 240, 154),  # #FEF09A butter yellow (fallback)
}

PILLAR_KEYWORDS = {
    "build":    ["claude code", "code", "deploy", "ship", "build", "automation", "mcp",
                 "hooks", "runtime", "agent", "terminal", "workflow engine", "orchestrat"],
    "mindset":  ["mental model", "mindset", "belief", "thinking", "philosophy", "reframe",
                 "perspective", "gap", "insight"],
    "process":  ["workflow", "process", "system", "pipeline", "step", "framework",
                 "checklist", "structure", "loop"],
    "content":  ["content", "post", "reel", "hook", "instagram", "create", "audience",
                 "video", "creator"],
    "strategy": ["strategy", "position", "market", "business", "leverage", "growth",
                 "competitive", "advantage"],
}


def detect_pillar(text: str) -> str:
    """Scan text for pillar keywords and return the winning pillar."""
    low = text.lower()
    scores = {p: 0 for p in PILLAR_KEYWORDS}
    for pillar, keywords in PILLAR_KEYWORDS.items():
        for kw in keywords:
            if kw in low:
                scores[pillar] += 1
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "default"


# ── BRAND CONSTANTS ───────────────────────────────────────────────────────────

W, H = 1080, 1920           # 9:16 vertical

DARK_BG    = (0, 0, 0)      # pure black — matches diagram mode #000000
WHITE      = (255, 255, 255)
GREY_TEXT  = (160, 160, 160) # slightly lighter for contrast on pure black
SEMI_BLACK = (0, 0, 0, 140)  # transparent strip behind lower thirds

FONT_DIR   = Path(__file__).parent / "fonts"
OUTPUT_DIR = Path(__file__).parent / "output"
OUTPUT_DIR.mkdir(exist_ok=True)


# ── FONT LOADER ───────────────────────────────────────────────────────────────

def load_font(size: int, bold: bool = False, italic: bool = False) -> ImageFont.ImageFont:
    """Load system Helvetica-style font matching the mographify design system."""
    candidates = []

    if bold and italic:
        candidates = [
            "/System/Library/Fonts/Helvetica.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-BoldOblique.ttf",
        ]
    elif bold:
        candidates = [
            "/System/Library/Fonts/Helvetica.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
    elif italic:
        candidates = [
            "/System/Library/Fonts/Helvetica.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf",
        ]
    else:
        candidates = [
            "/System/Library/Fonts/Helvetica.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]

    # Local fonts/ folder takes priority (drop Inter Bold here for exact Noske match)
    if FONT_DIR.exists():
        for f in FONT_DIR.glob("*.ttf"):
            candidates.insert(0, str(f))

    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except (IOError, OSError):
            continue

    return ImageFont.load_default()


# ── CANVAS HELPERS ────────────────────────────────────────────────────────────

def new_canvas(bg=DARK_BG) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGB", (W, H), bg)
    draw = ImageDraw.Draw(img, "RGBA")
    return img, draw


def center_x(draw, text, font) -> int:
    bbox = draw.textbbox((0, 0), text, font=font)
    return (W - (bbox[2] - bbox[0])) // 2


def wrap_text(text: str, draw, font, max_width: int) -> list[str]:
    words = text.split()
    lines, current = [], []
    for word in words:
        test = " ".join(current + [word])
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] > max_width and current:
            lines.append(" ".join(current))
            current = [word]
        else:
            current.append(word)
    if current:
        lines.append(" ".join(current))
    return lines


def save(img: Image.Image, name: str) -> Path:
    path = OUTPUT_DIR / name
    img.save(path)
    print(f"  ✓ Saved: {path}")
    return path


# ── STYLE GENERATORS ──────────────────────────────────────────────────────────

def gen_lower_third(script_line: str, index: int = 0, accent: tuple = PILLAR_COLORS["default"]) -> Path:
    """
    Small italic sentence at bottom of frame.
    Style: thin grey text, bottom 20% of frame, semi-transparent strip.
    Used for: context narration, scene descriptions, soft punchlines.
    Accent param unused here (lower thirds are always grey/white) — kept for API consistency.
    """
    img, draw = new_canvas(DARK_BG)

    font = load_font(52, bold=False, italic=True)
    margin = 80
    max_w = W - (margin * 2)

    lines = wrap_text(script_line, draw, font, max_w)
    line_h = 62
    total_h = len(lines) * line_h

    strip_pad = 40
    strip_top = H - total_h - strip_pad * 2 - 140
    strip_bot = H - 140
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ov_draw = ImageDraw.Draw(overlay)
    ov_draw.rectangle([(0, strip_top), (W, strip_bot)], fill=(0, 0, 0, 140))
    img = img.convert("RGBA")
    img.alpha_composite(overlay)
    img = img.convert("RGB")
    draw = ImageDraw.Draw(img)

    y = strip_top + strip_pad
    for line in lines:
        x = center_x(draw, line, font)
        draw.text((x, y), line, font=font, fill=GREY_TEXT)
        y += line_h

    return save(img, f"lower_third_{index:02d}.png")


def gen_stat(sentence: str, number: str, suffix: str = "", index: int = 0,
             accent: tuple = PILLAR_COLORS["default"]) -> Path:
    """
    Sentence with highlighted stat number in pillar-accent box.
    Style: white prefix sentence, number in accent-colored highlight box.
    """
    img, draw = new_canvas(DARK_BG)

    font_body = load_font(56, bold=False)
    font_stat = load_font(72, bold=True)

    margin = 80
    max_w = W - margin * 2
    suf_text = (" " + suffix) if suffix else ""

    num_bbox = draw.textbbox((0, 0), number, font=font_stat)
    num_w = num_bbox[2] - num_bbox[0]
    num_h = num_bbox[3] - num_bbox[1]

    pre_lines = wrap_text(sentence, draw, font_body, max_w)
    line_h = 68

    total_h = len(pre_lines) * line_h + 20 + num_h + (line_h if suf_text else 0)
    y = (H - total_h) // 2

    for line in pre_lines:
        x = center_x(draw, line, font_body)
        draw.text((x, y), line, font=font_body, fill=WHITE)
        y += line_h

    y += 20

    pad_x, pad_y = 16, 8
    box_x = (W - num_w) // 2
    box = [box_x - pad_x, y - pad_y, box_x + num_w + pad_x, y + num_h + pad_y]
    draw.rectangle(box, fill=accent)
    # Text color: dark on light accents, white on dark accents
    brightness = 0.299 * accent[0] + 0.587 * accent[1] + 0.114 * accent[2]
    stat_text_color = (0, 0, 0) if brightness > 160 else WHITE
    draw.text((box_x, y), number, font=font_stat, fill=stat_text_color)

    if suf_text:
        y += num_h + 12
        x = center_x(draw, suf_text.strip(), font_body)
        draw.text((x, y), suf_text.strip(), font=font_body, fill=WHITE)

    return save(img, f"stat_{index:02d}.png")


def gen_pov(preamble: str, punchline: str, index: int = 0,
            accent: tuple = PILLAR_COLORS["default"]) -> Path:
    """
    Two-line center title card.
    Line 1: small, lowercase, italic (the setup/pov label) — grey
    Line 2: large, bold (the payoff) — accent color
    3:1+ size ratio enforced between preamble and punchline.
    """
    img, draw = new_canvas(DARK_BG)

    font_pre = load_font(52, bold=False, italic=True)
    font_punch = load_font(160, bold=True)

    gap = 30
    pre_bbox = draw.textbbox((0, 0), preamble, font=font_pre)
    punch_bbox = draw.textbbox((0, 0), punchline, font=font_punch)

    pre_h = pre_bbox[3] - pre_bbox[1]
    punch_h = punch_bbox[3] - punch_bbox[1]
    total_h = pre_h + gap + punch_h

    y_start = (H - total_h) // 2

    x1 = center_x(draw, preamble, font_pre)
    draw.text((x1, y_start), preamble, font=font_pre, fill=GREY_TEXT)

    x2 = center_x(draw, punchline, font_punch)
    draw.text((x2, y_start + pre_h + gap), punchline, font=font_punch, fill=accent)

    return save(img, f"pov_{index:02d}.png")


def gen_kinetic_word(word: str, index: int = 0,
                     accent: tuple = PILLAR_COLORS["default"]) -> Path:
    """
    Single large word, centered, on black background.
    Word renders in pillar accent color. Auto-scales for long words.
    """
    img, draw = new_canvas(DARK_BG)

    font = load_font(200, bold=True)

    while True:
        bbox = draw.textbbox((0, 0), word, font=font)
        if bbox[2] - bbox[0] < W - 120:
            break
        font = load_font(font.size - 10, bold=True)

    x = center_x(draw, word, font)
    bbox = draw.textbbox((0, 0), word, font=font)
    word_h = bbox[3] - bbox[1]
    y = (H - word_h) // 2

    draw.text((x, y), word, font=font, fill=accent)

    return save(img, f"kinetic_{index:02d}_{word.lower().replace(' ', '_')}.png")


def gen_title_card(title: str, subtitle: str = "", index: int = 0,
                   accent: tuple = PILLAR_COLORS["default"]) -> Path:
    """
    ALL CAPS bold section header, stacked lines, centered on black.
    Title renders in white; subtitle (if present) renders in accent color.
    """
    img, draw = new_canvas(DARK_BG)

    lines = title.upper().split("\n") if "\n" in title else [title.upper()]
    sub_lines = [subtitle.upper()] if subtitle else []

    font = load_font(130, bold=True)

    all_lines = lines + sub_lines
    for line in all_lines:
        while True:
            bbox = draw.textbbox((0, 0), line, font=font)
            if bbox[2] - bbox[0] < W - 100:
                break
            font = load_font(font.size - 8, bold=True)

    line_h = 145
    total_h = len(all_lines) * line_h
    y = (H - total_h) // 2

    for i, line in enumerate(all_lines):
        x = center_x(draw, line, font)
        color = accent if i >= len(lines) else WHITE
        draw.text((x, y), line, font=font, fill=color)
        y += line_h

    return save(img, f"title_card_{index:02d}.png")


# ── VISUAL vs TEXT CLASSIFIER ─────────────────────────────────────────────────

VISUAL_TRIGGERS = [
    "driving", "drove", "riding", "walked", "running", "flew", "landed",
    "bought", "sold", "signed", "met", "filmed", "recorded", "launched",
    "moved", "traveled", "visited", "showed up", "stepped",
    "office", "car", "hotel", "flight", "stage", "camera", "studio",
    "outside", "street", "city", "room", "desk", "laptop", "phone",
    "screenshot", "receipt", "invoice", "payment", "deposit", "transfer",
    "client", "student", "win", "result", "proof",
    "cried", "nervous", "scared", "excited", "shocked", "couldn't believe",
]

TEXT_TRIGGERS = [
    "the reason", "here's why", "what i learned", "the truth",
    "most people", "nobody tells you", "the thing is", "here's what",
    "i realized", "what changed", "the secret", "this is how",
    "if you", "every time", "the problem", "the mistake",
    "pov:", "pov ",
]


def classify_visual_or_text(line: str) -> str:
    """
    Rule-based classifier. Returns "visual" | "text".
    visual = action, scene, result, proof, physical moment → b-roll / footage
    text   = narration, reflection, teaching, punchline → text graphic
    """
    low = line.lower()

    if re.search(r"\$[\d,]|\d+[KMB%]", line):
        return "text"
    if any(t in low for t in TEXT_TRIGGERS):
        return "text"
    if any(t in low for t in VISUAL_TRIGGERS):
        return "visual"

    past_tense = re.search(
        r"\b(went|got|made|built|started|quit|left|took|gave|hit|reached|closed)\b", low
    )
    if past_tense:
        return "visual"
    if low.startswith("pov"):
        return "text"
    if line.isupper():
        return "text"
    if len(line.split()) == 1:
        return "text"

    return "text"


def parse_stat_line(line: str) -> tuple[str, str, str] | None:
    """Detect stat patterns: $12,345 / 500K / 47%. Returns (prefix, number, suffix) or None."""
    pattern = r"(\$[\d,\.]+(?:[KMB])?|\d+[\d,\.]*(?:[KMB])?%?)"
    match = re.search(pattern, line)
    if match:
        num = match.group(0)
        prefix = line[:match.start()].strip()
        suffix = line[match.end():].strip()
        return prefix, num, suffix
    return None


def plan_script(script_text: str) -> list[dict]:
    """Shot plan: visual/text classifier per line. Returns structured plan list."""
    lines = [l.strip() for l in script_text.strip().splitlines() if l.strip()]
    plan = []

    i = 0
    while i < len(lines):
        line = lines[i]
        vt = classify_visual_or_text(line)

        if vt == "visual":
            plan.append({"line": line, "type": "visual", "style": None, "note": "b-roll / footage"})
            i += 1
        else:
            if line.lower().startswith("pov:") or line.lower().startswith("pov "):
                punchline = lines[i + 1] if i + 1 < len(lines) else ""
                plan.append({
                    "line": line, "type": "text", "style": "pov",
                    "punchline": punchline, "note": f"pov card → punchline: \"{punchline}\""
                })
                i += 2 if punchline else 1
            elif parse_stat_line(line):
                plan.append({"line": line, "type": "text", "style": "stat", "note": "stat highlight"})
                i += 1
            elif line.isupper() and len(line.split()) >= 2:
                plan.append({"line": line, "type": "text", "style": "title_card", "note": "section header"})
                i += 1
            elif len(line.split()) == 1:
                plan.append({"line": line, "type": "text", "style": "kinetic", "note": "kinetic word"})
                i += 1
            else:
                plan.append({"line": line, "type": "text", "style": "lower_third", "note": "lower third"})
                i += 1

    return plan


def print_plan(plan: list[dict]) -> None:
    print("\n SHOT PLAN")
    for idx, item in enumerate(plan):
        icon = "VISUAL" if item["type"] == "visual" else "TEXT  "
        style = f"[{item['style']}]" if item["style"] else "[b-roll]"
        note = item.get("note", "")
        print(f"  {idx + 1:02d}. {icon} {style:<14} {item['line'][:60]}")
        if note and note != item["style"]:
            print(f"            -> {note}")
    print()


def auto_style(script_text: str) -> list[dict]:
    """Auto-classify each script line into a text style."""
    items = []
    lines = [l.strip() for l in script_text.strip().splitlines() if l.strip()]

    i = 0
    while i < len(lines):
        line = lines[i]

        if line.lower().startswith("pov:") or line.lower().startswith("pov "):
            preamble = line
            punchline = lines[i + 1] if i + 1 < len(lines) else ""
            items.append({"style": "pov", "preamble": preamble, "punchline": punchline})
            i += 2 if punchline else 1
            continue

        stat = parse_stat_line(line)
        if stat:
            items.append({"style": "stat", "sentence": stat[0], "number": stat[1], "suffix": stat[2]})
            i += 1
            continue

        words = line.split()
        if len(words) == 1:
            items.append({"style": "kinetic", "word": line})
            i += 1
            continue

        if line.isupper() and len(words) >= 2:
            items.append({"style": "title_card", "title": line})
            i += 1
            continue

        items.append({"style": "lower_third", "line": line})
        i += 1

    return items


def generate_from_script(script_text: str, style_override: str = "auto",
                          accent: tuple = PILLAR_COLORS["default"]) -> list[Path]:
    outputs = []

    if style_override == "plan":
        plan = plan_script(script_text)
        print_plan(plan)
        text_items = []
        for item in plan:
            if item["type"] != "text":
                continue
            s = item["style"]
            if s == "pov":
                text_items.append({"style": "pov", "preamble": item["line"], "punchline": item.get("punchline", "")})
            elif s == "stat":
                stat = parse_stat_line(item["line"])
                if stat:
                    text_items.append({"style": "stat", "sentence": stat[0], "number": stat[1], "suffix": stat[2]})
            elif s == "kinetic":
                text_items.append({"style": "kinetic", "word": item["line"]})
            elif s == "title_card":
                text_items.append({"style": "title_card", "title": item["line"]})
            else:
                text_items.append({"style": "lower_third", "line": item["line"]})
        print(f"Generating {len(text_items)} text graphics (visual shots skipped)...\n")
        for idx, item in enumerate(text_items):
            outputs.extend(_generate_item(item, idx, accent))
        return outputs

    if style_override in ("auto", "all"):
        items = auto_style(script_text)
    else:
        items = []
        for line in script_text.strip().splitlines():
            line = line.strip()
            if not line:
                continue
            if style_override == "lower_third":
                items.append({"style": "lower_third", "line": line})
            elif style_override == "kinetic":
                for word in line.split():
                    items.append({"style": "kinetic", "word": word})
            elif style_override == "title_card":
                items.append({"style": "title_card", "title": line})
            elif style_override == "pov":
                parts = line.split("|")
                items.append({
                    "style": "pov",
                    "preamble": parts[0].strip(),
                    "punchline": parts[1].strip() if len(parts) > 1 else ""
                })
            elif style_override == "stat":
                stat = parse_stat_line(line)
                if stat:
                    items.append({"style": "stat", "sentence": stat[0], "number": stat[1], "suffix": stat[2]})
                else:
                    items.append({"style": "lower_third", "line": line})

    print(f"\nGenerating {len(items)} graphics...\n")
    for idx, item in enumerate(items):
        outputs.extend(_generate_item(item, idx, accent))

    return outputs


def _generate_item(item: dict, idx: int, accent: tuple) -> list[Path]:
    """Dispatch a single item dict to the appropriate generator."""
    s = item["style"]
    if s == "lower_third":
        return [gen_lower_third(item["line"], idx, accent)]
    elif s == "stat":
        return [gen_stat(item["sentence"], item["number"], item.get("suffix", ""), idx, accent)]
    elif s == "pov":
        return [gen_pov(item["preamble"], item["punchline"], idx, accent)]
    elif s == "kinetic":
        return [gen_kinetic_word(item["word"], idx, accent)]
    elif s == "title_card":
        return [gen_title_card(item["title"], item.get("subtitle", ""), idx, accent)]
    return []


# ── CLI ───────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Generate Tom Noske-style text graphics from a script. "
                    "Part of the unified mographify system."
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--script", type=str, help="Script text inline")
    group.add_argument("--file",   type=str, help="Path to .txt script file")

    parser.add_argument(
        "--style",
        choices=["auto", "plan", "lower_third", "stat", "pov", "kinetic", "title_card", "all"],
        default="auto",
        help=(
            "auto        — detect style per line, generate all graphics\n"
            "plan        — shot-by-shot visual/text plan + generate text graphics only\n"
            "lower_third, stat, pov, kinetic, title_card — force one style\n"
            "all         — same as auto"
        )
    )

    parser.add_argument(
        "--pillar",
        choices=["build", "mindset", "process", "content", "strategy", "default", "auto"],
        default="auto",
        help=(
            "Pillar accent color (matches mographify diagram palette).\n"
            "auto    — detect from content keywords (default)\n"
            "build   → #FEF09A butter yellow\n"
            "mindset → #7DD3FC sky blue\n"
            "process → #86EFAC mint green\n"
            "content → #FB923C warm orange\n"
            "strategy→ #C4B5FD soft purple"
        )
    )

    args = parser.parse_args()

    script_text = Path(args.file).read_text() if args.file else args.script

    # Resolve accent color
    if args.pillar == "auto":
        pillar = detect_pillar(script_text)
        print(f"  Pillar detected: {pillar}")
    else:
        pillar = args.pillar

    accent = PILLAR_COLORS.get(pillar, PILLAR_COLORS["default"])
    hex_accent = "#{:02X}{:02X}{:02X}".format(*accent)
    print(f"  Accent: {hex_accent} ({pillar})")

    outputs = generate_from_script(script_text, args.style, accent)
    print(f"\nDone. {len(outputs)} file(s) in {OUTPUT_DIR}/")


if __name__ == "__main__":
    main()
